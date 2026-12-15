//! `ab steps` — 엔진 v2의 단계 순서 표. 창 · 순서도 · 그림이 일곱 단계 가운데 어디로 가는지, 그리고 그렇게 고른 까닭.
//! `engine/v2/steps.js`의 `plan` · `table`과 같은 규칙 · 같은 글 · 같은 차례다. 고치면 둘 다 고친다.
//! 시험: `rust/tests/steps.sh`가 `node tools/steps.mjs`의 표와 바이트까지 견준다.
use crate::board::Board;
use crate::js::{js_space, num_str};
use crate::value::V;

/// 일곱 단계: id · 이름(한국어, 영어)
const STEPS: [(&str, &str, &str); 7] = [
    ("why", "왜", "Why"),
    ("who", "누가 무엇을", "Who · what"),
    ("order", "차례", "Order"),
    ("build", "짜임", "Structure"),
    ("data", "데이터", "Data"),
    ("place", "놓이는 곳", "Placement"),
    ("judge", "판단", "Decisions"),
];

/// 상자 종류 → 단계 (그 상자가 사는 ArchiMate 층)
fn type_step(t: &str) -> Option<usize> {
    Some(match t {
        "stakeholder" | "driver" | "assessment" | "goal" | "outcome" | "principle" | "constraint" | "requirement" | "capability" | "resource" | "course" => 0,
        "bactor" | "brole" | "bservice" | "product" => 1,
        "bprocess" | "bevent" => 2,
        "acomp" | "aiface" | "aservice" => 3,
        "dobject" | "bobject" => 4,
        "node" | "syssw" | "tservice" | "artifact" => 5,
        "plateau" | "wp" => 6,
        _ => return None,
    })
}

/// 그림 종류 → 단계 · 이름(한국어, 영어)
fn dia_type(t: &str) -> Option<(usize, &'static str, &'static str)> {
    Some(match t {
        "requirement" => (0, "요구 다이어그램", "Requirement diagram"),
        "usecase" => (1, "유스케이스 다이어그램", "Use case diagram"),
        "activity" => (2, "액티비티 다이어그램", "Activity diagram"),
        "sequence" => (2, "시퀀스 다이어그램", "Sequence diagram"),
        "communication" => (2, "커뮤니케이션 다이어그램", "Communication diagram"),
        "state" => (2, "상태 다이어그램", "State diagram"),
        "overview" => (2, "인터랙션 개요", "Interaction overview"),
        "timing" => (2, "타이밍 다이어그램", "Timing diagram"),
        "class" => (3, "클래스 다이어그램", "Class diagram"),
        "object" => (3, "객체 다이어그램", "Object diagram"),
        "package" => (3, "패키지 다이어그램", "Package diagram"),
        "component" => (3, "컴포넌트 다이어그램", "Component diagram"),
        "composite" => (3, "안쪽 구조", "Composite structure"),
        "context" => (3, "이어진 것", "Context"),
        "er" => (4, "ER 다이어그램", "ER diagram"),
        "dfd" => (4, "자료 흐름도", "Data flow diagram"),
        "deployment" => (5, "배치 다이어그램", "Deployment diagram"),
        _ => return None,
    })
}

/// 창의 꼴 이름(한국어, 영어). 모르는 꼴은 층별 뷰
fn kind_name(k: &str) -> (&'static str, &'static str) {
    match k {
        "view" => ("한 장 그림", "One-page picture"),
        "pic" => ("앞면 그림", "Front picture"),
        "map" => ("설계 지도", "Design map"),
        "chain" => ("차례 사슬", "Sequence chain"),
        "ring" => ("메인 흐름 고리", "Main loop"),
        "time" => ("간트", "Gantt"),
        "objects" => ("객체 지도", "Object map"),
        "datamap" => ("데이터 지도", "Data map"),
        "matrix" => ("앱 × 유즈케이스 표", "App × use case table"),
        "screens" => ("화면 사진", "Screens"),
        "cards" => ("카드 창", "Cards"),
        "insight" => ("판단 차트", "Decision charts"),
        _ => ("층별 뷰", "Layered view"),
    }
}

