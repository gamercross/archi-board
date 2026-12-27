//! `ab export` — skills/archi-board/scripts/export.mjs와 같은 인자 · 같은 결과 파일(바이트까지) · 같은 끝 번호.
//!   ab export <board-data.js> --mermaid <out.md>      Mermaid 구조 · 순서 그림
//!   ab export <board-data.js> --archimate <out.xml>   ArchiMate Open Exchange 파일
//! board-data.js를 실행하지 않고 값으로 읽는다(js.rs). 값이 아닌 식이 있으면 멈추고 node export.mjs를 쓰라고 알린다.
use crate::js::{parse_board_script, parse_value_at, same_zero, strict_eq, stringify, Obj, J, R};

const USAGE: &str = "쓰는 법: node export.mjs <board-data.js> [--mermaid out.md] [--archimate out.xml]";
const MODEL_SRC: &str = include_str!(concat!(env!("OUT_DIR"), "/model.js"));

pub struct Model {
    pub types: J,
    pub rels: J,
}

/// 엔진의 `const TYPES = {…}` · `const RELS = {…}`
pub fn model() -> R<Model> {
    let at = |name: &str| -> R<J> {
        let k = format!("const {} =", name);
        let i = MODEL_SRC.find(&k).ok_or(format!("엔진 MODEL에 {}가 없다", name))? + k.len();
        parse_value_at(MODEL_SRC, i)
    };
    Ok(Model { types: at("TYPES")?, rels: at("RELS")? })
}

/// 열쇠로 찾기 — 없으면 undefined (Object.prototype의 것은 보지 않는다)
pub fn lookup(o: &J, k: &str) -> J {
    match o {
        J::Obj(m) => m.get(k).cloned().unwrap_or(J::Undef),
        _ => J::Undef,
    }
}

/// board-data.js를 읽어 window.BOARD 값을 준다. 실패는 (끝 번호, 글)
pub fn load_board(file: &str) -> Result<J, (i32, String)> {
    let bytes = std::fs::read(file).map_err(|e| (1, format!("ab: {}: {}", file, e)))?;
    let src = String::from_utf8_lossy(&bytes);
    match parse_board_script(&src) {
        Err(e) => Err((1, format!("ab: {} {} — ab는 값만 쓴 board-data.js를 읽는다. 식이 든 파일은 node export.mjs를 써요", file, e))),
        Ok(Some(b)) if b.truthy() => Ok(b),
        Ok(_) => Err((1, "window.BOARD가 없다".into())),
    }
}

pub fn run(args: &[String]) -> i32 {
    let data = args.first().map(|s| s.as_str()).unwrap_or("");
    let rest = if args.is_empty() { &args[..] } else { &args[1..] };
    let opt = |k: &str| -> String { rest.iter().position(|x| x == k).and_then(|i| rest.get(i + 1)).cloned().unwrap_or_default() };
    let (out_md, out_xml) = (opt("--mermaid"), opt("--archimate"));
    if data.is_empty() || (out_md.is_empty() && out_xml.is_empty()) {
        eprintln!("{}", USAGE);
        return 2;
    }
    match go(data, &out_md, &out_xml) {
        Ok(()) => 0,
        Err((code, m)) => {
            eprintln!("{}", m);
            code
        }
    }
}

fn te(e: String) -> (i32, String) {
    (1, format!("ab export: {}", e))
}

fn go(data: &str, out_md: &str, out_xml: &str) -> Result<(), (i32, String)> {
    let model = model().map_err(te)?;
    let b = load_board(data)?;
    let x = Ex::new(&b, &model).map_err(te)?;
    if !out_md.is_empty() {
        let s = x.mermaid().map_err(te)?;
        std::fs::write(out_md, s).map_err(|e| (1, format!("ab export: {}: {}", out_md, e)))?;
        println!("Mermaid → {}", out_md);
    }
    if !out_xml.is_empty() {
        let s = x.archimate().map_err(te)?;
        std::fs::write(out_xml, s).map_err(|e| (1, format!("ab export: {}: {}", out_xml, e)))?;
        println!("ArchiMate → {}", out_xml);
    }
    Ok(())
}

struct Ex<'a> {
    b: &'a J,
    m: &'a Model,
    els: Vec<J>,
    rels: Vec<J>,
    seen: Vec<J>,
}

