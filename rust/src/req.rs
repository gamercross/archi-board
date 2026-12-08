//! `ab req` — 요구 번호 따라가기. 번호 표 · 번호 하나 · PRD 대 보기.
//! 번호 꼴과 `reqs` 칸은 `reqs.rs`(점검)와 같다. 여기는 읽기만 한다 — 보드를 고치지 않는다.
//!
//! 이어받기(손으로 적지 않아도 번호가 붙는 곳)
//! - 순서도: 손으로 적은 `reqs` + 그 순서도가 나오는 상자(`rep.of`)가 realization으로 채우는 요구의 번호
//! - 객체: 손으로 적은 `reqs` + 같은 id 상자가 realization으로 채우는 요구의 번호
//! - 그림: 손으로 적은 `reqs` + 마디의 `reqs` + `of`가 가리키는 것(순서도 · 요구 · 객체 · 데이터 · 그림 · 상자)의 번호
//! - 데이터 · 놓이는 곳 · 일 묶음(wp) · 카드: 손으로 적은 `reqs`만
//!
//! 시험: 아래 `tests`가 메모 앱 보드와 견본 PRD(`rust/tests/req/`)로 세 명령의 글을 견본과 바이트까지 견준다.
use crate::board::{cut, Board};
use crate::impact;
use crate::reqs::{diagrams, is_no};
use crate::value::V;
use std::fmt::Write;
use std::path::{Path, PathBuf};

const USAGE: &str = "쓰는 법:
  ab req <board-data.js>                  번호 표 — 번호마다 이름 · 상태 · 채우는 상자 · 그림 · 순서도 · 객체 · 데이터 · 일 · 시험
  ab req <board-data.js> <번호>           번호 하나 — 그 번호를 바꾸면 따라 볼 곳 (ab impact 규칙에 reqs를 더함)
  ab req <board-data.js> --prd [PRD.md]   PRD 대 보기 — PRD를 주지 않으면 보드의 reqSource
  더: --md <파일>  번호 표를 파일로도 쓴다 · --strict  경고도 1로 끝낸다";

/// 한 곳이 번호에 닿은 까닭 — via가 비면 손으로 적은 것, 아니면 이어받은 곳("순서도 save")
#[derive(Clone, Debug, PartialEq)]
struct Hit {
    id: String,
    via: String,
}

#[derive(Default, Debug)]
struct Reach {
    boxes: Vec<String>,
    dias: Vec<Hit>,
    ucs: Vec<Hit>,
    objs: Vec<Hit>,
    data: Vec<Hit>,
    work: Vec<String>,
    tests: Vec<String>,
}

impl Reach {
    fn count(&self) -> usize {
        self.boxes.len() + self.dias.len() + self.ucs.len() + self.objs.len() + self.data.len() + self.work.len() + self.tests.len()
    }
}

/// 번호를 가진 것 — 요구 상자(no) 또는 순서도(usecases[].no)
struct Owner<'a> {
    no: String,
    v: &'a V,
    uc: bool,
}

fn add(v: &mut Vec<Hit>, id: &str, via: &str) {
    if !v.iter().any(|h| h.id == id) {
        v.push(Hit { id: id.into(), via: via.into() });
    }
}
fn add_s(v: &mut Vec<String>, s: &str) {
    if !s.is_empty() && !v.iter().any(|x| x == s) {
        v.push(s.into());
    }
}
/// `of`는 글 하나 또는 배열
fn ids_of(v: &V) -> Vec<&str> {
    match v {
        V::Str(s) => vec![s.as_str()],
        V::Arr(a) => a.iter().map(|x| x.s()).filter(|s| !s.is_empty()).collect(),
        _ => vec![],
    }
}
/// 손으로 적은 번호 — 번호 꼴인 글만(꼴이 틀린 것은 ab check가 알린다)
fn written(v: &V) -> Vec<String> {
    let mut out = vec![];
    for r in v.get("reqs").arr() {
        if is_no(r.s()) {
            add_s(&mut out, r.s());
        }
    }
    out
}

struct Trace<'a> {
    bd: &'a Board,
    dias: &'a [(String, V)],
    owners: Vec<Owner<'a>>,
    /// 보드에서 번호 → 닿는 곳. owners 차례 뒤에 요구 상자에 없는 번호가 붙는다
    reach: Vec<(String, Reach)>,
}

impl<'a> Trace<'a> {
    fn new(bd: &'a Board, dias: &'a [(String, V)]) -> Self {
        let mut owners = vec![];
        for x in bd.els.iter().filter(|x| x.get("t").s() == "requirement" && is_no(x.get("no").s())) {
            owners.push(Owner { no: x.get("no").s().into(), v: x, uc: false });
        }
        for u in bd.usecases().iter().filter(|u| is_no(u.get("no").s())) {
            owners.push(Owner { no: u.get("no").s().into(), v: u, uc: true });
        }
        let mut t = Trace { bd, dias, owners, reach: vec![] };
        for o in &t.owners {
            if !t.reach.iter().any(|(n, _)| *n == o.no) {
                t.reach.push((o.no.clone(), Reach::default()));
            }
        }
        t.fill();
        t
    }