/// 레이아웃만으로 단계가 정해지는 창
fn fixed(layout: &str) -> Option<usize> {
    Some(match layout {
        "ring" => 2,
        "time" | "insight" => 6,
        "objects" | "matrix" => 3,
        "datamap" => 4,
        "screens" => 1,
        _ => return None,
    })
}

/// 칸 읽기 — 같은 열쇠가 두 번 있으면 JS처럼 뒤의 것
fn g<'a>(v: &'a V, k: &str) -> &'a V {
    v.entries().iter().rev().find(|(key, _)| key == k).map(|(_, x)| x).unwrap_or(&crate::value::NULL)
}
/// JS의 참 · 거짓
fn truthy(v: &V) -> bool {
    match v {
        V::Null => false,
        V::Bool(b) => *b,
        V::Num(n) => *n != 0.0 && !n.is_nan(),
        V::Str(s) => !s.is_empty(),
        _ => true,
    }
}
/// JS의 `===` (글과 수만 — id · 칸 이름을 견줄 때 쓴다)
fn same(a: &V, b: &V) -> bool {
    match (a, b) {
        (V::Str(x), V::Str(y)) => x == y,
        (V::Num(x), V::Num(y)) => x == y,
        _ => false,
    }
}
fn txt(v: &V) -> String {
    match v {
        V::Str(s) => s.clone(),
        V::Num(n) => num_str(*n),
        V::Bool(b) => b.to_string(),
        _ => String::new(),
    }
}
/// `a || b || c` — 처음 참인 것의 글
fn first(vs: &[&V]) -> String {
    vs.iter().find(|v| truthy(v)).map(|v| txt(v)).unwrap_or_default()
}
fn step_id(v: &V) -> Option<usize> {
    STEPS.iter().position(|s| s.0 == v.s() && matches!(v, V::Str(_)))
}
/// 글 하나 또는 목록을 목록으로 (`[].concat(x || [])`)
fn list(v: &V) -> Vec<&V> {
    match v {
        V::Arr(a) => a.iter().collect(),
        x if truthy(x) => vec![x],
        _ => vec![],
    }
}

/// 고른 까닭
#[derive(Debug, Clone, PartialEq)]
pub enum Why {
    Step,
    Start,
    First,
    Layout(String),
    Type(String),
    Boxes(usize, usize, usize), // 단계 · 그 층 상자 수 · 표를 던진 상자 수
    Mixed(usize, usize, usize),
    Dias(usize, usize, usize),
    Cards,
    Flow,
    Nothing,
}

pub struct Model {
    pub key: String,
    pub label: String,
    pub sub: String,
    pub why: Option<Why>,
}

/// 표 가운데 가장 많은 단계 (같으면 앞 단계) · 그 수 · 모두
fn top(votes: &[usize; 7]) -> Option<(usize, usize, usize)> {
    let n: usize = votes.iter().sum();
    let mut best = 0;
    for i in 1..7 {
        if votes[i] > votes[best] {
            best = i;
        }
    }
    if votes[best] == 0 {
        None
    } else {
        Some((best, votes[best], n))
    }
}

struct Ctx<'a> {
    b: &'a V,
    els: Vec<&'a V>,
    dias: &'a [(String, V)],
}

