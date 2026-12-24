//! `ab check` — skills/archi-board/scripts/check.mjs와 같은 규칙 · 같은 글 · 같은 차례 · 같은 끝 번호.
//! 고치면 둘 다 고친다. 시험: `tools/test-check.mjs`가 틀린 보드를 두 점검에 넣어 출력 전체를 견준다.
//! 종류 표는 지을 때 엔진의 MODEL을 넣고(build.rs), 다이어그램 규칙은 그리개(engine/v1/diagram.js)를
//! ab 안에 넣어 node로 돌린다 — 보드 파일은 실행하지 않고 읽은 값만 JSON으로 넘긴다.
//! 요구 번호(reqs) 규칙은 reqs.rs.
use crate::board::Board;
use crate::js::{js_space, json_parse, parse_board_script, parse_value_at, stringify, Obj, J};
use crate::reqs;
use crate::value::V;
use std::collections::{HashMap, HashSet};
use std::io::Write;
use std::path::Path;
use std::process::{Command, Stdio};

const MODEL_SRC: &str = include_str!(concat!(env!("OUT_DIR"), "/model.js"));
const DIAGRAM_SRC: &str = include_str!("../../engine/v1/diagram.js");
const DIAGRAM_RUN: &str = "const I = JSON.parse(require('fs').readFileSync(0, 'utf8')); const w = { BOARD: I.board }; new Function('window', I.src)(w); \
process.stdout.write(JSON.stringify(I.list.map(([id, d]) => { const r = w.ArchiDiagram.check(Object.assign({}, d, { id }), I.board); return [r.errs, r.warns]; })));";

const LAYOUTS: [&str; 10] = ["rows", "ring", "time", "objects", "datamap", "matrix", "screens", "cards", "view", "insight"];
const STATES: [&str; 5] = ["done", "part", "todo", "cand", "gone"];
const TABLES: [&str; 18] = ["req", "usecase", "actor", "seq", "state", "class", "crc", "layer", "data", "screen", "check", "work", "branch", "ban", "why", "place", "ask", "step"];

pub struct Report {
    pub errs: Vec<String>,
    pub warns: Vec<String>,
    /// 경고 · 잘못 뒤에 붙는 셈 줄
    pub info: Vec<String>,
}

/* ───────── JS 값 다루기 ───────── */

static UNDEF: J = J::Undef;

/// `v.k` — 없거나 객체가 아니면 undefined
fn g<'a>(v: &'a J, k: &str) -> &'a J {
    match v {
        J::Obj(o) => o.get(k).unwrap_or(&UNDEF),
        _ => &UNDEF,
    }
}
fn at(v: &J, i: usize) -> &J {
    match v {
        J::Arr(a) => a.get(i).unwrap_or(&UNDEF),
        _ => &UNDEF,
    }
}
/// `Array.isArray(v) ? v : []`
fn arr(v: &J) -> &[J] {
    match v {
        J::Arr(a) => a,
        _ => &[],
    }
}
/// `[].concat(v || [])`
fn many(v: &J) -> Vec<&J> {
    match v {
        J::Arr(a) => a.iter().collect(),
        _ if v.truthy() => vec![v],
        _ => vec![],
    }
}
/// `Object.entries(v || {})`
fn entries(v: &J) -> Vec<(String, &J)> {
    match v {
        // 글을 넣은 자리도 Node처럼 글자 하나씩
        J::Str(s) => (0..s.encode_utf16().count()).map(|i| (i.to_string(), &UNDEF)).collect(),
        J::Obj(o) => o.entries().into_iter().map(|(k, x)| (k.to_string(), x)).collect(),
        J::Arr(a) => a.iter().enumerate().map(|(i, x)| (i.to_string(), x)).collect(),
        _ => vec![],
    }
}
/// `[…].join(' · ')` — undefined · null은 빈 글이 된다
fn join<'a>(xs: impl IntoIterator<Item = &'a J>) -> String {
    xs.into_iter().map(|v| if nullish(v) { String::new() } else { v.tos() }).collect::<Vec<_>>().join(" · ")
}
/// `Set` · `includes`에서 같은 값 — 숫자 1과 글 '1'은 다르다
fn key(v: &J) -> String {
    let t = match v {
        J::Num(_) => 'n',
        J::Str(_) => 's',
        J::Undef => 'u',
        J::Null => '0',
        J::Bool(_) => 'b',
        _ => 'o',
    };
    format!("{}{}", t, v.tos())
}
fn ids<'a>(xs: impl IntoIterator<Item = &'a J>) -> HashSet<String> {
    xs.into_iter().map(key).collect()
}
/// `+v`
fn num(v: &J) -> f64 {
    match v {
        J::Num(n) => *n,
        J::Null => 0.0,
        J::Bool(b) => *b as u8 as f64,
        J::Str(s) if s.trim().is_empty() => 0.0,
        J::Str(s) => s.trim().parse().unwrap_or(f64::NAN),
        _ => f64::NAN,
    }
}
fn finite(v: &J) -> Option<f64> {
    match v {
        J::Num(n) if n.is_finite() => Some(*n),
        _ => None,
    }
}
fn nullish(v: &J) -> bool {
    matches!(v, J::Undef | J::Null)
}
/// `[...String(v || '')].length`
fn text_len(v: &J) -> usize {
    if v.truthy() {
        v.tos().chars().count()
    } else {
        0
    }
}
fn is_in(v: &J, list: &[&str]) -> bool {
    matches!(v, J::Str(s) if list.contains(&s.as_str()))
}
fn state_ok(v: &J) -> bool {
    *v == J::Undef || matches!(v, J::Str(s) if s.is_empty()) || is_in(v, &STATES) || is_in(v, &["rule"])
}

fn from_v(v: &V) -> J {
    match v {
        V::Null => J::Null,
        V::Bool(b) => J::Bool(*b),
        V::Num(n) => J::Num(*n),
        V::Str(s) => J::Str(s.clone()),
        V::Arr(a) => J::Arr(a.iter().map(from_v).collect()),
        V::Obj(o) => {
            let mut x = Obj::new();
            for (k, v) in o {
                x.set(k, from_v(v));
            }
            J::Obj(x)
        }
    }
}

struct Model {
    types: J,
    rels: J,
    insights: J,
    rkind: J,
    rver: J,
}

fn model() -> Result<Model, String> {
    let get = |name: &str| -> Result<J, String> {
        let k = format!("const {} =", name);
        let i = MODEL_SRC.find(&k).ok_or(format!("엔진 MODEL에 {}가 없다", name))? + k.len();
        parse_value_at(MODEL_SRC, i)
    };
    Ok(Model { types: get("TYPES")?, rels: get("RELS")?, insights: get("INSIGHTS")?, rkind: get("RKIND")?, rver: get("RVER")? })
}

fn known_name(table: &J, v: &J) -> bool {
    g(table, &v.tos()).truthy()
}
fn names(table: &J) -> String {
    entries(table).into_iter().map(|(k, _)| k).collect::<Vec<_>>().join(" · ")
}

/* ───────── 글자 모양 ───────── */

fn word(c: char) -> bool {
    c.is_ascii_alphanumeric() || c == '_'
}

/// check.mjs의 CODEY — 처음 보는 사람용 이름에 든 코드처럼 보이는 말
fn codey(s: &str) -> bool {
    if s.contains("/api/") || s.contains("=>") || s.contains(['{', '}', '<', '>']) {
        return true;
    }
    let c: Vec<char> = s.chars().collect();
    let is = |i: usize, f: fn(&char) -> bool| c.get(i).is_some_and(f);
    let ends = |i: usize| !c.get(i).is_some_and(|&x| word(x));
    for i in 0..c.len() {
        if c[i] == '#' && is(i + 1, char::is_ascii_digit) {
            return true;
        }
        if c[i] == '(' && c.get(i + 1) == Some(&')') && i > 0 && word(c[i - 1]) {
            return true;
        }
        if c[i] == '.' {
            for ext in ["js", "mjs", "ts", "tsx", "py", "go", "rs", "java", "json", "md", "yml", "yaml"] {
                let n = ext.len();
                if c[i + 1..].iter().take(n).copied().eq(ext.chars()) && ends(i + 1 + n) {
                    return true;
                }
            }
        }
        if i > 0 && word(c[i - 1]) {
            continue;
        }
        // FR-12 꼴
        let up = c[i..].iter().take_while(|x| x.is_ascii_uppercase()).count();
        if (1..=3).contains(&up) && c.get(i + up) == Some(&'-') {
            let d = c[i + up + 1..].iter().take_while(|x| x.is_ascii_digit()).count();
            if d > 0 && ends(i + up + 1 + d) {
                return true;
            }
        }
        // snake_case 꼴
        let w: Vec<char> = c[i..].iter().copied().take_while(|&x| word(x)).collect();
        if w.len() > 2 && w[0].is_ascii_lowercase() && w.iter().all(|&x| x.is_ascii_lowercase() || x == '_') && w[1..w.len() - 1].contains(&'_') {
            return true;
        }
    }
    false
}