    fn slot(&mut self, no: &str) -> &mut Reach {
        if let Some(i) = self.reach.iter().position(|(n, _)| n == no) {
            return &mut self.reach[i].1;
        }
        self.reach.push((no.into(), Reach::default()));
        &mut self.reach.last_mut().unwrap().1
    }

    fn el(&self, id: &str) -> Option<&'a V> {
        self.bd.els.iter().find(|e| e.get("id").s() == id)
    }

    /// 상자 id가 realization 선으로 채우는 요구의 번호
    fn realizes(&self, id: &str) -> Vec<String> {
        let mut out = vec![];
        for (a, b, k) in &self.bd.rels {
            if a == id && k == "realization" {
                if let Some(r) = self.el(b).filter(|r| r.get("t").s() == "requirement" && is_no(r.get("no").s())) {
                    add_s(&mut out, r.get("no").s());
                }
            }
        }
        out
    }

    /// 순서도의 번호 — 손으로 적은 것, 그다음 rep.of로 이 순서도를 보이는 상자가 채우는 요구
    fn uc_nos(&self, u: &V) -> Vec<(String, String)> {
        let mut out: Vec<(String, String)> = written(u).into_iter().map(|n| (n, String::new())).collect();
        let id = u.get("id").s();
        for e in &self.bd.els {
            if ids_of(e.get("rep").get("of")).contains(&id) {
                let eid = e.get("id").s();
                for n in self.realizes(eid) {
                    if !out.iter().any(|(m, _)| *m == n) {
                        out.push((n, format!("상자 {}", eid)));
                    }
                }
            }
        }
        out
    }

    fn obj_nos(&self, id: &str, o: &V) -> Vec<(String, String)> {
        let mut out: Vec<(String, String)> = written(o).into_iter().map(|n| (n, String::new())).collect();
        for n in self.realizes(id) {
            if !out.iter().any(|(m, _)| *m == n) {
                out.push((n, format!("상자 {}", id)));
            }
        }
        out
    }

    /// 그림의 번호 — 손으로 적은 것 · 마디 · of가 가리키는 것 (그림이 그림을 가리키면 세 겹까지)
    fn dia_nos(&self, d: &V, depth: usize) -> Vec<(String, String)> {
        let mut out: Vec<(String, String)> = written(d).into_iter().map(|n| (n, String::new())).collect();
        let put = |out: &mut Vec<(String, String)>, n: String, via: String| {
            if !out.iter().any(|(m, _)| *m == n) {
                out.push((n, via));
            }
        };
        for nd in d.get("nodes").arr() {
            for n in written(nd) {
                put(&mut out, n, format!("마디 {}", nd.get("id").s()));
            }
        }
        for id in ids_of(d.get("of")) {
            let got: Vec<(String, String)> = if let Some(u) = self.bd.usecases().iter().find(|u| u.get("id").s() == id) {
                self.uc_nos(u).into_iter().map(|(n, _)| (n, format!("순서도 {}", id))).collect()
            } else if let Some(r) = self.el(id).filter(|r| r.get("t").s() == "requirement" && is_no(r.get("no").s())) {
                vec![(r.get("no").s().to_string(), format!("요구 {}", id))]
            } else if let Some((_, o)) = self.bd.objects().iter().find(|(k, _)| k == id) {
                self.obj_nos(id, o).into_iter().map(|(n, _)| (n, format!("객체 {}", id))).collect()
            } else if let Some(x) = self.bd.data().iter().find(|x| x.get("id").s() == id) {
                written(x).into_iter().map(|n| (n, format!("데이터 {}", id))).collect()
            } else if let Some((_, g)) = self.dias.iter().find(|(k, _)| k == id).filter(|_| depth < 3) {
                self.dia_nos(g, depth + 1).into_iter().map(|(n, _)| (n, format!("그림 {}", id))).collect()
            } else {
                self.realizes(id).into_iter().map(|n| (n, format!("상자 {}", id))).collect()
            };
            for (n, via) in got {
                put(&mut out, n, via);
            }
        }
        out
    }

    fn fill(&mut self) {
        let bd = self.bd;
        for o in self.owners.iter().filter(|o| !o.uc).map(|o| (o.no.clone(), o.v)).collect::<Vec<_>>() {
            let id = o.1.get("id").s();
            let boxes: Vec<String> = bd.rels.iter().filter(|(_, b, k)| b == id && k == "realization").map(|(a, _, _)| a.clone()).collect();
            let r = self.slot(&o.0);
            for b in boxes {
                add_s(&mut r.boxes, &b);
            }
            for t in o.1.get("tests").strs() {
                add_s(&mut r.tests, t);
            }
        }
        for (id, d) in self.dias {
            if !matches!(d, V::Obj(_)) {
                continue;
            }
            for (n, via) in self.dia_nos(d, 0) {
                add(&mut self.slot(&n).dias, id, &via);
            }
        }
        for u in bd.usecases() {
            for (n, via) in self.uc_nos(u) {
                add(&mut self.slot(&n).ucs, u.get("id").s(), &via);
            }
        }
        for (id, o) in bd.objects() {
            for (n, via) in self.obj_nos(id, o) {
                add(&mut self.slot(&n).objs, id, &via);
            }
        }
        for x in bd.data() {
            for n in written(x) {
                let r = self.slot(&n);
                add(&mut r.data, x.get("id").s(), "");
                for t in x.get("tests").strs() {
                    add_s(&mut r.tests, t);
                }
            }
        }
        for x in bd.b.get("dataMap").get("stores").arr() {
            for n in written(x) {
                add(&mut self.slot(&n).data, x.get("id").s(), "놓이는 곳");
            }
        }
        for x in bd.els.iter().filter(|x| x.get("t").s() == "wp") {
            for n in written(x) {
                add_s(&mut self.slot(&n).work, x.get("id").s());
            }
        }
        for x in bd.b.get("cards").arr() {
            for n in written(x) {
                add_s(&mut self.slot(&n).work, x.get("id").s());
            }
        }
    }

    fn owner(&self, no: &str) -> Option<&Owner<'a>> {
        self.owners.iter().find(|o| o.no == no)
    }

    /// 겹친 번호 · 요구 상자에 없는 번호 (ab check의 잘못과 같은 것) — 표와 번호 하나가 함께 쓴다
    fn errors(&self) -> Vec<String> {
        let mut out = vec![];
        let mut seen: Vec<&str> = vec![];
        for o in &self.owners {
            if seen.contains(&o.no.as_str()) {
                continue;
            }
            seen.push(&o.no);
            let ids: Vec<&str> = self.owners.iter().filter(|p| p.no == o.no).map(|p| p.v.get("id").s()).collect();
            if ids.len() > 1 {
                out.push(format!("요구 번호 {}가 겹친다: {} — 한 번호는 요구 하나에만 쓴다", o.no, ids.join(" · ")));
            }
        }
        for (no, r) in &self.reach {
            if self.owner(no).is_none() {
                out.push(format!("{}는 요구 상자에 없는데 가리킨다: {} — 번호를 고치거나 요구 상자를 더한다", no, places(r).join(" · ")));
            }
        }
        out
    }

    /// 카드의 refs에 번호가 있는데 reqs에 없으면 — 따라가지 않는다고 알린다
    fn notes(&self) -> Vec<String> {
        let mut out = vec![];
        for c in self.bd.b.get("cards").arr() {
            let w = written(c);
            let left: Vec<&str> = c.get("refs").strs().into_iter().filter(|r| is_no(r) && !w.iter().any(|x| x == r)).collect();
            if !left.is_empty() {
                out.push(format!("카드 {}: refs의 {}는 보이기만 하고 따라가지 않는다 — 따라가려면 reqs에도 적는다", c.get("id").s(), left.join(" · ")));
            }
        }
        out
    }
}