impl<'a> Ctx<'a> {
    fn frames(&self) -> Vec<&'a V> {
        self.b.get("frames").arr().iter().filter(|f| truthy(g(f, "id"))).collect()
    }
    fn usecases(&self) -> Vec<&'a V> {
        self.b.get("usecases").arr().iter().filter(|u| truthy(g(u, "id"))).collect()
    }
    fn top_layer(&self, f: &V) -> Option<(usize, usize, usize)> {
        let mut votes = [0usize; 7];
        for e in self.els.iter().filter(|e| same(g(e, "f"), g(f, "id"))) {
            if let Some(s) = type_step(g(e, "t").s()) {
                votes[s] += 1;
            }
        }
        top(&votes)
    }
    fn step_of_dia(&self, d: &V) -> Option<usize> {
        step_id(g(d, "step")).or_else(|| dia_type(g(d, "type").s()).map(|x| x.0))
    }
    /// 한 장 그림 — `start`가 가리키는 앞면 그림, 없으면 층이 섞인 첫 앞면 그림. `step`을 단 창은 아니다
    fn one_page(&self) -> (String, Why) {
        let views: Vec<&V> = self.frames().into_iter().filter(|f| g(f, "layout").s() == "view" && !truthy(g(f, "map")) && step_id(g(f, "step")).is_none()).collect();
        if let Some(f) = views.iter().find(|f| same(g(f, "id"), g(self.b, "start"))) {
            return (txt(g(f, "id")), Why::Start);
        }
        match views.iter().find(|f| matches!(self.top_layer(f), Some((_, c, n)) if c * 2 < n)) {
            Some(f) => (txt(g(f, "id")), Why::First),
            None => (String::new(), Why::Nothing),
        }
    }
    /// 창 하나가 갈 단계 · 꼴 · 까닭
    fn place_frame(&self, f: &V, one: &(String, Why)) -> (usize, String, Why) {
        let layout = if truthy(g(f, "layout")) { txt(g(f, "layout")) } else { "rows".to_string() };
        let t = self.top_layer(f);
        let is_view = layout == "view" && !truthy(g(f, "map"));
        let is_one = is_view && !one.0.is_empty() && one.0 == txt(g(f, "id"));
        let mut kind = layout.clone();
        let (mut step, mut why);
        if layout == "view" && truthy(g(f, "map")) {
            step = 0;
            kind = "map".into();
            why = Why::Layout("view + map".into());
        } else if is_one {
            step = 1;
            why = one.1.clone();
        } else if is_view {
            match t {
                Some((s, c, n)) => {
                    step = s;
                    why = Why::Boxes(s, c, n);
                }
                None => {
                    step = 1;
                    why = Why::Nothing;
                }
            }
        } else if let Some(s) = fixed(&layout) {
            step = s;
            why = Why::Layout(layout.clone());
        } else if layout == "cards" {
            let mut votes = [0usize; 7];
            for c in self.b.get("cards").arr().iter().filter(|c| same(g(c, "f"), g(f, "id"))) {
                for id in list(g(c, "dia")) {
                    if let Some(s) = self.dias.iter().find(|(k, _)| k == id.s() && matches!(id, V::Str(_))).and_then(|(_, d)| self.step_of_dia(d)) {
                        votes[s] += 1;
                    }
                }
            }
            match top(&votes) {
                Some((s, c, n)) => {
                    step = s;
                    why = Why::Dias(s, c, n);
                }
                None => {
                    step = 2;
                    why = Why::Cards;
                }
            }
        } else {
            match t {
                Some((s, c, n)) if c * 2 >= n => {
                    step = s;
                    why = Why::Boxes(s, c, n);
                }
                Some((s, c, n)) => {
                    step = 3;
                    why = Why::Mixed(s, c, n);
                }
                None if self.b.get("usecases").arr().iter().any(|u| same(g(u, "f"), g(f, "id"))) => {
                    step = 2;
                    why = Why::Flow;
                }
                None => {
                    step = 3;
                    why = Why::Nothing;
                }
            }
        }
        if let Some(s) = step_id(g(f, "step")) {
            step = s;
            why = Why::Step;
        }
        if is_view && !is_one {
            kind = if step == 2 { "chain".into() } else { "pic".into() };
        }
        (step, kind, why)
    }
}