/// `'n_' + String(id).replace(/[^A-Za-z0-9_]/g, '_')` 꼴 — 글자는 UTF-16 칸마다 하나씩 바뀐다
fn swap(s: &str, keep: impl Fn(char) -> bool) -> String {
    let mut o = String::new();
    for c in s.chars() {
        if keep(c) {
            o.push(c);
        } else {
            for _ in 0..c.len_utf16() {
                o.push('_');
            }
        }
    }
    o
}
fn mid(v: &J) -> String {
    format!("n_{}", swap(&v.tos(), |c| c.is_ascii_alphanumeric() || c == '_'))
}
fn xid(v: &J) -> String {
    format!("id-{}", swap(&v.tos(), |c| c.is_ascii_alphanumeric() || matches!(c, '_' | '.' | '-')))
}
fn or_empty(v: &J) -> String {
    if matches!(v, J::Undef | J::Null) {
        String::new()
    } else {
        v.tos()
    }
}
/// Mermaid 글 — " 는 ＂ 로, 줄바꿈 묶음은 빈칸 하나로
fn q(v: &J) -> String {
    let s = or_empty(v).replace('"', "＂");
    let mut o = String::from("\"");
    let mut in_nl = false;
    for c in s.chars() {
        if c == '\r' || c == '\n' {
            if !in_nl {
                o.push(' ');
            }
            in_nl = true;
        } else {
            in_nl = false;
            o.push(c);
        }
    }
    o.push('"');
    o
}
fn xe(v: &J) -> String {
    let mut o = String::new();
    for c in or_empty(v).chars() {
        match c {
            '&' => o.push_str("&amp;"),
            '<' => o.push_str("&lt;"),
            '>' => o.push_str("&gt;"),
            '"' => o.push_str("&quot;"),
            c => o.push(c),
        }
    }
    o
}
fn semi(s: &str) -> String {
    s.replace([';', '#'], " ")
}
fn or(a: J, b: J) -> J {
    if a.truthy() {
        a
    } else {
        b
    }
}
fn arrow(k: &str) -> Option<&'static str> {
    Some(match k {
        "realization" | "access" | "influence" => "-.->",
        "serving" | "assignment" | "triggering" => "-->",
        "flow" => "==>",
        "composition" | "aggregation" | "association" => "---",
        _ => return None,
    })
}