fn picture_ext(lower: &str) -> bool {
    [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"].iter().any(|e| lower.ends_with(e))
}
/// 보고서 · 판단 · 장면의 img — images 열쇠이거나 경로 · 주소
fn img_ok(images: &J, k: &J) -> bool {
    if *k == J::Undef || matches!(k, J::Str(s) if s.is_empty()) || *g(images, &k.tos()) != J::Undef {
        return true;
    }
    let s = k.tos().to_lowercase();
    let folder = s.split_once('/').is_some_and(|(h, _)| !h.is_empty() && h.chars().all(|c| word(c) || c == '.' || c == '-'));
    ["data:", "http:", "https:", "/", "./", "../"].iter().any(|p| s.starts_with(p)) || folder || picture_ext(&s)
}

/* ───────── 점검 ───────── */

struct Out {
    errs: Vec<String>,
    warns: Vec<String>,
}

impl Out {
    fn err(&mut self, t: String) {
        self.errs.push(t);
    }
    fn warn(&mut self, t: String) {
        self.warns.push(t);
    }
    fn dup<'a>(&mut self, list: impl IntoIterator<Item = &'a J>, what: &str) -> HashSet<String> {
        let mut s = HashSet::new();
        for id in list {
            if !s.insert(key(id)) {
                self.err(format!("{} id가 겹친다: {}", what, id.tos()));
            }
        }
        s
    }
    /// 글 한도 — max를 넘으면 경고, 두 배를 넘으면 잘못
    fn long(&mut self, w: &str, what: &str, v: &J, max: usize) {
        let n = match v {
            J::Str(s) => s.chars().count(),
            _ => 0,
        };
        if n > max * 2 {
            self.err(format!("{}: {}이 {}자다 — {}자를 넘으면 안 된다. {}자 안팎으로 줄이고 자세한 것은 basis나 문서에 둔다", w, what, n, max * 2, max));
        } else if n > max {
            self.warn(format!("{}: {}이 {}자다 — {}자 안팎으로 짧게 쓴다", w, what, n, max));
        }
    }
}

/// `[창, id, 종류, 이름, 설명, 상태, ?, {더}]` → 객체
fn element(x: &J) -> J {
    let J::Arr(a) = x else { return x.clone() };
    let mut o = Obj::new();
    for (i, k) in ["f", "id", "t", "n", "d", "s"].iter().enumerate() {
        o.set(k, a.get(i).cloned().unwrap_or(J::Undef));
    }
    if let Some(J::Obj(more)) = a.get(7) {
        for (k, v) in more.entries() {
            o.set(k, v.clone());
        }
    }
    J::Obj(o)
}

/// `[a, b, t]` 또는 `{from, to, type}`
fn triple<'a>(r: &'a J, keys: [&str; 3]) -> [&'a J; 3] {
    match r {
        J::Arr(_) => [at(r, 0), at(r, 1), at(r, 2)],
        _ => [g(r, keys[0]), g(r, keys[1]), g(r, keys[2])],
    }
}

/// window.BOARD 값. 값만 쓴 파일이면 JS처럼 읽고, 아니면 ab의 다른 명령처럼 첫 값을 읽는다.
/// 옆의 diagrams.js 그림은 `diagrams`에 덧댄다
fn board_value(bd: &Board, data_file: &Path, dias: &[(String, V)]) -> J {
    let strict = std::fs::read(data_file).ok().and_then(|b| parse_board_script(&String::from_utf8_lossy(&b)).ok().flatten());
    let mut b = match strict {
        Some(J::Obj(o)) => o,
        _ => match from_v(&bd.b) {
            J::Obj(o) => o,
            _ => Obj::new(),
        },
    };
    if data_file.parent().unwrap_or(Path::new(".")).join("diagrams.js").exists() && !dias.is_empty() {
        let mut o = Obj::new();
        for (k, d) in dias {
            o.set(k, from_v(d));
        }
        b.set("diagrams", J::Obj(o));
    }
    J::Obj(b)
}