/// 단계마다의 모델 — 빈 단계도 그대로 둔다(일곱 칸). `dias`는 `reqs::diagrams`가 모은 그림
pub fn plan(bd: &Board, dias: &[(String, V)], en: bool) -> Vec<Vec<Model>> {
    let b = &bd.b;
    let cx = Ctx { b, els: bd.els.iter().filter(|e| truthy(g(e, "id"))).collect(), dias };
    let l = |ko: &str, eng: &str| if en { eng.to_string() } else { ko.to_string() };
    let mut out: Vec<Vec<Model>> = (0..7).map(|_| vec![]).collect();
    let mut add = |step: usize, m: Model| {
        if !out[step].iter().any(|x| x.key == m.key) {
            out[step].push(m)
        }
    };
    let is_req = |e: &V| matches!(g(e, "t").s(), "requirement" | "constraint") && truthy(g(e, "no"));

    // 1. 요구 번호
    let reqs: Vec<&V> = cx.els.iter().copied().filter(|e| is_req(e)).collect();
    if !reqs.is_empty() {
        let nos: Vec<String> = reqs.iter().take(4).map(|r| txt(g(r, "no"))).collect();
        let sub = nos.join(" · ") + if reqs.len() > 4 { " …" } else { "" };
        add(0, Model { key: "reqs".into(), label: l("요구 번호", "Requirement numbers"), sub, why: None });
    }
    // 2. 창 — 보드에 적힌 차례로
    let one = cx.one_page();
    for f in cx.frames() {
        let (step, kind, why) = cx.place_frame(f, &one);
        let (ko, eng) = kind_name(&kind);
        add(step, Model { key: format!("frame:{}", txt(g(f, "id"))), label: first(&[g(f, "button"), g(f, "title"), g(f, "id")]), sub: l(ko, eng), why: Some(why) });
    }
    // 3. 유즈케이스 — 목록은 "누가 무엇을", 순서도 하나하나는 "차례"
    let uc = cx.usecases();
    if !uc.is_empty() {
        let sub = if en { format!("{} use cases", uc.len()) } else { format!("{}개", uc.len()) };
        add(1, Model { key: "ucs".into(), label: l("유즈케이스", "Use cases"), sub, why: None });
    }
    for u in &uc {
        add(2, Model { key: format!("uc:{}", txt(g(u, "id"))), label: first(&[g(u, "t"), g(u, "s"), g(u, "id")]), sub: l("순서도", "Flowchart"), why: None });
    }
    // 4. 그림 — 제목이 없으면 그리는 대상(유즈케이스 · 상자 · 객체)의 이름, 그것도 없으면 id
    let objs = b.get("objectMap").get("objects");
    let name_of = |id: &V| -> String {
        if let Some(u) = uc.iter().find(|u| same(g(u, "id"), id)) {
            return first(&[g(u, "t"), g(u, "s")]);
        }
        if let Some(e) = cx.els.iter().find(|e| same(g(e, "id"), id)) {
            return first(&[g(e, "n")]);
        }
        match id {
            V::Str(k) => first(&[g(g(objs, k), "name")]),
            _ => String::new(),
        }
    };
    for (id, d) in dias {
        let Some(step) = cx.step_of_dia(d) else { continue };
        let of: Vec<String> = list(g(d, "of")).into_iter().map(name_of).filter(|s| !s.is_empty()).collect();
        let label = if truthy(g(d, "t")) {
            txt(g(d, "t"))
        } else if !of.is_empty() {
            of.iter().take(2).cloned().collect::<Vec<_>>().join(" · ") + if of.len() > 2 { " …" } else { "" }
        } else {
            id.clone()
        };
        let ty = g(d, "type").s();
        let sub = dia_type(ty).map(|(_, ko, eng)| l(ko, eng)).unwrap_or_default();
        let why = if step_id(g(d, "step")).is_some() { Why::Step } else { Why::Type(ty.to_string()) };
        add(step, Model { key: format!("dia:{}", id), label, sub, why: Some(why) });
    }
    // 5. 판단 차트 창이 없는 판단 차트
    let frames_all = b.get("frames").arr();
    if !b.get("insights").arr().is_empty() && !frames_all.iter().any(|f| g(f, "layout").s() == "insight") {
        for x in b.get("insights").arr().iter().filter(|x| truthy(g(x, "id"))) {
            add(6, Model { key: format!("ins:{}", txt(g(x, "id"))), label: first(&[g(x, "t"), g(x, "title"), g(x, "id")]), sub: l("판단 차트", "Decision charts"), why: None });
        }
    }
    // 6. 바뀌면 다시 볼 곳 — 선으로 이어진 요구 상자나 바뀐 상자가 하나라도 있을 때
    let joined: Vec<&V> = b.get("relations").arr().iter().filter(|r| matches!(r, V::Arr(_))).flat_map(|r| [r.at(0), r.at(1)]).collect();
    let starts = cx.els.iter().filter(|e| (is_req(e) || truthy(g(e, "ch"))) && joined.iter().any(|j| same(j, g(e, "id")))).count();
    if starts > 0 {
        let sub = if en { format!("{} starting points", starts) } else { format!("시작점 {}개", starts) };
        add(6, Model { key: "impact".into(), label: l("바뀌면 다시 볼 곳", "If this changes"), sub, why: None });
    }
    // 7. 창도 그림도 없지만 그 층의 상자는 있는 단계 — 상자 목록 하나
    for s in 0..7 {
        if !out[s].is_empty() {
            continue;
        }
        let n = cx.els.iter().filter(|e| type_step(g(e, "t").s()) == Some(s)).count();
        if n > 0 {
            let sub = if en { format!("{} boxes", n) } else { format!("상자 {}개", n) };
            out[s].push(Model { key: format!("boxes:{}", STEPS[s].0), label: l("보드의 상자", "Boxes on the board"), sub, why: None });
        }
    }
    out
}