/// 번호가 닿은 곳을 "종류 id" 꼴로 (없는 번호 알림에 쓴다)
fn places(r: &Reach) -> Vec<String> {
    let mut v = vec![];
    v.extend(r.dias.iter().map(|h| format!("그림 {}", h.id)));
    v.extend(r.ucs.iter().map(|h| format!("순서도 {}", h.id)));
    v.extend(r.objs.iter().map(|h| format!("객체 {}", h.id)));
    v.extend(r.data.iter().map(|h| if h.via.is_empty() { format!("데이터 {}", h.id) } else { format!("{} {}", h.via, h.id) }));
    v.extend(r.work.iter().map(|w| format!("일 {}", w)));
    v
}

fn word(s: &str) -> &'static str {
    match s {
        "done" => "있음",
        "part" => "일부",
        "todo" => "아직",
        "cand" => "후보",
        "gone" => "뺌",
        _ => "—",
    }
}

fn cell(s: &str) -> String {
    let t = s.split_whitespace().collect::<Vec<_>>().join(" ").replace('|', "\\|");
    if t.is_empty() {
        "—".into()
    } else {
        t
    }
}
fn ids(h: &[Hit]) -> String {
    h.iter().map(|h| if h.via == "놓이는 곳" { format!("{}(놓이는 곳)", h.id) } else { h.id.clone() }).collect::<Vec<_>>().join(" · ")
}