pub fn run(bd: &Board, data_file: &Path) -> Result<Report, String> {
    let dias = reqs::diagrams(bd, data_file).map_err(|e| format!("diagrams.js를 읽지 못했다: {}", e))?;
    let model = model()?;
    let board = board_value(bd, data_file, &dias);
    let b = &board;
    let mut o = Out { errs: vec![], warns: vec![] };

    let format = g(b, "format");
    if format.truthy() && num(format).floor() != 1.0 {
        o.err(format!("format {} — 이 점검은 형식 1용이다", format.tos()));
    }
    let frames = arr(g(b, "frames"));
    let fid = o.dup(frames.iter().map(|f| g(f, "id")), "창");
    for f in frames {
        let (id, layout, aud) = (g(f, "id").tos(), g(f, "layout"), g(f, "aud"));
        if layout.truthy() && !is_in(layout, &LAYOUTS) {
            o.err(format!("창 {}: 모르는 layout {} ({})", id, layout.tos(), LAYOUTS.join(" · ")));
        }
        if !g(f, "title").truthy() {
            o.warn(format!("창 {}: title이 없다", id));
        }
        if !nullish(aud) && !is_in(aud, &["view", "build"]) {
            o.err(format!("창 {}: aud는 'view'(처음 보는 사람) 또는 'build'(만드는 사람)", id));
        }
    }
    for l in ["objects", "datamap", "matrix", "ring", "screens"] {
        if frames.iter().filter(|f| is_in(g(f, "layout"), &[l])).count() > 1 {
            o.err(format!("layout '{}' 창은 하나만 둘 수 있다", l));
        }
    }
    let els: Vec<J> = arr(g(b, "elements")).iter().map(element).collect();
    let eid = o.dup(els.iter().map(|x| g(x, "id")), "상자");
    let has_el = |v: &J| eid.contains(&key(v));
    let has_frame = |v: &J| fid.contains(&key(v));
    // 같은 id가 둘이면 처음 것
    let mut by_id: HashMap<String, &J> = HashMap::new();
    for x in &els {
        by_id.entry(key(g(x, "id"))).or_insert(x);
    }
    let rels: Vec<[&J; 3]> = arr(g(b, "relations")).iter().map(|r| triple(r, ["from", "to", "type"])).collect();

    for x in &els {
        let (id, t, s) = (g(x, "id").tos(), g(x, "t"), g(x, "s"));
        if !has_frame(g(x, "f")) {
            o.err(format!("상자 {}: 없는 창 {}", id, g(x, "f").tos()));
        }
        if !known_name(&model.types, t) {
            o.err(format!("상자 {}: 모르는 종류 {}", id, t.tos()));
        }
        if !state_ok(s) {
            o.err(format!("상자 {}: 모르는 상태 {} (done · part · todo · cand · gone)", id, s.tos()));
        }
        if !g(x, "n").truthy() {
            o.err(format!("상자 {}: 이름(n)이 없다", id));
        }
        let f = frames.iter().find(|f| key(g(f, "id")) == key(g(x, "f")));
        if f.is_some_and(|f| is_in(g(f, "layout"), &["time"])) && is_in(t, &["plateau", "wp"]) && *g(x, "col") == J::Undef {
            o.err(format!("상자 {}: time 창의 plateau · wp에는 col이 있어야 한다", id));
        }
        if is_in(t, &["requirement"]) {
            let (kind, verify, tests, accept) = (g(x, "kind"), g(x, "verify"), g(x, "tests"), g(x, "accept"));
            if !nullish(kind) && !known_name(&model.rkind, kind) {
                o.err(format!("요구 {}: kind는 {} 가운데 하나", id, names(&model.rkind)));
            }
            if !nullish(verify) && !known_name(&model.rver, verify) {
                o.err(format!("요구 {}: verify는 {} 가운데 하나", id, names(&model.rver)));
            }
            if !nullish(tests) && !matches!(tests, J::Arr(a) if a.iter().all(|t| matches!(t, J::Str(_)))) {
                o.err(format!("요구 {}: tests는 시험 파일 경로의 배열", id));
            }
            if is_in(verify, &["test"]) && arr(tests).is_empty() {
                o.warn(format!("요구 {}: 확인 방법이 시험(test)인데 tests가 비었다 — 시험 파일을 적거나 verify를 바꾼다", id));
            }
            if accept.truthy() && text_len(accept) > 120 {
                o.warn(format!("요구 {}: 인수 기준(accept)이 {}자 — 120자 안으로", id, text_len(accept)));
            }
        } else {
            for k in ["no", "kind", "accept", "verify"] {
                if !nullish(g(x, k)) {
                    o.warn(format!("상자 {}: {}는 요구(requirement) 상자의 칸이다", id, k));
                }
            }
        }
        if !nullish(g(x, "ch")) && !matches!(g(x, "ch"), J::Str(_)) {
            o.err(format!("상자 {}: ch(바뀐 날 · 무엇)는 글이어야 한다", id));
        }
    }

    let om = g(b, "objectMap");
    let objs = g(om, "objects");
    let has_obj = |v: &J| g(objs, &v.tos()).truthy();
    let dmap = g(b, "dataMap");
    let data_ids = ids(arr(g(dmap, "data")).iter().map(|x| g(x, "id")));

    // 처음 보는 사람용 한 장 그림
    let views: Vec<&J> = frames.iter().filter(|f| is_in(g(f, "layout"), &["view"])).collect();
    if views.is_empty() && !frames.iter().any(|f| is_in(g(f, "aud"), &["view"])) {
        o.warn("처음 보는 사람용 그림(layout 'view')이 없다 — 보드를 여는 사람이 객체 지도부터 보게 된다. references/audience.md".into());
    }
    for f in &views {
        let fk = key(g(f, "id"));
        let fi = g(f, "id").tos();
        let its: Vec<&J> = els.iter().filter(|x| key(g(x, "f")) == fk).collect();
        let map = g(f, "map").truthy();
        if map && its.len() > 48 {
            o.warn(format!("창 {}: 설계 지도에 상자 {}개 — 48개를 넘으면 한 칸의 글이 너무 작아진다. 기능을 줄이거나 지도를 나눈다", fi, its.len()));
        }
        if !map && its.len() > 30 {
            o.warn(format!("창 {}: 한 장 그림에 상자 {}개 — 30개를 넘으면 처음 보는 사람이 길을 잃는다. 그림을 둘로 나눈다", fi, its.len()));
        }
        if !g(f, "desc").truthy() {
            o.warn(format!("창 {}: desc(이 그림을 어떻게 읽나)가 비었다", fi));
        }
        let mut kid_of: HashMap<String, String> = HashMap::new();
        for x in its {
            let id = g(x, "id").tos();
            let kids = arr(g(x, "kids"));
            if kids.len() > 6 {
                o.warn(format!("상자 {}: 틀 안 단계가 {}개 — 6개를 넘으면 이름이 잘린다. 묶어서 이름을 붙이고 자세한 차례는 다른 그림으로", id, kids.len()));
            }
            for k in kids {
                let ks = k.tos();
                match by_id.get(&key(k)).filter(|y| y.truthy()) {
                    None => o.err(format!("상자 {}: kids의 {}가 상자에 없다", id, ks)),
                    Some(y) if key(g(y, "f")) != key(g(x, "f")) => o.err(format!("상자 {}: kids의 {}는 같은 창({})에 있어야 한다", id, ks, g(x, "f").tos())),
                    Some(_) => match kid_of.get(&ks) {
                        Some(first) => o.err(format!("상자 {}: 두 틀({} · {})의 kids에 있다", ks, first, id)),
                        None => {
                            kid_of.insert(ks, id.clone());
                        }
                    },
                }
            }
            for (k, min) in [("row", 0.0), ("col", 0.0), ("span", 1.0)] {
                let v = g(x, k);
                if !nullish(v) && !matches!(v, J::Num(n) if *n >= min) {
                    o.err(format!("상자 {}: {}는 {} 이상의 숫자", id, k, min as u8));
                }
            }
            let (col, span, cols) = (g(x, "col"), g(x, "span"), g(f, "cols"));
            let span_n = if span.truthy() { num(span) } else { 1.0 };
            if cols.truthy() && !nullish(col) && num(col) + span_n > num(cols) {
                let shown = if span.truthy() { span.tos() } else { "1".into() };
                o.warn(format!("상자 {}: col {} + span {}이 창의 cols {}를 넘는다", id, col.tos(), shown, cols.tos()));
            }
            let n = g(x, "n");
            let name = if n.truthy() { n.tos() } else { String::new() };
            if codey(&name) {
                o.warn(format!("상자 {}: 처음 보는 사람용 이름에 코드처럼 보이는 말이 있다 — \"{}\" (주소 · 파일 · 번호는 d나 만드는 사람 쪽으로)", id, name));
            }
            let max = if is_in(g(x, "t"), &["requirement"]) { 26 } else { 22 };
            if name.chars().count() > max {
                o.warn(format!("상자 {}: 이름이 {}자 — 22자 안으로 줄이고 나머지는 sub나 d로", id, name.chars().count()));
            }
            let see = g(x, "see");
            if see.truthy() && !has_el(see) && !has_frame(see) && !has_obj(see) && !data_ids.contains(&key(see)) {
                o.err(format!("상자 {}: see의 {}를 찾을 수 없다 (상자 · 창 · 객체 id)", id, see.tos()));
            }
        }
    }
    let view_ids = ids(views.iter().map(|f| g(f, "id")));
    for x in els.iter().filter(|x| g(x, "kids").truthy() && !view_ids.contains(&key(g(x, "f")))) {
        o.warn(format!("상자 {}: kids는 layout 'view' 창에서만 그려진다", g(x, "id").tos()));
    }
    for f in frames.iter().filter(|f| is_in(g(f, "layout"), &["ring"])) {
        for id in arr(g(f, "ring")).iter().chain(arr(g(f, "center"))) {
            if !has_el(id) {
                o.err(format!("창 {}: ring/center의 {}가 상자에 없다", g(f, "id").tos(), id.tos()));
            }
        }
    }
    for [a, c, t] in &rels {
        let w = format!("관계 {} → {}", a.tos(), c.tos());
        for x in [a, c] {
            if !has_el(x) {
                o.err(format!("{}: {}가 상자에 없다", w, x.tos()));
            }
        }
        if !known_name(&model.rels, t) {
            o.err(format!("{}: 모르는 관계 {}", w, t.tos()));
        }
    }
    for x in arr(g(b, "flows")) {
        let [a, c, _] = triple(x, ["from", "to", "type"]);
        for id in [a, c] {
            if !has_frame(id) {
                o.err(format!("흐름 {} → {}: 없는 창 {}", a.tos(), c.tos(), id.tos()));
            }
        }
    }
    for (i, t) in arr(g(b, "tour")).iter().enumerate() {
        for id in arr(g(t, "f")) {
            if !has_frame(id) {
                o.err(format!("따라가기 {}: 없는 창 {}", i + 1, id.tos()));
            }
        }
        for id in arr(g(t, "ids")) {
            if !has_el(id) {
                o.err(format!("따라가기 {}: 없는 상자 {}", i + 1, id.tos()));
            }
        }
        if arr(g(t, "f")).is_empty() {
            o.err(format!("따라가기 {}: f(보여 줄 창)가 비었다", i + 1));
        }
    }
    let lanes = g(b, "lanes");
    for (k, v) in entries(lanes) {
        if !matches!(v, J::Arr(_)) || !has_el(at(v, 1)) {
            o.err(format!("세로 줄 {}: [이름, 상자 id] 모양이 아니거나 상자가 없다", k));
        }
    }
    let has_lane = |v: &J| g(lanes, &v.tos()).truthy();
    let usecases = arr(g(b, "usecases"));
    let uid = o.dup(usecases.iter().map(|u| g(u, "id")), "유즈케이스");
    let has_uc = |v: &J| uid.contains(&key(v));
    for u in usecases {
        let id = g(u, "id").tos();
        if !has_frame(g(u, "f")) {
            o.err(format!("유즈케이스 {}: 없는 창 {}", id, g(u, "f").tos()));
        }
        let ls = arr(g(u, "lanes"));
        for k in ls {
            if !has_lane(k) {
                o.err(format!("유즈케이스 {}: 없는 세로 줄 {}", id, k.tos()));
            }
        }
        let own = ids(ls);
        for (i, s) in arr(g(u, "steps")).iter().enumerate() {
            let [a, c, t] = triple(s, ["a", "b", "t"]);
            for k in [a, c] {
                if !own.contains(&key(k)) {
                    o.err(format!("유즈케이스 {} {}칸: 줄 {}가 lanes에 없다", id, i + 1, k.tos()));
                }
            }
            if !t.truthy() {
                o.err(format!("유즈케이스 {} {}칸: 하는 일이 비었다", id, i + 1));
            }
        }
    }

    let diagrams = g(b, "diagrams");
    // 그림이 diagrams에 있나
    let has_dia = |k: &J| g(diagrams, &k.tos()).truthy() || matches!(diagrams, J::Arr(a) if k.tos().parse::<usize>().is_ok_and(|i| i < a.len()));
    let pres = arr(g(b, "pres"));
    // 패널 사진 · 보고서 · 설계 지도 · 발표 차례
    {
        let images = g(b, "images");
        let img = |o: &mut Out, w: String, k: &J| {
            if !img_ok(images, k) {
                o.err(format!("{}: img {}가 images에도 없고 경로나 주소도 아니다", w, k.tos()));
            }
        };
        for u in usecases {
            for (k, sc) in arr(g(g(u, "story"), "scenes")).iter().enumerate() {
                img(&mut o, format!("유즈케이스 {}의 장면 {}", g(u, "id").tos(), k + 1), g(sc, "img"));
            }
        }
        for x in arr(g(b, "insights")) {
            img(&mut o, format!("판단 {}", g(x, "id").tos()), g(x, "img"));
        }
        for (id, x) in entries(objs) {
            img(&mut o, format!("객체 {}", id), g(x, "img"));
        }
        let mut no_dia: Vec<String> = vec![];
        for x in els.iter().filter(|x| g(x, "rep").truthy()) {
            let r = g(x, "rep");
            let id = g(x, "id").tos();
            let w = format!("상자 {}의 보고서(rep)", id);
            let of = many(g(r, "of"));
            img(&mut o, w.clone(), g(r, "img"));
            for d in many(g(r, "dia")) {
                let k = match d {
                    J::Str(_) => d,
                    _ if g(d, "dia").truthy() => g(d, "dia"),
                    _ => g(d, "id"),
                };
                if k.truthy() && diagrams.truthy() && !has_dia(k) {
                    no_dia.push(format!("{} → {}", id, k.tos()));
                }
                if !matches!(d, J::Obj(_) | J::Arr(_)) {
                    continue;
                }
                img(&mut o, w.clone(), g(d, "img"));
                // hl — 그 그림에서 밝게 둘 마디
                let hl = g(d, "hl");
                if *hl == J::Undef {
                    continue;
                }
                let nodes = g(g(diagrams, &k.tos()), "nodes");
                if !matches!(hl, J::Arr(a) if a.iter().all(|x| matches!(x, J::Str(_)))) {
                    o.err(format!("{}: hl은 마디 id의 배열", w));
                } else if k.truthy() && matches!(nodes, J::Arr(_)) {
                    let ns = ids(arr(nodes).iter().map(|n| g(n, "id")));
                    for h in arr(hl) {
                        if !ns.contains(&key(h)) {
                            o.err(format!("{}: hl의 {}가 그림 {}의 마디에 없다", w, h.tos(), k.tos()));
                        }
                    }
                }
            }
            for k in &of {
                if !has_uc(k) && !has_el(k) && !data_ids.contains(&key(k)) && *g(objs, &k.tos()) == J::Undef {
                    o.err(format!("{}: of {}가 순서도 · 상자 · 객체 · 데이터에 없다", w, k.tos()));
                }
            }
            let table = g(r, "table");
            if *table != J::Undef && !is_in(table, &TABLES) {
                o.err(format!("{}: 모르는 표 종류 {} — {}", w, table.tos(), TABLES.join(" · ")));
            }
            if is_in(table, &["seq"]) && !of.iter().any(|k| has_uc(k)) {
                o.err(format!("{}: 순서 표는 of에 순서도 id가 있어야 한다", w));
            }
            let n = match arr(g(r, "cols")).len() {
                0 if is_in(table, &["state", "class"]) => 4,
                0 => 2,
                n => n,
            };
            for (i, l) in arr(g(r, "rows")).iter().enumerate() {
                if !matches!(l, J::Arr(a) if a.len() == n) {
                    o.err(format!("{}: 표 {}번째 줄은 칸이 {}개여야 한다", w, i + 1, n));
                }
            }
        }
        // 설계 지도(map) — 줄기가 끊기지 않았나: 요구 ← 기능 ← 분석 · 설계 · 확인
        let done: HashSet<(String, String)> = rels.iter().filter(|r| is_in(r[2], &["realization"])).map(|r| (key(r[0]), key(r[1]))).collect();
        let done = |a: &J, c: &J| done.contains(&(key(g(a, "id")), key(g(c, "id"))));
        for f in frames.iter().filter(|f| g(f, "map").truthy()) {
            let fk = key(g(f, "id"));
            let w = format!("설계 지도 {}", g(f, "id").tos());
            let its: Vec<&J> = els.iter().filter(|x| key(g(x, "f")) == fk).collect();
            let wide = |x: &J| num(g(x, "span")) > 1.0;
            let col = |x: &J| {
                let n = num(g(x, "col"));
                if n.is_nan() { 0.0 } else { n }
            };
            let row = |x: &J| num(g(x, "row"));
            let name = |x: &J| g(x, "n").tos();
            let id = |x: &J| g(x, "id").tos();
            if !is_in(g(f, "layout"), &["view"]) {
                o.err(format!("{}: map은 layout 'view'에서만 쓴다", w));
            }
            for x in its.iter().filter(|x| nullish(g(x, "row"))) {
                o.err(format!("{}: 상자 {}에 row(몇째 줄)가 없다", w, id(x)));
            }
            let reqs: Vec<&J> = its.iter().copied().filter(|x| is_in(g(x, "t"), &["requirement"])).collect();
            let fns: Vec<&J> = its.iter().copied().filter(|x| !wide(x) && reqs.iter().any(|r| done(x, r))).collect();
            for r in reqs.iter().filter(|r| !fns.iter().any(|x| done(x, r))) {
                o.warn(format!("{}: 요구 「{}」에서 나온 기능이 없다 — 기능에서 이 요구로 realization 선을 잇는다", w, name(r)));
            }
            if reqs.is_empty() {
                o.warn(format!("{}: 요구 상자가 없다 — 지도는 요구에서 시작한다", w));
            }
            for x in &fns {
                for r in reqs.iter().filter(|r| done(x, r) && col(r) != col(x)) {
                    o.warn(format!("{}: 기능 「{}」과 요구 「{}」의 열(col)이 다르다 — 같은 열에 두어야 줄기로 이어진다", w, name(x), name(r)));
                }
                let cells: Vec<&J> = its.iter().copied().filter(|y| !wide(y) && col(y) == col(x) && row(y) > row(x)).collect();
                for y in cells.iter().filter(|y| !done(y, x)) {
                    o.warn(format!("{}: 칸 「{}」이 기능 「{}」에 이어지지 않았다 — {}에서 {}로 realization 선을 잇는다", w, name(y), name(x), id(y), id(x)));
                }
                for (r, n) in entries(g(f, "rows")) {
                    let rn = num(&J::Str(r));
                    if rn > row(x) && !its.iter().any(|y| row(y) == rn && (wide(y) || col(y) == col(x))) {
                        o.warn(format!("{}: 기능 「{}」의 「{}」 칸이 비었다 — 모르면 지어내지 말고 상태 todo인 칸을 둔다", w, name(x), n.tos()));
                    }
                }
            }
            let lone: Vec<&J> = its.iter().copied().filter(|y| !is_in(g(y, "t"), &["requirement"]) && !wide(y) && !fns.iter().any(|x| col(x) == col(y))).collect();
            if !lone.is_empty() {
                let some = join(lone.iter().take(4).map(|y| g(y, "id")));
                o.warn(format!("{}: 요구에 이어진 기능이 없는 열의 칸 {}개 — {}", w, lone.len(), some));
            }
            for x in its.iter().filter(|x| !g(x, "rep").truthy()) {
                o.warn(format!("{}: 칸 「{}」에 보고서(rep)가 없다 — 누르면 글 · 그림 · 표 · 원본이 나와야 한다", w, name(x)));
            }
        }
        if !no_dia.is_empty() {
            o.warn(format!("보고서(rep)의 dia {}개가 diagrams에 없다 — 그릴 때까지 사진이나 표만 나온다. 이름을 잘못 적지 않았는지 본다: {}", no_dia.len(), no_dia.join(" · ")));
        }
        // 발표 차례(pres)
        let mut seen: HashSet<String> = HashSet::new();
        for (i, x) in pres.iter().enumerate() {
            let w = format!("발표 {}번째 걸음", i + 1);
            let show = many(g(x, "show"));
            let (f, open, obj) = (g(x, "f"), g(x, "open"), g(x, "obj"));
            if *f != J::Undef && !has_frame(f) {
                o.err(format!("{}: 없는 창 {}", w, f.tos()));
            }
            for k in show.iter().copied().chain(open.truthy().then_some(open)) {
                if !has_el(k) {
                    o.err(format!("{}: 없는 상자 {}", w, k.tos()));
                }
            }
            for k in &show {
                if !seen.insert(key(k)) {
                    o.warn(format!("{}: 상자 {}는 앞 걸음에서 이미 나왔다", w, k.tos()));
                }
            }
            if *obj != J::Undef && *g(objs, &obj.tos()) == J::Undef {
                o.err(format!("{}: 없는 객체 {}", w, obj.tos()));
            }
            if !f.truthy() && !obj.truthy() && show.is_empty() && !open.truthy() {
                o.warn(format!("{}: show · open · obj · f가 모두 없다 — 무엇을 보여 줄지 적는다", w));
            }
        }
        let map_in: HashSet<String> = pres.iter().flat_map(|x| many(g(x, "show"))).map(|k| key(by_id.get(&key(k)).map_or(&UNDEF, |e| g(e, "f")))).collect();
        let opened: HashSet<String> = pres.iter().map(|p| key(g(p, "open"))).collect();
        let never: Vec<&J> = els
            .iter()
            .filter(|x| map_in.contains(&key(g(x, "f"))) && !seen.contains(&key(g(x, "id"))) && !opened.contains(&key(g(x, "id"))))
            .collect();
        if !never.is_empty() {
            o.warn(format!("발표 차례: 끝까지 안 나오는 상자 {}개 — {}", never.len(), join(never.iter().take(5).map(|x| g(x, "id")))));
        }
        for (i, x) in pres.iter().enumerate() {
            let pic = g(x, "pic");
            if pic.truthy() && diagrams.truthy() && !has_dia(pic) {
                o.warn(format!("발표 {}번째 걸음: pic {}가 diagrams에 없다 — 이 걸음은 건너뛴다", i + 1, pic.tos()));
            }
        }
        let budget = g(b, "panelBudget");
        if *budget != J::Undef && !finite(budget).is_some_and(|n| (300.0..=3000.0).contains(&n)) {
            o.err("panelBudget은 300~3000 사이 숫자(패널에서 먼저 보이는 글자 수)".into());
        }
    }

    // 상자 이름 · 설명의 글 한도
    for x in &els {
        let w = format!("상자 {}", g(x, "id").tos());
        o.long(&w, "이름(n)", g(x, "n"), if is_in(g(x, "t"), &["requirement"]) { 26 } else { 22 });
        o.long(&w, "설명(d)", g(x, "d"), 60);
    }
    // 유저 스토리
    for u in usecases {
        let st = g(u, "story");
        if !st.truthy() {
            continue;
        }
        let w = format!("유즈케이스 {}의 story", g(u, "id").tos());
        let n = arr(g(u, "steps")).len();
        o.long(&w, "want", g(st, "want"), 30);
        o.long(&w, "why", g(st, "why"), 30);
        for k in ["who", "goal"] {
            let v = g(st, k);
            if v.truthy() && !has_el(v) {
                o.err(format!("{}: {}의 {}가 상자에 없다", w, k, v.tos()));
            }
        }
        let scenes = arr(g(st, "scenes"));
        let mut seen: Vec<f64> = vec![];
        for (k, sc) in scenes.iter().enumerate() {
            let steps = g(sc, "steps");
            let ss: Vec<&J> = match steps {
                J::Undef => vec![],
                J::Arr(a) => a.iter().collect(),
                v => vec![v],
            };
            if ss.is_empty() {
                o.err(format!("{}: 장면 {}에 steps(칸 번호)가 없다", w, k + 1));
            }
            for v in ss {
                match finite(v).filter(|i| i.fract() == 0.0 && *i >= 0.0 && *i < n as f64) {
                    None => o.err(format!("{}: 장면 {}의 칸 번호 {}가 0~{} 밖이다", w, k + 1, v.tos(), n as i64 - 1)),
                    Some(i) if seen.contains(&i) => o.err(format!("{}: 칸 {}가 두 장면에 들어 있다", w, v.tos())),
                    Some(i) if seen.last().is_some_and(|l| i < *l) => o.err(format!("{}: 장면 {}의 칸 {}가 앞 장면보다 앞선다 — 장면은 칸 순서대로", w, k + 1, v.tos())),
                    Some(i) => seen.push(i),
                }
            }
            if !g(sc, "title").truthy() {
                o.warn(format!("{}: 장면 {}에 title이 없다 — 칸의 \"하는 일\"을 쓴다", w, k + 1));
            }
            o.long(&w, &format!("장면 {}의 title", k + 1), g(sc, "title"), 24);
            o.long(&w, &format!("장면 {}의 sees", k + 1), g(sc, "sees"), 30);
            if g(sc, "sees").truthy() && !many(g(sc, "basis")).iter().any(|x| x.truthy()) {
                o.warn(format!("{}: 장면 {}에 sees는 있는데 basis(근거)가 없다 — 화면 코드나 사진 위치를 적는다", w, k + 1));
            }
        }
        if !scenes.is_empty() && seen.len() < n {
            o.warn(format!("{}: 칸 {}개가 어느 장면에도 없어 이야기에서 빠진다", w, n - seen.len()));
        }
        let end = scenes.len().max(n) as f64;
        for (k, br) in arr(g(st, "branches")).iter().enumerate() {
            if !finite(g(br, "at")).is_some_and(|i| i.fract() == 0.0 && i >= 0.0 && i < end) {
                o.err(format!("{}: 갈래 {}의 at(장면 번호)이 범위 밖이다", w, k + 1));
            }
            if !g(br, "when").truthy() {
                o.err(format!("{}: 갈래 {}에 when(언제)이 없다", w, k + 1));
            }
        }
    }

    // 객체 지도
    if om.truthy() {
        if !frames.iter().any(|f| is_in(g(f, "layout"), &["objects"])) {
            o.err("objectMap이 있는데 layout 'objects' 창이 없다".into());
        }
        let mut in_pkg: HashSet<String> = HashSet::new();
        for p in arr(g(om, "packages")) {
            for id in arr(g(p, "ids")) {
                if !has_obj(id) {
                    o.err(format!("묶음 {}: 객체 {}가 objects에 없다", g(p, "id").tos(), id.tos()));
                }
                in_pkg.insert(id.tos());
            }
        }
        for (id, x) in entries(objs) {
            if !in_pkg.contains(&id) {
                o.warn(format!("객체 {}: 어느 묶음에도 없어 지도에 안 나온다", id));
            }
            if !g(x, "name").truthy() {
                o.err(format!("객체 {}: name이 없다", id));
            }
            if !g(x, "one").truthy() {
                o.warn(format!("객체 {}: one(한 줄 설명)이 비었다", id));
            }
        }
        for (k, v) in entries(g(om, "laneMap")) {
            if !g(lanes, &k).truthy() {
                o.err(format!("laneMap: 없는 세로 줄 {}", k));
            }
            if !has_obj(v) {
                o.err(format!("laneMap {}: 없는 객체 {}", k, v.tos()));
            }
        }
        for e in arr(g(om, "extra")) {
            let (a, c) = (at(e, 0), at(e, 1));
            for x in [a, c] {
                if !has_obj(x) {
                    o.err(format!("extra {} → {}: 없는 객체 {}", a.tos(), c.tos(), x.tos()));
                }
            }
        }
        for id in arr(g(om, "journey")) {
            if !has_uc(id) {
                o.err(format!("journey: 없는 유즈케이스 {}", id.tos()));
            }
        }
        for (id, _) in entries(g(om, "usecaseNotes")) {
            if !has_uc(&J::Str(id.clone())) {
                o.err(format!("usecaseNotes: 없는 유즈케이스 {}", id));
            }
        }
        // 객체 안
        let repo = g(om, "repo");
        if !nullish(repo) && !repo.tos().starts_with("https://") {
            o.err("objectMap.repo는 https://로 시작하는 저장소 주소다".into());
        }
        for (id, x) in entries(objs) {
            let w = format!("객체 {}", id);
            let ports = o.dup(arr(g(x, "ports")).iter().map(|p| g(p, "id")), &format!("{} 포트", w));
            let table = g(x, "table");
            if !nullish(table) && !is_in(table, &["actor"]) {
                o.err(format!("{}: table은 actor 가운데 하나", w));
            }
            for p in arr(g(x, "ports")) {
                if !g(p, "id").truthy() || !g(p, "n").truthy() {
                    o.err(format!("{}: ports에는 id와 이름(n)이 있어야 한다", w));
                }
                let to = g(p, "to");
                if to.truthy() && !has_obj(to) && !data_ids.contains(&key(to)) && !has_el(to) {
                    o.err(format!("{} 포트 {}: to의 {}가 객체 · 데이터 · 상자에 없다", w, g(p, "id").tos(), to.tos()));
                }
            }
            inside(&mut o, &w, x, &ports, 1);
        }
    }
    // 데이터 지도
    if dmap.truthy() {
        if !frames.iter().any(|f| is_in(g(f, "layout"), &["datamap"])) {
            o.err("dataMap이 있는데 layout 'datamap' 창이 없다".into());
        }
        let sid = o.dup(arr(g(dmap, "stores")).iter().map(|s| g(s, "id")), "놓이는 곳");
        let did = o.dup(arr(g(dmap, "data")).iter().map(|x| g(x, "id")), "데이터");
        for x in arr(g(dmap, "data")) {
            let id = g(x, "id").tos();
            if !sid.contains(&key(g(x, "st"))) {
                o.err(format!("데이터 {}: 없는 놓이는 곳 {}", id, g(x, "st").tos()));
            }
            for k in ["w", "r", "v"] {
                for p in arr(g(x, k)) {
                    let who = at(p, 0);
                    if who.truthy() && !has_obj(who) {
                        o.err(format!("데이터 {}.{}: 객체 지도에 없는 {} (사람이면 null)", id, k, who.tos()));
                    }
                }
            }
            if arr(g(x, "w")).is_empty() {
                o.warn(format!("데이터 {}: 쓰는 곳(w)이 없다", id));
            }
            if arr(g(x, "r")).is_empty() {
                o.warn(format!("데이터 {}: 읽는 곳(r)이 없다", id));
            }
        }
        for (i, s) in arr(g(dmap, "flow")).iter().enumerate() {
            let who = g(s, "o");
            if who.truthy() && !has_obj(who) {
                o.err(format!("한 줄 흐름 {}: 없는 객체 {}", i + 1, who.tos()));
            }
            for id in arr(g(s, "dm")) {
                if !did.contains(&key(id)) {
                    o.err(format!("한 줄 흐름 {}: 없는 데이터 {}", i + 1, id.tos()));
                }
            }
        }
    }

    // 판단 · 차트
    let insights = arr(g(b, "insights"));
    let ins_id = o.dup(insights.iter().map(|x| g(x, "id")), "판단");
    let known = |k: &J| has_el(k) || has_obj(k) || data_ids.contains(&key(k)) || is_in(k, &STATES);
    for x in insights {
        let w = format!("판단 {}", g(x, "id").tos());
        if !g(x, "id").truthy() {
            o.err("판단: id가 없다".into());
        }
        let kind = g(x, "type");
        if !matches!(kind, J::Str(s) if !matches!(g(&model.insights, s), J::Undef)) {
            o.err(format!("{}: 모르는 type {} ({})", w, kind.tos(), names(&model.insights)));
            continue;
        }
        if !g(x, "t").truthy() {
            o.warn(format!("{}: 제목(t)이 없다", w));
        }
        o.long(&w, "제목(t)", g(x, "t"), 24);
        o.long(&w, "설명(d)", g(x, "d"), 50);
        for (k, r) in arr(g(x, "rubric")).iter().enumerate() {
            o.long(&w, &format!("rubric {}", k + 1), r, 45);
        }
        for (k, n) in arr(g(x, "notes")).iter().enumerate() {
            o.long(&w, &format!("notes {}", k + 1), at(n, 2), 45);
        }
        for (k, bs) in many(g(x, "basis")).into_iter().enumerate() {
            o.long(&w, &format!("basis {}", k + 1), bs, 55);
        }
        let f = g(x, "f");
        if f.truthy() && !has_frame(f) {
            o.err(format!("{}: 없는 창 {}", w, f.tos()));
        }
        for k in many(g(x, "of")) {
            if !known(k) {
                o.err(format!("{}: of의 {}를 찾을 수 없다 (상자 · 객체 · 데이터 id)", w, k.tos()));
            }
        }
        if !many(g(x, "basis")).iter().any(|v| v.truthy()) {
            o.warn(format!("{}: basis(근거)가 없다 — 값마다 코드 위치나 까닭을 적는다", w));
        }
        // count — 저절로 세는 값. 바르게 적었으면 센 값이 모양을 어길 수 없어 "비었는지"만 본다
        let mut counted = false;
        if g(x, "count").truthy() {
            let c = g(x, "count");
            let bad = if is_in(kind, &["heatmap"]) {
                arr(c).len() != arr(g(x, "cols")).len() || arr(c).iter().any(|v| !is_in(v, &["links", "steps"]))
            } else {
                !is_in(c, &[if is_in(kind, &["bar"]) { "state" } else { "calls" }])
            };
            if bad {
                o.err(format!("{}: count는 열지도면 cols 수만큼 'links' · 'steps', 막대면 'state', 흐름도면 'calls'", w));
            }
            if ["values", "items", "links"].iter().any(|k| g(x, k).truthy()) {
                o.warn(format!("{}: count가 세므로 values · items · links는 지운다", w));
            }
            counted = !bad;
        }
        if is_in(kind, &["heatmap"]) {
            let (rows, cols, vals) = (arr(g(x, "rows")), arr(g(x, "cols")), arr(g(x, "values")));
            let scale = g(x, "scale");
            let bound = |k: &str, d: f64| if *g(scale, k) == J::Undef { J::Num(d) } else { g(scale, k).clone() };
            let (min, max) = (bound("min", 1.0), bound("max", 3.0));
            if rows.is_empty() || cols.is_empty() {
                o.err(format!("{}: rows · cols가 비었다", w));
            }
            if !counted {
                if vals.len() != rows.len() {
                    o.err(format!("{}: values의 줄 수 {}가 rows {}와 다르다", w, vals.len(), rows.len()));
                }
                if !(num(&max) > num(&min)) {
                    o.err(format!("{}: scale의 max가 min보다 커야 한다", w));
                }
                for (i, r) in vals.iter().enumerate() {
                    if !matches!(r, J::Arr(a) if a.len() == cols.len()) {
                        o.err(format!("{}: values {}째 줄의 칸 수가 cols {}와 다르다", w, i + 1, cols.len()));
                        continue;
                    }
                    for (j, v) in arr(r).iter().enumerate() {
                        if *v == J::Null {
                            continue;
                        }
                        match finite(v) {
                            None => {
                                let shown = stringify(v, 0).unwrap_or_else(|| "undefined".into());
                                o.err(format!("{}: values[{}][{}]가 숫자가 아니다 ({}) — 모르면 null", w, i, j, shown));
                            }
                            Some(n) if n < num(&min) || n > num(&max) => o.err(format!("{}: values[{}][{}]={}이 scale {}~{} 밖이다", w, i, j, v.tos(), min.tos(), max.tos())),
                            _ => {}
                        }
                    }
                }
            }
            if !g(x, "rubric").truthy() || arr(g(x, "rubric")).is_empty() {
                o.warn(format!("{}: rubric(값의 기준)이 없다 — 1이 무엇이고 3이 무엇인지 적는다", w));
            }
            let (rs, cs) = (ids(rows), ids(cols));
            for (i, n) in arr(g(x, "notes")).iter().enumerate() {
                let (r, c) = (at(n, 0), at(n, 1));
                if !rs.contains(&key(r)) || !cs.contains(&key(c)) {
                    o.err(format!("{}: notes {}의 [{}, {}]가 rows · cols에 없다", w, i + 1, r.tos(), c.tos()));
                }
            }
        } else if is_in(kind, &["bar"]) {
            let items = arr(g(x, "items"));
            let empty = if counted { !els.iter().any(|e| is_in(g(e, "s"), &STATES)) } else { items.is_empty() };
            if empty {
                o.err(format!("{}: items가 비었다", w));
            }
            if !counted {
                for (i, it) in items.iter().enumerate() {
                    if !matches!(it, J::Arr(a) if a.len() >= 2) || !finite(at(it, 1)).is_some_and(|n| n >= 0.0) {
                        o.err(format!("{}: items {}은 [이름, 0 이상의 숫자]여야 한다", w, i + 1));
                    }
                }
            }
        } else if is_in(kind, &["sankey"]) {
            let links = arr(g(x, "links"));
            if counted {
                if !has_calls(&els, om, lanes, usecases) {
                    o.err(format!("{}: links가 비었다", w));
                }
                continue;
            }
            if links.is_empty() {
                o.err(format!("{}: links가 비었다", w));
            }
            let mut next: Vec<(String, Vec<String>)> = vec![];
            for (i, l) in links.iter().enumerate() {
                let (a, c, v) = (at(l, 0), at(l, 1), at(l, 2));
                if !a.truthy() || !c.truthy() || !finite(v).is_some_and(|n| n > 0.0) {
                    o.err(format!("{}: links {}은 [보내는 쪽, 받는 쪽, 0보다 큰 숫자]여야 한다", w, i + 1));
                } else if key(a) == key(c) {
                    o.err(format!("{}: links {}이 자기 자신으로 돌아온다 ({})", w, i + 1, a.tos()));
                } else {
                    let (a, c) = (a.tos(), c.tos());
                    match next.iter_mut().find(|(k, _)| *k == a) {
                        Some((_, v)) => v.push(c),
                        None => next.push((a, vec![c])),
                    }
                }
            }
            if cyclic(&next) {
                o.err(format!("{}: links에 돌고 도는 길이 있다 — 흐름도는 한 방향이어야 한다", w));
            }
        }
    }
    for f in frames.iter().filter(|f| is_in(g(f, "layout"), &["insight"])) {
        let list = arr(g(f, "insights"));
        if list.is_empty() && insights.is_empty() {
            o.err(format!("창 {}: layout 'insight'인데 그릴 insights가 하나도 없다", g(f, "id").tos()));
        }
        for id in list {
            if !ins_id.contains(&key(id)) {
                o.err(format!("창 {}: insights의 {}가 B.insights에 없다", g(f, "id").tos(), id.tos()));
            }
        }
    }
    for (i, x) in arr(g(b, "screens")).iter().enumerate() {
        for id in arr(g(x, "els")) {
            if !has_el(id) {
                o.err(format!("화면 {}: 없는 상자 {}", i + 1, id.tos()));
            }
        }
        let uc = g(x, "uc");
        if uc.truthy() && !has_uc(uc) {
            o.err(format!("화면 {}: 없는 유즈케이스 {}", i + 1, uc.tos()));
        }
    }
    let cards = arr(g(b, "cards"));
    let cid = o.dup(cards.iter().map(|x| g(x, "id")), "카드");
    for x in cards {
        let id = g(x, "id").tos();
        match frames.iter().find(|f| key(g(f, "id")) == key(g(x, "f"))) {
            None => o.err(format!("카드 {}: 없는 창 {}", id, g(x, "f").tos())),
            Some(f) if !is_in(g(f, "layout"), &["cards"]) => o.err(format!("카드 {}: 창 {}의 layout이 'cards'가 아니다", id, g(x, "f").tos())),
            _ => {}
        }
        if !g(x, "n").truthy() {
            o.warn(format!("카드 {}: 이름(n)이 없다", id));
        }
        if g(x, "s").truthy() && !state_ok(g(x, "s")) {
            o.err(format!("카드 {}: 모르는 상태 {}", id, g(x, "s").tos()));
        }
        for e in arr(g(x, "els")) {
            if !has_el(e) {
                o.err(format!("카드 {}: 없는 상자 {}", id, e.tos()));
            }
        }
        for to in arr(g(x, "to")) {
            if !cid.contains(&key(to)) {
                o.err(format!("카드 {}: to의 {}가 카드에 없다", id, to.tos()));
            }
        }
        let img = g(x, "img");
        if img.truthy() {
            let s = img.tos().to_lowercase();
            let path = ["data:", "http:", "https:", ".", "/"].iter().any(|p| s.starts_with(p)) || picture_ext(&s);
            if !path && !g(g(b, "images"), &img.tos()).truthy() {
                o.err(format!("카드 {}: images에 없는 그림 {}", id, img.tos()));
            }
        }
        for (i, c) in arr(g(x, "sections")).iter().enumerate() {
            if !["p", "say", "list", "code"].iter().any(|k| matches!(c, J::Obj(m) if m.get(k).is_some())) {
                o.err(format!("카드 {} {}칸: p · say · list · code 중 하나가 있어야 한다", id, i + 1));
            }
        }
    }
    for f in frames.iter().filter(|f| g(f, "notes").truthy() && !g(g(f, "notes"), "collection").truthy()) {
        o.err(format!("창 {}: notes에는 collection이 있어야 한다", g(f, "id").tos()));
    }
    for id in arr(g(b, "matrixRows")) {
        if !has_el(id) {
            o.err(format!("matrixRows: 없는 상자 {}", id.tos()));
        }
    }
    for col in arr(g(b, "arrange")) {
        for row in arr(col) {
            let list: Vec<&J> = match row {
                J::Arr(a) => a.iter().collect(),
                v => vec![v],
            };
            for id in list {
                if !has_frame(id) {
                    o.err(format!("arrange: 없는 창 {}", id.tos()));
                }
            }
        }
    }
    let lang = g(b, "lang");
    if *lang != J::Undef && !is_in(lang, &["ko", "en"]) {
        o.err(format!("lang: 모르는 말 {} — ko · en 가운데 하나(없으면 ko)", lang.tos()));
    }
    // 상태 이름 — 화면 여러 자리에 나오는 짧은 글이다
    let states = g(b, "states");
    if *states != J::Undef {
        if !matches!(states, J::Obj(_)) {
            o.err("states: {done: '있음', todo: '없음'} 꼴이어야 한다".into());
        } else {
            for (k, v) in entries(states) {
                if !["done", "part", "todo", "cand", "gone"].contains(&k.as_str()) {
                    o.err(format!("states: 모르는 상태 {} (done · part · todo · cand · gone)", k));
                } else if !matches!(v, J::Str(_)) {
                    o.err(format!("states.{}: 상태 이름은 글이어야 한다", k));
                } else if v.tos().contains(['<', '>']) {
                    o.err(format!("states.{}: 상태 이름에 < >를 쓰지 않는다", k));
                }
            }
        }
    }
    let texts = g(b, "texts");
    if *texts != J::Undef {
        if !matches!(texts, J::Obj(_)) {
            o.err("texts: {en: 'board-text.en.js'} 꼴이어야 한다".into());
        } else {
            let own = if lang.truthy() { lang.tos() } else { "ko".into() };
            let dir = data_file.parent().unwrap_or(Path::new("."));
            for (k, t) in entries(texts) {
                if k != "ko" && k != "en" {
                    o.err(format!("texts: 모르는 말 {} — ko · en 가운데 하나", k));
                } else if k == own {
                    o.err(format!("texts.{}: 보드의 말과 같다 — 글 표는 다른 말로 옮긴 것이다", k));
                } else {
                    let files = match t {
                        J::Arr(a) => a.iter().collect(),
                        v => vec![v],
                    };
                    for x in files {
                        let x = x.tos();
                        if ["http:", "https:", "data:"].iter().any(|p| x.starts_with(p)) {
                            continue;
                        }
                        // Node의 path.resolve처럼 빈 글은 보드 폴더
                        let p = if x.is_empty() { dir.to_path_buf() } else { dir.join(&x) };
                        if !p.exists() && !Path::new(".").join(&p).exists() {
                            o.warn(format!("texts.{}: 글 표 파일이 없다 — {} (없으면 언어 단추가 안 나오고 보드의 말로 열린다)", k, x));
                        }
                    }
                }
            }
        }
    }
    let start = g(b, "start");
    if start.truthy() && !has_frame(start) {
        o.err(format!("start: 없는 창 {}", start.tos()));
    }

    // 다이어그램 — 그리개의 점검을 그대로 쓴다
    let mut dia_n = 0;
    if matches!(diagrams, J::Obj(_) | J::Arr(_)) {
        let list: Vec<J> = match diagrams {
            J::Arr(a) => a.iter().map(|d| J::Arr(vec![g(d, "id").clone(), d.clone()])).collect(),
            _ => entries(diagrams).into_iter().map(|(k, d)| J::Arr(vec![J::Str(k), d.clone()])).collect(),
        };
        dia_n = list.len();
        if dia_n > 0 {
            diagram_check(&mut o, b, list)?;
        }
    }

    // 요구 번호(reqs)
    reqs::run(bd, &dias, &mut o.errs, &mut o.warns);

    let mut info = vec![];
    if !pres.is_empty() {
        let n = pres.iter().map(|x| if g(x, "say").truthy() { g(x, "say").tos() } else { String::new() }).flat_map(|s| s.chars().collect::<Vec<_>>()).filter(|&c| !js_space(c)).count();
        info.push(format!("발표 {}걸음 · 할 말 {}자 — 약 {}분 {}초 (공백 뺀 4자에 1초)", pres.len(), n, n / 240, (n + 2) / 4 % 60));
    }
    info.push(filled_line(&els, objs));
    let dia = if dia_n > 0 { format!(" · 다이어그램 {}", dia_n) } else { String::new() };
    info.push(format!(
        "창 {} · 상자 {} · 관계 {} · 유즈케이스 {} · 객체 {} · 데이터 {} · 판단 {} · 카드 {}{} — 잘못 {} · 경고 {}",
        frames.len(),
        els.len(),
        rels.len(),
        usecases.len(),
        entries(objs).len(),
        arr(g(dmap, "data")).len(),
        insights.len(),
        cards.len(),
        dia,
        o.errs.len(),
        o.warns.len()
    ));
    Ok(Report { errs: o.errs, warns: o.warns, info })
}