fn why_text(w: &Option<Why>, en: bool) -> String {
    let name = |s: usize| if en { STEPS[s].2 } else { STEPS[s].1 };
    match w {
        None => String::new(),
        Some(Why::Step) => if en { "step field" } else { "step 칸" }.into(),
        Some(Why::Start) => if en { "opening frame (start)" } else { "처음 여는 창 (start)" }.into(),
        Some(Why::First) => if en { "first front picture — a mix of layers" } else { "첫 앞면 그림 — 층이 섞임" }.into(),
        Some(Why::Cards) => if en { "cards" } else { "카드 창" }.into(),
        Some(Why::Flow) => if en { "flowcharts only, no boxes" } else { "상자 없이 순서도만" }.into(),
        Some(Why::Nothing) => if en { "nothing to go by" } else { "고를 근거 없음" }.into(),
        Some(Why::Layout(x)) => format!("{}{}", if en { "layout " } else { "레이아웃 " }, x),
        Some(Why::Type(x)) => format!("{}{}", if en { "diagram type " } else { "그림 종류 " }, x),
        Some(Why::Boxes(s, c, n)) => if en { format!("{} of {} boxes: {}", c, n, name(*s)) } else { format!("상자 {}개 중 {} {}", n, name(*s), c) },
        Some(Why::Mixed(s, c, n)) => if en { format!("no layer holds half ({} {} of {})", name(*s), c, n) } else { format!("절반을 채운 층 없음 ({} {} / {})", name(*s), c, n) },
        Some(Why::Dias(s, c, n)) => if en { format!("{} of {} diagrams: {}", c, n, name(*s)) } else { format!("그림 {}개 중 {} {}", n, name(*s), c) },
    }
}

/// 표의 한 칸 — 빈칸을 한 칸으로 줄이고 `|`를 막는다
fn cell(s: &str) -> String {
    let mut out = String::new();
    let mut gap = false;
    for c in s.chars() {
        if js_space(c) {
            gap = true;
            continue;
        }
        if gap && !out.is_empty() {
            out.push(' ');
        }
        gap = false;
        if c == '|' {
            out.push('\\');
        }
        out.push(c);
    }
    out
}