/// 번호 표 — 마크다운 표 한 장과 끝의 잘못 · 알림 줄. (글, 잘못 수, 경고 수)
fn table(t: &Trace) -> (String, usize, usize) {
    let mut o = String::new();
    let nreq = t.owners.iter().filter(|x| !x.uc).count();
    let nuc = t.owners.len() - nreq;
    let title = t.bd.b.get("title").s();
    let _ = writeln!(o, "## 요구 번호{} — 요구 상자 {} · 순서도 번호 {}", if title.is_empty() { String::new() } else { format!(" · {}", cell(title)) }, nreq, nuc);
    let _ = writeln!(o);
    let _ = writeln!(o, "| 번호 | 요구 | 상태 | 채우는 상자 | 그림 | 순서도 | 객체 | 데이터 | 일 | 시험 |");
    let _ = writeln!(o, "|---|---|---|---|---|---|---|---|---|---|");
    for (no, r) in &t.reach {
        let Some(ow) = t.owner(no) else { continue };
        let (name, st) = if ow.uc { (ow.v.get("t").s(), "—") } else { (ow.v.get("n").s(), word(ow.v.get("s").s())) };
        let _ = writeln!(
            o,
            "| {} | {} | {} | {} | {} | {} | {} | {} | {} | {} |",
            no,
            cell(name),
            st,
            cell(&r.boxes.join(" · ")),
            cell(&ids(&r.dias)),
            cell(&ids(&r.ucs)),
            cell(&ids(&r.objs)),
            cell(&ids(&r.data)),
            cell(&r.work.join(" · ")),
            cell(&r.tests.join(" · "))
        );
    }
    let errs = t.errors();
    let notes = t.notes();
    let mut warns = vec![];
    for (no, r) in &t.reach {
        if let Some(ow) = t.owner(no).filter(|o| !o.uc) {
            if ow.v.get("s").s() != "gone" && r.count() == 0 {
                warns.push(format!("{}: 어디에도 이어지지 않았다 — 채우는 상자에서 realization 선을 잇거나, 그림 · 순서도의 reqs에 번호를 적는다", no));
            }
        }
    }
    if !errs.is_empty() || !warns.is_empty() || !notes.is_empty() {
        let _ = writeln!(o);
    }
    for e in &errs {
        let _ = writeln!(o, "잘못 · {}", e);
    }
    for w in &warns {
        let _ = writeln!(o, "경고 · {}", w);
    }
    for n in &notes {
        let _ = writeln!(o, "알림 · {}", n);
    }
    (o, errs.len(), warns.len())
}

/// 지금 plan.mjs가 이 번호(또는 그 순서도)를 적는 곳
fn plan_lines(t: &Trace, ow: &Owner, r: &Reach) -> Vec<String> {
    let mut v = vec![];
    if !ow.uc {
        if ow.v.get("kind").s() == "nonfunc" {
            v.push("계획서 6.3 기타 제약사항".to_string());
            v.push("분석서 5 제약사항".to_string());
        } else {
            v.push("계획서 1.2.2 주요 기능 설명".to_string());
        }
        v.push("분석서 6 요구사항 추적표".to_string());
    }
    let ucs = t.bd.usecases();
    let mut mine: Vec<&V> = r.ucs.iter().filter_map(|h| ucs.iter().find(|u| u.get("id").s() == h.id)).collect();
    if ow.uc {
        mine.insert(0, ow.v);
    }
    for u in mine {
        let i = ucs.iter().position(|x| std::ptr::eq(x, u)).unwrap_or(0);
        let name = if u.get("t").s().is_empty() { u.get("s").s() } else { u.get("t").s() };
        v.push(format!("U_{:02} {}(계획서 2.3.2, 분석서 2.1.2, 2.2.1, 3.3)", i + 1, cut(name, 30)));
    }
    v
}

/// 번호 하나 — 이 번호가 나오는 곳, 계획서 줄, 그리고 요구 상자면 ab impact의 "바뀌면 다시 볼 곳"
fn one(t: &Trace, no: &str) -> (String, i32) {
    let mut o = String::new();
    let Some(r) = t.reach.iter().find(|(n, _)| n == no).map(|(_, r)| r) else {
        let _ = writeln!(o, "{}는 이 보드에 없다 — 요구 상자의 no · 순서도의 no · reqs 어디에도 없다", no);
        return (o, 1);
    };
    let names = t.bd.el_names();
    let named = |id: &str| format!("{} {}", id, cut(names.get(id).copied().unwrap_or(""), 20)).trim().to_string();
    let hit = |h: &Hit| if h.via.is_empty() { h.id.clone() } else { format!("{} ← {}", h.id, h.via) };
    let line = |o: &mut String, label: &str, v: Vec<String>| {
        if !v.is_empty() {
            let _ = writeln!(o, "{} {}: {}", label, v.len(), v.join(" · "));
        }
    };
    let ow = t.owner(no);
    match ow {
        Some(ow) if ow.uc => {
            let _ = writeln!(o, "## {} {} — 순서도 {}", no, cut(ow.v.get("t").s(), 40), ow.v.get("id").s());
        }
        Some(ow) => {
            let v = ow.v;
            let _ = writeln!(o, "## {} {} — 요구 {} · {}", no, cut(v.get("n").s(), 40), v.get("id").s(), word(v.get("s").s()));
            if !v.get("accept").s().is_empty() {
                let _ = writeln!(o, "인수 기준: {}", cut(v.get("accept").s(), 80));
            }
        }
        None => {
            let _ = writeln!(o, "## {} — 요구 상자에 없는 번호", no);
        }
    }
    let _ = writeln!(o, "이 번호가 나오는 곳 {}", r.count());
    line(&mut o, "채우는 상자", r.boxes.iter().map(|b| named(b)).collect());
    line(&mut o, "그림", r.dias.iter().map(hit).collect());
    line(&mut o, "순서도", r.ucs.iter().map(hit).collect());
    line(&mut o, "객체", r.objs.iter().map(hit).collect());
    line(&mut o, "데이터", r.data.iter().map(hit).collect());
    line(&mut o, "일", r.work.iter().map(|w| named(w)).collect());
    line(&mut o, "시험", r.tests.clone());
    let mut code = 0;
    match ow {
        Some(ow) => {
            line(&mut o, "계획서", plan_lines(t, ow, r));
            if !ow.uc {
                if let Some(m) = impact::compute(t.bd, ow.v.get("id").s()) {
                    let _ = writeln!(o);
                    o.push_str(&impact::render(t.bd, ow.v.get("id").s(), &m));
                }
            }
        }
        None => {
            let _ = writeln!(o);
            let _ = writeln!(o, "잘못 · 이 번호를 가리키는 곳은 있는데 요구 상자가 없다 — 번호를 고치거나 요구 상자를 더한다");
            code = 1;
        }
    }
    (o, code)
}