/// 객체 안 — id가 있는 부품 · 부품 사이 선
fn inside(o: &mut Out, w: &str, x: &J, ports: &HashSet<String>, depth: usize) {
    let ps = arr(g(x, "parts"));
    let with: Vec<&J> = ps.iter().filter(|p| g(p, "id").truthy()).collect();
    if with.is_empty() {
        if !arr(g(x, "links")).is_empty() {
            o.err(format!("{}: links가 있는데 id가 있는 부품(parts)이 없다", w));
        }
        return;
    }
    if depth > 2 {
        o.err(format!("{}: 부품 속은 한 번까지만 더 들어간다(객체 → 부품 → 부품 속) — 더 깊은 것은 d에 적는다", w));
        return;
    }
    for p in ps.iter().filter(|p| !g(p, "id").truthy()) {
        let n = if p.truthy() { g(p, "n").tos() } else { p.tos() };
        o.err(format!("{}: 부품 \"{}\"에 id가 없다 — id를 쓰면 모든 부품에 쓴다", w, n));
    }
    let set = o.dup(with.iter().map(|p| g(p, "id")), &format!("{} 부품", w));
    if with.len() > 8 {
        o.warn(format!("{}: 부품이 {}개 — 여덟 안쪽으로 묶는다", w, with.len()));
    }
    for p in &with {
        let pw = format!("{} 부품 {}", w, g(p, "id").tos());
        let n = g(p, "n");
        if !n.truthy() {
            o.err(format!("{}: 이름(n)이 없다", pw));
        }
        if !g(p, "d").truthy() {
            o.warn(format!("{}: 하는 일(d)이 비었다", pw));
        }
        o.long(&pw, "이름(n)", n, 16);
        o.long(&pw, "하는 일(d)", g(p, "d"), 40);
        if n.truthy() && codey(&n.tos()) {
            o.warn(format!("{}: 이름에 코드처럼 보이는 말이 있다 — \"{}\" (함수 이름은 fn에)", pw, n.tos()));
        }
        if g(p, "fn").truthy() && !g(p, "file").truthy() {
            o.warn(format!("{}: fn만 있고 file(파일)이 없다", pw));
        }
        inside(o, &format!("{}/{}", w, g(p, "id").tos()), p, ports, depth + 1);
    }
    for (i, l) in arr(g(x, "links")).iter().enumerate() {
        if !matches!(l, J::Arr(a) if a.len() >= 2) {
            o.err(format!("{} 선 {}: [보내는 부품, 받는 부품, 오가는 것] 모양이어야 한다", w, i + 1));
            continue;
        }
        for k in [at(l, 0), at(l, 1)] {
            let s = k.tos();
            let port = s.strip_prefix('@');
            let missing = match port {
                Some(p) => !ports.contains(&key(&J::Str(p.into()))),
                None => !set.contains(&key(k)),
            };
            if missing {
                o.err(format!("{} 선 {} → {}: {}가 {}에 없다", w, at(l, 0).tos(), at(l, 1).tos(), s, if port.is_some() { "ports" } else { "부품" }));
            }
        }
    }
}