/// 단계 순서 표 (마크다운). `ArchiSteps.table(board)`와 글자까지 같다
pub fn table(bd: &Board, dias: &[(String, V)]) -> String {
    let en = g(&bd.b, "lang").s() == "en";
    let all = plan(bd, dias, en);
    let shown: Vec<(usize, &Vec<Model>)> = all.iter().enumerate().filter(|(_, m)| !m.is_empty()).collect();
    let models: usize = shown.iter().map(|(_, m)| m.len()).sum();
    let frames = bd.b.get("frames").arr().iter().filter(|f| truthy(g(f, "id"))).count();
    let fixed = shown.iter().flat_map(|(_, m)| m.iter()).filter(|m| m.why == Some(Why::Step)).count();
    let title = cell(&txt(g(&bd.b, "title")));
    let mut out = String::from("# ");
    if !title.is_empty() {
        out += &title;
        out += " — ";
    }
    out += if en { "step table\n\n" } else { "단계 순서 표\n\n" };
    out += &if en {
        format!("steps {} · models {} · frames {} · step fields {}\n", shown.len(), models, frames, fixed)
    } else {
        format!("단계 {} · 모델 {} · 창 {} · step 칸 {}\n", shown.len(), models, frames, fixed)
    };
    if shown.is_empty() {
        return out;
    }
    out += if en { "\n| Step | Model | Name | Kind | Why here |\n" } else { "\n| 단계 | 모델 | 이름 | 꼴 | 고른 까닭 |\n" };
    out += "|---|---|---|---|---|\n";
    for (n, (s, ms)) in shown.iter().enumerate() {
        let name = if en { STEPS[*s].2 } else { STEPS[*s].1 };
        for m in ms.iter() {
            out += &format!("| {} {} | `{}` | {} | {} | {} |\n", n + 1, cell(name), cell(&m.key), cell(&m.label), cell(&m.sub), cell(&why_text(&m.why, en)));
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::board::from_src;

    fn keys(src: &str) -> Vec<Vec<String>> {
        let bd = from_src(src).unwrap();
        plan(&bd, &[], false).into_iter().map(|m| m.into_iter().map(|x| x.key).collect()).collect()
    }

    #[test]
    fn start_frame_is_the_one_page_picture_and_other_pictures_go_by_their_boxes() {
        let k = keys(
            "window.BOARD = {start: 'big', frames: [{id: 'trip', layout: 'view'}, {id: 'big', layout: 'view'}, {id: 'keep', layout: 'view'}],
             elements: [['trip', 'a', 'bprocess', 'A'], ['trip', 'b', 'bprocess', 'B'], ['trip', 'c', 'acomp', 'C'],
                        ['big', 'd', 'bprocess', 'D'], ['big', 'e', 'bprocess', 'E'],
                        ['keep', 'f', 'dobject', 'F'], ['keep', 'h', 'acomp', 'H'], ['keep', 'i', 'bactor', 'I'], ['keep', 'j', 'dobject', 'J']]};",
        );
        assert_eq!(k[1], ["frame:big"]); // start가 가리키면 차례 상자뿐이어도 한 장 그림
        assert_eq!(k[2], ["frame:trip"]);
        assert_eq!(k[4], ["frame:keep"]); // 절반이 안 돼도 가장 많은 층으로
    }

    #[test]
    fn rows_frames_need_half_and_empty_ones_follow_their_flowcharts() {
        let k = keys(
            "window.BOARD = {frames: [{id: 'goals'}, {id: 'stack'}, {id: 'uc'}, {id: 'bare'}, {id: 'fix', step: 'judge'}],
             elements: [['goals', 'g', 'goal', 'G'], ['goals', 'a', 'acomp', 'A'],
                        ['stack', 'g2', 'goal', 'G'], ['stack', 'g3', 'goal', 'G'], ['stack', 'n', 'node', 'N'], ['stack', 'n2', 'node', 'N'], ['stack', 'd', 'dobject', 'D']],
             usecases: [{id: 'u1', f: 'uc', t: 'One'}]};",
        );
        assert_eq!(k[0], ["frame:goals"]); // 절반이면 그 층 (같으면 앞 단계)
        assert_eq!(k[2], ["frame:uc", "uc:u1"]); // 상자 없이 순서도만
        assert_eq!(k[3], ["frame:stack", "frame:bare"]); // 층이 섞였으면 짜임, 근거가 없어도 짜임
        assert_eq!(k[6], ["frame:fix"]); // step 칸이 이긴다
    }

    #[test]
    fn table_escapes_cells_and_counts_step_fields() {
        let bd = from_src("window.BOARD = {title: 'A | B\\n C', lang: 'en', frames: [{id: 'x', title: 'X', step: 'place'}]};").unwrap();
        assert_eq!(
            table(&bd, &[]),
            "# A \\| B C — step table\n\nsteps 1 · models 1 · frames 1 · step fields 1\n\n| Step | Model | Name | Kind | Why here |\n|---|---|---|---|---|\n| 1 Placement | `frame:x` | X | Layered view | step field |\n"
        );
        let empty = from_src("window.BOARD = {title: ''};").unwrap();
        assert_eq!(table(&empty, &[]), "# 단계 순서 표\n\n단계 0 · 모델 0 · 창 0 · step 칸 0\n");
    }
}