/// PRD에서 읽은 번호
#[derive(Debug, Default)]
struct Prd {
    /// 요구로 적힌 번호 — (번호, 제목, 줄)
    defs: Vec<(String, String, usize)>,
    /// 지나가며 쓴 번호의 수
    mentions: usize,
}

/// 글 안의 번호 꼴 낱말을 차례로 (앞뒤가 글자 · 숫자 · 붙임표가 아닌 것만)
fn find_nos(s: &str) -> Vec<String> {
    let b: Vec<char> = s.chars().collect();
    let mut out = vec![];
    let mut i = 0;
    let word = |c: char| c.is_ascii_alphanumeric() || c == '-' || c == '_'; // 한글 토씨(FR-1을)는 붙어도 된다
    while i < b.len() {
        if b[i].is_ascii_uppercase() && (i == 0 || !word(b[i - 1])) {
            let mut j = i;
            while j < b.len() && (b[j].is_ascii_alphanumeric() || b[j] == '-' || b[j] == '.') {
                j += 1;
            }
            // 끝의 마침표는 글의 마침표다
            while j > i && b[j - 1] == '.' {
                j -= 1;
            }
            let w: String = b[i..j].iter().collect();
            if is_no(&w) && (j == b.len() || !word(b[j])) {
                out.push(w);
            }
            i = j.max(i + 1);
        } else {
            i += 1;
        }
    }
    out
}

/// 겉꾸밈(** · ` · [ ])을 벗긴다
fn bare(s: &str) -> String {
    s.replace("**", "").replace('`', "").replace(['[', ']'], "").trim().to_string()
}

/// PRD를 읽는다. 마크다운 표의 첫 칸, 또는 줄 머리(`- FR-1 …` · `### FR-1 …` · `1. FR-1 …`)에 있는 번호만 요구로 센다.
/// 나머지 자리의 번호는 언급이다. ``` 덩어리 안은 보지 않는다. `at`을 주면 그 글이 든 제목 아래(같은 깊이의 다음 제목 전까지)만 본다.
fn read_prd(src: &str, at: &str) -> Prd {
    let mut p = Prd::default();
    let mut fence = false;
    let mut inside = at.is_empty();
    let mut depth = 0usize;
    for (i, raw) in src.lines().enumerate() {
        let l = raw.trim();
        if l.starts_with("```") || l.starts_with("~~~") {
            fence = !fence;
            continue;
        }
        if fence {
            continue;
        }
        let hashes = l.chars().take_while(|&c| c == '#').count();
        if !at.is_empty() && hashes > 0 && l[hashes..].starts_with(' ') {
            if inside && hashes <= depth {
                inside = false;
            }
            if !inside && l.contains(at) {
                inside = true;
                depth = hashes;
                continue;
            }
        }
        if !inside {
            continue;
        }
        let mut def: Option<(String, String)> = None;
        if l.starts_with('|') {
            let cells: Vec<&str> = l.trim_matches('|').split('|').map(|c| c.trim()).collect();
            let first = bare(cells.first().copied().unwrap_or(""));
            if is_no(&first) {
                def = Some((first, bare(cells.get(1).copied().unwrap_or(""))));
            }
        } else {
            // 줄 머리 표시를 벗긴다: # · - · * · + · 1.
            let mut rest = l.trim_start_matches('#').trim_start();
            if hashes == 0 {
                if let Some(r) = rest.strip_prefix("- ").or_else(|| rest.strip_prefix("* ")).or_else(|| rest.strip_prefix("+ ")) {
                    rest = r.trim_start();
                } else if let Some(d) = rest.find(". ").filter(|&d| d > 0 && rest[..d].chars().all(|c| c.is_ascii_digit())) {
                    rest = rest[d + 2..].trim_start();
                } else {
                    rest = "";
                }
            }
            let rest = rest.replace("**", "").replace('`', "");
            let rest = rest.trim_start_matches('[');
            let end = rest.find(|c: char| !(c.is_ascii_alphanumeric() || c == '-' || c == '.')).unwrap_or(rest.len());
            let head = rest[..end].trim_end_matches('.');
            if is_no(head) {
                let title = rest[head.len()..].trim_start_matches([']', '.', ':', ' ']).trim_start_matches(['—', '-', '–', ':', '·']).trim();
                def = Some((head.to_string(), bare(title)));
            }
        }
        let mut seen = find_nos(l);
        if let Some((no, title)) = def {
            if let Some(k) = seen.iter().position(|x| *x == no) {
                seen.remove(k);
            }
            p.defs.push((no, title, i + 1));
        }
        p.mentions += seen.len();
    }
    p
}