/// 엔진 countIns의 흐름도 — 객체 지도에서 위 → 아래로 가는 요청이 하나라도 있나
fn has_calls(els: &[J], om: &J, lanes: &J, usecases: &[J]) -> bool {
    let objs = g(om, "objects");
    let is_obj = |k: &str| g(objs, k).truthy();
    let see: HashMap<String, String> = els.iter().map(|e| (g(e, "id").tos(), g(e, "see").tos())).collect();
    let who = |k: &J| {
        let k = k.tos();
        let lane_map = g(g(om, "laneMap"), &k);
        let e = if lane_map.truthy() {
            lane_map.tos()
        } else if g(lanes, &k).truthy() {
            at(g(lanes, &k), 1).tos()
        } else {
            k
        };
        match see.get(&e) {
            Some(s) if !is_obj(&e) && is_obj(s) => s.clone(),
            _ => e,
        }
    };
    let mut packages: Vec<&J> = arr(g(om, "packages")).iter().collect();
    let row = |p: &J| if g(p, "row").truthy() { num(g(p, "row")) } else { 0.0 };
    packages.sort_by(|a, c| row(a).partial_cmp(&row(c)).unwrap_or(std::cmp::Ordering::Equal));
    let mut place: HashMap<String, usize> = HashMap::new();
    for (i, id) in packages.iter().flat_map(|p| arr(g(p, "ids"))).enumerate() {
        place.insert(id.tos(), i);
    }
    usecases.iter().filter(|u| !g(u, "prop").truthy()).flat_map(|u| arr(g(u, "steps"))).any(|s| {
        let (a, c, back) = match s {
            J::Arr(_) => (at(s, 0), at(s, 1), g(at(s, 4), "r").truthy()),
            _ => (g(s, "a"), g(s, "b"), g(s, "r").truthy()),
        };
        !back && matches!((place.get(&who(a)), place.get(&who(c))), (Some(x), Some(y)) if x < y)
    })
}