impl<'a> Ex<'a> {
    fn new(b: &'a J, m: &'a Model) -> R<Self> {
        let mut els = vec![];
        for x in b.get("elements")?.arr() {
            els.push(match &x {
                J::Arr(_) => {
                    let mut o = Obj::new();
                    for (i, k) in ["f", "id", "t", "n", "d", "s", "c"].iter().enumerate() {
                        o.set(k, x.get(&i.to_string())?);
                    }
                    let more = x.get("7")?;
                    if more.truthy() {
                        more.spread_into(&mut o)?;
                    }
                    J::Obj(o)
                }
                _ => x,
            });
        }
        let mut rels = vec![];
        for r in b.get("relations")?.arr() {
            rels.push(match &r {
                J::Arr(_) => {
                    let mut o = Obj::new();
                    o.set("a", r.get("0")?);
                    o.set("b", r.get("1")?);
                    o.set("k", r.get("2")?);
                    J::Obj(o)
                }
                _ => r,
            });
        }
        let seen = els.iter().map(|e| e.get("id")).collect::<R<Vec<J>>>()?;
        Ok(Ex { b, m, els, rels, seen })
    }
    fn has(&self, v: &J) -> bool {
        self.seen.iter().any(|s| same_zero(s, v))
    }
    fn frame_title(&self, id: &str) -> R<J> {
        let idv = J::Str(id.to_string());
        for f in self.b.get("frames")?.arr() {
            if strict_eq(&f.get("id")?, &idv) {
                return Ok(or(f.get("title")?, idv));
            }
        }
        Ok(idv)
    }
    fn mermaid(&self) -> R<String> {
        let b = self.b;
        let sub = b.get("sub")?;
        let mut out: Vec<String> = vec![
            format!("# {}", or(b.get("title")?, J::Str("archi-board".into())).tos()),
            String::new(),
            if sub.truthy() { format!("{}\n", sub.tos()) } else { String::new() },
            "> archi-board의 board-data.js에서 뽑은 그림. 원본은 board-data.js다.".into(),
            String::new(),
        ];
        // 창별로 — 열쇠 차례는 JS 객체와 같다(정수 열쇠 먼저)
        let mut keys = Obj::new();
        let mut groups: Vec<(String, Vec<&J>)> = vec![];
        for e in &self.els {
            let k = e.get("f")?.tos();
            match groups.iter_mut().find(|g| g.0 == k) {
                Some(g) => g.1.push(e),
                None => {
                    keys.set(&k, J::Null);
                    groups.push((k, vec![e]));
                }
            }
        }
        let mut edges = vec![];
        for r in &self.rels {
            if self.has(&r.get("a")?) && self.has(&r.get("b")?) {
                edges.push(r);
            }
        }
        out.extend(["## 구조", "", "```mermaid", "flowchart LR"].map(String::from));
        for (f, _) in keys.entries() {
            let list = &groups.iter().find(|g| g.0 == f).unwrap().1;
            out.push(format!("  subgraph sg_{}[{}]", mid(&J::Str(f.to_string())), q(&self.frame_title(f)?)));
            for e in list {
                out.push(format!("    {}[{}]", mid(&e.get("id")?), q(&e.get("n")?)));
            }
            out.push("  end".into());
        }
        for r in edges {
            let k = r.get("k")?;
            let ks = k.tos();
            let label = match lookup(&self.m.rels, &ks) {
                J::Undef => k.clone(),
                v if !v.truthy() => k.clone(),
                v => v.get("0")?,
            };
            out.push(format!("  {} {}|{}| {}", mid(&r.get("a")?), arrow(&ks).unwrap_or("-->"), label.tos(), mid(&r.get("b")?)));
        }
        out.extend(["```", ""].map(String::from));
        for u in b.get("usecases")?.arr() {
            let steps = u.get("steps")?.arr();
            if steps.is_empty() {
                continue;
            }
            let lanes = or(b.get("lanes")?, J::Obj(Obj::new()));
            let mut used: Vec<J> = vec![];
            for s in &steps {
                for k in [s.get("0")?, s.get("1")?] {
                    if !used.iter().any(|x| same_zero(x, &k)) {
                        used.push(k);
                    }
                }
            }
            out.push(format!("## 순서 — {}", or(u.get("t")?, u.get("id")?).tos()));
            out.extend(["", "```mermaid", "sequenceDiagram"].map(String::from));
            for k in &used {
                let lk = lanes.get(&k.tos())?;
                let name = if lk.truthy() { lk.get("0")? } else { k.clone() };
                let J::Str(name) = name else {
                    return Err("TypeError: nm(...).replace is not a function".into());
                };
                out.push(format!("  participant {} as {}", mid(k), semi(&name)));
            }
            for (i, s) in steps.iter().enumerate() {
                let o = or(s.get("4")?, J::Obj(Obj::new()));
                let words: Vec<String> = [s.get("2")?, s.get("3")?].into_iter().filter(|x| x.truthy()).map(|x| x.tos()).collect();
                let label = semi(&format!("{}. {}", i + 1, words.join(" · ")));
                let alt = o.get("alt")?;
                if alt.truthy() {
                    out.push(format!("  Note over {}: {}", mid(&s.get("0")?), semi(&alt.tos())));
                }
                let arrow = if o.get("r")?.truthy() { "-->>" } else { "->>" };
                out.push(format!("  {}{}{}: {}", mid(&s.get("0")?), arrow, mid(&s.get("1")?), label));
            }
            out.extend(["```", ""].map(String::from));
        }
        Ok(out.join("\n"))
    }
    fn archimate(&self) -> R<String> {
        let b = self.b;
        let lang = match b.get("lang")? {
            J::Str(s) if s == "en" => "en",
            _ => "ko",
        };
        let mut extra = Obj::new();
        for k in b.keys()? {
            if k != "elements" && k != "relations" {
                extra.set(&k, b.get(&k)?);
            }
        }
        let pd = ["archi-board.frame", "archi-board.status", "archi-board.code", "archi-board.extra", "archi-board.fields"];
        let pref = |n: &str| format!("propid-{}", pd.iter().position(|x| *x == n).map(|i| i as i64 + 1).unwrap_or(0));
        let prop = |n: &str, v: &J| format!("<property propertyDefinitionRef=\"{}\"><value xml:lang=\"{}\">{}</value></property>", pref(n), lang, xe(v));
        let mut o: Vec<String> = vec![
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>".into(),
            "<model xmlns=\"http://www.opengroup.org/xsd/archimate/3.0/\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://www.opengroup.org/xsd/archimate/3.0/ http://www.opengroup.org/xsd/archimate/3.1/archimate3_Model.xsd\" identifier=\"id-board\">".into(),
            format!("  <name xml:lang=\"{}\">{}</name>", lang, xe(&or(b.get("title")?, J::Str("archi-board".into())))),
            "  <properties>".into(),
            format!("    {}", prop("archi-board.extra", &J::Str(stringify(&J::Obj(extra), 0).unwrap_or_default()))),
            "  </properties>".into(),
            "  <elements>".into(),
        ];
        for e in &self.els {
            let t = e.get("t")?.tos();
            let tv = lookup(&self.m.types, &t);
            let J::Str(tn) = tv.get("1")? else {
                return Err("TypeError: Cannot read properties of undefined (reading 'replace')".into());
            };
            o.push(format!("    <element identifier=\"{}\" xsi:type=\"{}\">", xid(&e.get("id")?), tn.replace(' ', "")));
            o.push(format!("      <name xml:lang=\"{}\">{}</name>", lang, xe(&e.get("n")?)));
            let d = e.get("d")?;
            if d.truthy() {
                o.push(format!("      <documentation xml:lang=\"{}\">{}</documentation>", lang, xe(&d)));
            }
            let mut more = Obj::new();
            let ks = e.keys()?;
            for k in &ks {
                if !["f", "id", "t", "n", "d", "s", "c"].contains(&k.as_str()) {
                    more.set(k, e.get(k)?);
                }
            }
            let fields = if more.entries().is_empty() { String::new() } else { stringify(&J::Obj(more), 0).unwrap_or_default() };
            let ps: Vec<(&str, J)> = vec![
                ("archi-board.frame", e.get("f")?),
                ("archi-board.status", e.get("s")?),
                ("archi-board.code", e.get("c")?),
                ("archi-board.fields", J::Str(fields)),
            ]
            .into_iter()
            .filter(|(_, v)| v.truthy())
            .collect();
            if !ps.is_empty() {
                o.push("      <properties>".into());
                for (n, v) in &ps {
                    o.push(format!("        {}", prop(n, v)));
                }
                o.push("      </properties>".into());
            }
            o.push("    </element>".into());
        }
        o.push("  </elements>".into());
        o.push("  <relationships>".into());
        let mut i = 0;
        for r in &self.rels {
            if !(self.has(&r.get("a")?) && self.has(&r.get("b")?)) {
                continue;
            }
            let rv = lookup(&self.m.rels, &r.get("k")?.tos());
            if !rv.truthy() {
                continue;
            }
            i += 1;
            o.push(format!("    <relationship identifier=\"id-rel-{}\" source=\"{}\" target=\"{}\" xsi:type=\"{}\"/>", i, xid(&r.get("a")?), xid(&r.get("b")?), rv.get("1")?.tos()));
        }
        o.push("  </relationships>".into());
        o.push("  <propertyDefinitions>".into());
        for (i, n) in pd.iter().enumerate() {
            o.push(format!("    <propertyDefinition identifier=\"propid-{}\" type=\"string\"><name>{}</name></propertyDefinition>", i + 1, n));
        }
        o.extend(["  </propertyDefinitions>", "</model>", ""].map(String::from));
        Ok(o.join("\n"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn model_has_types_and_rels() {
        let m = model().unwrap();
        assert_eq!(lookup(&m.types, "acomp").get("1").unwrap(), J::Str("Application Component".into()));
        assert_eq!(lookup(&m.rels, "flow").get("0").unwrap(), J::Str("넘겨준다".into()));
    }

    #[test]
    fn mermaid_names_swap_each_utf16_unit() {
        assert_eq!(mid(&J::Str("a-b😀가".into())), "n_a_b___");
        assert_eq!(xid(&J::Str("a.b-c d".into())), "id-a.b-c_d");
        assert_eq!(q(&J::Str("a\"b\r\n\nc".into())), "\"a＂b c\"");
    }
}