/// reqSource({file, at?} 하나 또는 배열)를 [(파일, at)]로
fn sources(bd: &Board) -> Vec<(String, String)> {
    let one = |v: &V| -> Option<(String, String)> {
        match v {
            V::Str(s) if !s.is_empty() => Some((s.clone(), String::new())),
            V::Obj(_) if !v.get("file").s().is_empty() => Some((v.get("file").s().into(), v.get("at").s().into())),
            _ => None,
        }
    };
    match bd.b.get("reqSource") {
        V::Arr(a) => a.iter().filter_map(one).collect(),
        v => one(v).into_iter().collect(),
    }
}

/// 저장소 안 경로 — 지금 폴더에서, 없으면 보드 폴더부터 위로 올라가며 찾는다
fn find_file(file: &str, board: &Path) -> PathBuf {
    let p = PathBuf::from(file);
    if p.is_absolute() || p.exists() {
        return p;
    }
    let mut d = board.parent();
    while let Some(dir) = d {
        let c = dir.join(file);
        if c.exists() {
            return c;
        }
        d = dir.parent();
    }
    p
}

/// 제목을 견줄 꼴로 — 끝의 (괄호 말) · 마침표를 떼고 빈칸을 하나로
fn title_key(s: &str) -> String {
    let mut t = s.trim().trim_end_matches(['.', ':', ' ']).to_string();
    if t.ends_with(')') {
        if let Some(i) = t.rfind('(') {
            t.truncate(i);
        }
    }
    t.split_whitespace().collect::<Vec<_>>().join(" ")
}
/// 한쪽이 비었거나 한쪽이 다른 쪽의 앞부분이면 같은 요구로 본다
fn same_title(a: &str, b: &str) -> bool {
    a.is_empty() || b.is_empty() || a.starts_with(b) || b.starts_with(a)
}

/// PRD 대 보기 — (글, 경고 수). PRD 글들은 (이름, 글, at)
fn compare(t: &Trace, prds: &[(String, String, String)]) -> (String, usize) {
    let mut o = String::new();
    let mut defs: Vec<(String, String, String, usize)> = vec![]; // 번호, 제목, 파일, 줄
    let mut mentions = 0;
    for (name, src, at) in prds {
        let p = read_prd(src, at);
        mentions += p.mentions;
        defs.extend(p.defs.into_iter().map(|(n, ti, l)| (n, ti, name.clone(), l)));
    }
    let names: Vec<&str> = prds.iter().map(|p| p.0.as_str()).collect();
    let board_reqs: Vec<&Owner> = t.owners.iter().filter(|o| !o.uc).collect();
    let _ = writeln!(o, "## PRD 대 보기 — {}", names.join(" · "));
    let mut nos: Vec<&str> = vec![];
    for d in &defs {
        if !nos.contains(&d.0.as_str()) {
            nos.push(&d.0);
        }
    }
    let _ = writeln!(o, "PRD 요구 {} (언급 {}) · 보드 요구 상자 {}", nos.len(), mentions, board_reqs.len());
    let mut warns = vec![];
    let mut done: Vec<&str> = vec![];
    let at = |f: &str, l: usize| if prds.len() > 1 { format!("{}:{}", f, l) } else { format!("{}줄", l) };
    for (no, title, f, l) in &defs {
        if done.contains(&no.as_str()) {
            continue;
        }
        done.push(no);
        // 같은 번호가 다른 제목의 요구에 붙었으면 겹침 (표 한 줄 + 자세히 제목처럼 같은 요구를 두 번 적은 것은 겹침이 아니다)
        let mut kinds: Vec<(String, String, &str)> = vec![]; // 제목 열쇠, 자리, 제목
        for d in defs.iter().filter(|d| d.0 == *no) {
            let k = title_key(&d.1);
            match kinds.iter_mut().find(|x| same_title(&x.0, &k)) {
                Some(x) => {
                    if x.0.is_empty() {
                        x.0 = k;
                        x.2 = &d.1;
                    }
                }
                None => kinds.push((k, at(&d.2, d.3), &d.1)),
            }
        }
        if kinds.len() > 1 {
            let list: Vec<String> = kinds.iter().map(|x| format!("「{}」({})", cut(x.2, 20), x.1)).collect();
            warns.push(format!("PRD에서 {}가 다른 요구 {}개에 붙었다: {} — 한 번호는 요구 하나에만 쓴다", no, kinds.len(), list.join(" · ")));
        }
        match t.owner(no) {
            None => warns.push(format!("PRD의 {} 「{}」({})가 보드에 없다 — 요구 상자를 더하고 no에 {}를 적는다", no, cut(title, 30), at(f, *l), no)),
            Some(ow) if !ow.uc && ow.v.get("s").s() == "gone" => {
                warns.push(format!("PRD의 {}({})를 보드에서는 뺐다(gone) — PRD에서도 빼거나 요구를 되살린다", no, at(f, *l)))
            }
            _ => {}
        }
    }
    let mut both = vec![];
    for ow in &board_reqs {
        if done.contains(&ow.no.as_str()) {
            if !both.contains(&ow.no.as_str()) {
                both.push(ow.no.as_str());
            }
        } else if ow.v.get("s").s() != "gone" {
            warns.push(format!("보드의 {}({})가 PRD에 없다 — PRD에 적거나, 뺀 요구면 s: 'gone'으로 둔다", ow.no, ow.v.get("id").s()));
        }
    }
    for w in &warns {
        let _ = writeln!(o, "경고 · {}", w);
    }
    let _ = writeln!(o, "맞음 {}{}", both.len(), if both.is_empty() { String::new() } else { format!(": {}", both.join(" · ")) });
    let _ = writeln!(o, "경고 {}", warns.len());
    (o, warns.len())
}