/// 돌고 도는 길 — 깊이 우선
fn cyclic(next: &[(String, Vec<String>)]) -> bool {
    let map: HashMap<&str, &Vec<String>> = next.iter().map(|(k, v)| (k.as_str(), v)).collect();
    fn visit<'a>(n: &'a str, map: &HashMap<&'a str, &'a Vec<String>>, seen: &mut HashMap<&'a str, bool>) -> bool {
        if let Some(open) = seen.get(n) {
            return *open;
        }
        seen.insert(n, true);
        let found = map.get(n).is_some_and(|v| v.iter().any(|m| visit(m, map, seen)));
        seen.insert(n, false);
        found
    }
    let mut seen = HashMap::new();
    next.iter().any(|(k, _)| visit(k, &map, &mut seen))
}

/// 상자를 누르면 나오는 칸이 비었나 — 세기만 하고 막지 않는다
fn filled_line(els: &[J], objs: &J) -> String {
    let by: HashMap<String, &J> = els.iter().map(|x| (g(x, "id").tos(), x)).collect();
    let text = |x: &J| g(x, "d").truthy() || many(g(g(x, "rep"), "p")).iter().any(|p| !p.tos().is_empty());
    let show = |x: &J| g(x, "rep").truthy() && ["img", "dia", "of", "table", "rows"].iter().any(|k| !many(g(g(x, "rep"), k)).is_empty());
    let mut things: Vec<(String, Vec<&J>)> = vec![];
    let mut place: HashMap<String, usize> = HashMap::new();
    for x in els {
        let see = g(x, "see").tos();
        let to = if !g(x, "rep").truthy() && (by.get(&see).is_some_and(|e| e.truthy()) || g(objs, &see).truthy()) { see } else { g(x, "id").tos() };
        match place.get(&to) {
            Some(&i) => things[i].1.push(x),
            None => {
                place.insert(to.clone(), things.len());
                things.push((to, vec![x]));
            }
        }
    }
    let (mut no_text, mut no_show) = (0, 0);
    for (k, xs) in &things {
        let o = g(objs, k);
        let own = by.get(k);
        if !own.is_some_and(|x| text(x)) && !g(o, "one").truthy() && !xs.iter().any(|x| text(x)) {
            no_text += 1;
        }
        if !own.is_some_and(|x| show(x)) && !(o.truthy() && (!arr(g(o, "parts")).is_empty() || g(o, "table").truthy())) {
            no_show += 1;
        }
    }
    let tail = if no_text + no_show > 0 { " (경고: 상자의 rep에 글 · 표 · 원본을 적는다)" } else { "" };
    format!("상자를 누르면 나오는 설명 — 서로 다른 것 {}개 · 설명이 빈 것 {}개 · 표나 그림이 없는 것 {}개{}", things.len(), no_text, no_show, tail)
}