pub fn run(a: &[String]) -> i32 {
    let mut pos: Vec<&str> = vec![];
    let (mut prd, mut md, mut strict) = (None::<Option<String>>, None::<String>, false);
    let mut i = 0;
    while i < a.len() {
        match a[i].as_str() {
            "--strict" => strict = true,
            "--md" => {
                let Some(f) = a.get(i + 1) else {
                    eprintln!("{}", USAGE);
                    return 2;
                };
                md = Some(f.clone());
                i += 1;
            }
            "--prd" => match a.get(i + 1).filter(|x| !x.starts_with("--")) {
                Some(f) => {
                    prd = Some(Some(f.clone()));
                    i += 1;
                }
                None => prd = Some(None),
            },
            x if x.starts_with("--") => {
                eprintln!("모르는 칸: {}\n{}", x, USAGE);
                return 2;
            }
            x => pos.push(x),
        }
        i += 1;
    }
    let (Some(file), true) = (pos.first(), pos.len() <= 2) else {
        eprintln!("{}", USAGE);
        return 2;
    };
    let path = PathBuf::from(file);
    let bd = match crate::board::load(&path) {
        Ok(b) => b,
        Err(e) => {
            eprintln!("읽지 못했다: {}", e);
            return 1;
        }
    };
    let dias = match diagrams(&bd, &path) {
        Ok(d) => d,
        Err(e) => {
            eprintln!("diagrams.js를 읽지 못했다: {}", e);
            return 1;
        }
    };
    let t = Trace::new(&bd, &dias);
    // PRD 글 모으기: --prd 파일 > --prd(빈) 또는 표에 붙일 reqSource
    let load_prds = |list: Vec<(String, String)>| -> Result<Vec<(String, String, String)>, String> {
        list.into_iter()
            .map(|(f, at)| {
                let p = find_file(&f, &path);
                std::fs::read_to_string(&p).map(|s| (f.clone(), s, at)).map_err(|e| format!("PRD를 읽지 못했다: {}: {}", p.display(), e))
            })
            .collect()
    };
    let (out, code) = if let Some(no) = pos.get(1) {
        let (o, c) = one(&t, no);
        (o, c)
    } else if let Some(p) = prd {
        let list = match p {
            Some(f) => vec![(f, String::new())],
            None => sources(&bd),
        };
        if list.is_empty() {
            eprintln!("PRD가 없다 — --prd <파일>을 주거나 보드 맨 위에 reqSource: {{file: '…'}}를 적는다");
            return 2;
        }
        match load_prds(list) {
            Ok(ps) => {
                let (o, w) = compare(&t, &ps);
                (o, if strict && w > 0 { 1 } else { 0 })
            }
            Err(e) => {
                eprintln!("{}", e);
                return 1;
            }
        }
    } else {
        let (mut o, e, mut w) = table(&t);
        let src = sources(&bd);
        if !src.is_empty() {
            match load_prds(src) {
                Ok(ps) => {
                    let (po, pw) = compare(&t, &ps);
                    o.push('\n');
                    o.push_str(&po);
                    w += pw;
                }
                Err(err) => {
                    eprintln!("{}", err);
                    return 1;
                }
            }
        }
        if let Some(f) = &md {
            if let Err(err) = std::fs::write(f, &o) {
                eprintln!("쓰지 못했다: {}: {}", f, err);
                return 1;
            }
        }
        (o, if e > 0 || (strict && w > 0) { 1 } else { 0 })
    };
    print!("{}", out);
    code
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::board::from_src;

    fn root() -> PathBuf {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("..")
    }
    fn memo() -> (Board, Vec<(String, V)>) {
        let p = root().join("examples/memo/board-data.js");
        let bd = crate::board::load(&p).unwrap();
        let d = diagrams(&bd, &p).unwrap();
        (bd, d)
    }
    fn want(name: &str) -> String {
        std::fs::read_to_string(root().join("rust/tests/req").join(name)).unwrap()
    }

    // 견본 시험 — 메모 앱 보드와 견본 PRD로 세 명령의 글이 견본과 바이트까지 같다.
    // 견본을 고칠 때: cargo build 뒤 rust/tests/req.sh가 적는 명령으로 다시 뽑고, 바뀐 줄을 눈으로 본다.
    #[test]
    fn golden_table() {
        let (bd, d) = memo();
        let (o, e, w) = table(&Trace::new(&bd, &d));
        assert_eq!(o, want("memo.table.md"));
        assert_eq!((e, w), (0, 0));
    }

    #[test]
    fn golden_one() {
        let (bd, d) = memo();
        let (o, c) = one(&Trace::new(&bd, &d), "FR-1");
        assert_eq!(o, want("memo.FR-1.txt"));
        assert_eq!(c, 0);
    }

    #[test]
    fn golden_prd() {
        let (bd, d) = memo();
        let src = want("memo-prd.md");
        let (o, w) = compare(&Trace::new(&bd, &d), &[("rust/tests/req/memo-prd.md".into(), src, String::new())]);
        assert_eq!(o, want("memo.prd.txt"));
        assert_eq!(w, 3);
    }

    #[test]
    fn inherit_from_of_and_realization() {
        let bd = from_src(
            r#"window.BOARD = {format: 1, frames: [{id: 'w'}],
  elements: [
    {f: 'w', id: 'rq_a', t: 'requirement', n: 'A', no: 'FR-1', s: 'done'},
    {f: 'w', id: 'rq_b', t: 'requirement', n: 'B', no: 'NFR-1', s: 'todo'},
    {f: 'w', id: 'm_f', t: 'bservice', n: '기능', rep: {of: 'save'}},
    {f: 'w', id: 'ac', t: 'acomp', n: '화면'}
  ],
  relations: [['m_f', 'rq_a', 'realization'], ['ac', 'rq_b', 'realization']],
  usecases: [{id: 'save', f: 'w', reqs: ['UC-9']}, {id: 'two', f: 'w', no: 'UC-2'}],
  objectMap: {objects: {ac: {name: '화면'}}},
  diagrams: {
    seq: {type: 'sequence', of: 'save'},
    rq: {type: 'requirement', of: 'rq_b'},
    cls: {type: 'class', of: ['ac'], nodes: [{id: 'n', reqs: ['UC-2']}]},
    up: {type: 'class', of: 'cls'}
  }
};"#,
        )
        .unwrap();
        let d: Vec<(String, V)> = bd.b.get("diagrams").entries().to_vec();
        let t = Trace::new(&bd, &d);
        let r = |no: &str| &t.reach.iter().find(|(n, _)| n == no).unwrap().1;
        assert_eq!(r("FR-1").dias, [Hit { id: "seq".into(), via: "순서도 save".into() }]);
        assert_eq!(r("FR-1").ucs, [Hit { id: "save".into(), via: "상자 m_f".into() }]);
        assert_eq!(r("NFR-1").dias.iter().map(|h| h.id.as_str()).collect::<Vec<_>>(), ["rq", "cls", "up"]);
        assert_eq!(r("NFR-1").objs, [Hit { id: "ac".into(), via: "상자 ac".into() }]);
        assert_eq!(r("UC-2").dias.iter().map(|h| (h.id.as_str(), h.via.as_str())).collect::<Vec<_>>(), [("cls", "마디 n"), ("up", "그림 cls")]);
        // 요구 상자에 없는 UC-9를 가리키면 잘못
        assert_eq!(t.errors(), ["UC-9는 요구 상자에 없는데 가리킨다: 그림 seq · 순서도 save — 번호를 고치거나 요구 상자를 더한다"]);
    }

    #[test]
    fn prd_lines_and_mentions() {
        let p = read_prd(
            "# PRD\n\nFR-1을 먼저 한다.\n\n| 번호 | 요구 |\n|---|---|\n| **FR-1** | 남는다 |\n| FR-2 | 찾는다 |\n\n- FR-3: 빠르다 (FR-1과 함께)\n### NFR-1 — 3초\n1. `SEC-2` 잠근다\n```\n- FR-9 덩어리 안\n```\n## 나중\n- FR-4 뒤에\n",
            "",
        );
        let d: Vec<(&str, &str, usize)> = p.defs.iter().map(|(n, t, l)| (n.as_str(), t.as_str(), *l)).collect();
        assert_eq!(d, [("FR-1", "남는다", 7), ("FR-2", "찾는다", 8), ("FR-3", "빠르다 (FR-1과 함께)", 10), ("NFR-1", "3초", 11), ("SEC-2", "잠근다", 12), ("FR-4", "뒤에", 17)]);
        assert_eq!(p.mentions, 2); // 3줄의 FR-1, 10줄의 FR-1
        let only = read_prd("# PRD\n## 요구\n- FR-1 남는다\n### 더\n- FR-2 찾는다\n## 나중\n- FR-4 뒤에\n", "요구");
        assert_eq!(only.defs.iter().map(|d| d.0.as_str()).collect::<Vec<_>>(), ["FR-1", "FR-2"]);
        assert_eq!(find_nos("FR-1, NFR-2. (UC-3) xFR-4 FR-5a FR-3.1."), ["FR-1", "NFR-2", "UC-3", "FR-3.1"]);
    }

    #[test]
    fn req_source_shapes() {
        let b = from_src("window.BOARD = {reqSource: {file: 'docs/PRD.md', at: '요구'}}").unwrap();
        assert_eq!(sources(&b), [("docs/PRD.md".to_string(), "요구".to_string())]);
        let b = from_src("window.BOARD = {reqSource: [{file: 'a.md'}, 'b.md']}").unwrap();
        assert_eq!(sources(&b).len(), 2);
    }
}