/// 그리개(diagram.js)의 점검을 node로 돌린다. node가 없으면 못 했다고 경고한다
fn diagram_check(o: &mut Out, board: &J, list: Vec<J>) -> Result<(), String> {
    let n = list.len();
    let mut input = Obj::new();
    input.set("src", J::Str(DIAGRAM_SRC.into()));
    input.set("board", board.clone());
    input.set("list", J::Arr(list));
    let input = stringify(&J::Obj(input), 0).unwrap_or_default();
    let child = Command::new("node").args(["-e", DIAGRAM_RUN]).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn();
    let mut child = match child {
        Ok(c) => c,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            o.warn(format!("diagrams가 {}개 있는데 node가 없어 다이어그램은 점검하지 못했다", n));
            return Ok(());
        }
        Err(e) => return Err(format!("다이어그램 점검(node)을 시작하지 못했다: {}", e)),
    };
    // node가 다 읽기 전에 죽으면 쓰기가 실패한다 — 까닭은 아래에서 node의 글로 알린다
    let _ = child.stdin.take().map(|mut s| s.write_all(input.as_bytes()));
    let out = child.wait_with_output().map_err(|e| format!("다이어그램 점검(node): {}", e))?;
    let parsed = json_parse(&String::from_utf8_lossy(&out.stdout));
    let Some(results) = parsed.ok().filter(|_| out.status.success()) else {
        return Err(format!("다이어그램 점검(node)이 실패했다: {}", String::from_utf8_lossy(&out.stderr).trim()));
    };
    for r in arr(&results) {
        for e in arr(at(r, 0)) {
            o.err(e.tos());
        }
        for w in arr(at(r, 1)) {
            o.warn(w.tos());
        }
    }
    Ok(())
}

