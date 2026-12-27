//! `ab import` — skills/archi-board/scripts/import-archimate.mjs와 같은 인자 · 같은 결과 파일(바이트까지) · 같은 안내 글.
//!   ab import <model.xml> <out board-data.js>
//! Node판의 정규식을 같은 차례(앞에서부터 · 욕심 · 되짚기)로 손으로 옮겼다.
use crate::export::{lookup, model};
use crate::js::{js_space, js_trim, json_parse, stringify, Obj, J};
use std::collections::{HashMap, HashSet};

const USAGE: &str = "쓰는 법: node import-archimate.mjs <model.xml> <out board-data.js>";

pub fn run(args: &[String]) -> i32 {
    let xml_file = args.first().map(|s| s.as_str()).unwrap_or("");
    let out_file = args.get(1).map(|s| s.as_str()).unwrap_or("");
    if xml_file.is_empty() || out_file.is_empty() {
        eprintln!("{}", USAGE);
        return 2;
    }
    match go(xml_file, out_file) {
        Ok(()) => 0,
        Err(m) => {
            eprintln!("ab import: {}", m);
            1
        }
    }
}

/// 이 자리에서 `\s` 하나의 바이트 길이
fn ws_at(s: &str, i: usize) -> Option<usize> {
    s[i..].chars().next().filter(|c| js_space(*c)).map(|c| c.len_utf8())
}
fn skip_ws(s: &str, mut i: usize) -> usize {
    while let Some(n) = ws_at(s, i) {
        i += n;
    }
    i
}
fn find_from(s: &str, i: usize, pat: &str) -> Option<usize> {
    s.get(i..)?.find(pat).map(|p| p + i)
}
/// `attr="([^"]+)"` 를 i에서 — (값, 닫는 따옴표 다음 자리)
fn attr<'a>(s: &'a str, i: usize, name: &str) -> Option<(&'a str, usize)> {
    let st = i + name.len() + 2;
    if !s[i..].starts_with(name) || !s[i + name.len()..].starts_with("=\"") {
        return None;
    }
    let end = find_from(s, st, "\"")?;
    (end > st).then(|| (&s[st..end], end + 1))
}
/// `[^>]*xsi:type="([^"]+)"` 를 a에서 — 욕심 많은 [^>]* 이라 마지막 것부터 맞춰 본다. 맞으면 (값, 닫는 따옴표 다음)
fn xsi_types(s: &str, a: usize) -> Vec<(&str, usize)> {
    let lim = find_from(s, a, ">").unwrap_or(s.len());
    let mut cands = vec![];
    let mut i = a;
    while let Some(p) = find_from(s, i, "xsi:type=\"") {
        if p >= lim {
            break;
        }
        cands.push(p);
        i = p + 1;
    }
    cands.into_iter().rev().filter_map(|p| attr(s, p, "xsi:type")).collect()
}

/// `&(lt|gt|quot|apos|amp);` 한 번에 바꾸기
fn un(s: &str) -> String {
    let mut o = String::new();
    let mut rest = s;
    while let Some(p) = rest.find('&') {
        o.push_str(&rest[..p]);
        rest = &rest[p..];
        let hit = [("&lt;", '<'), ("&gt;", '>'), ("&quot;", '"'), ("&apos;", '\''), ("&amp;", '&')].into_iter().find(|(e, _)| rest.starts_with(e));
        match hit {
            Some((e, c)) => {
                o.push(c);
                rest = &rest[e.len()..];
            }
            None => {
                o.push('&');
                rest = &rest[1..];
            }
        }
    }
    o.push_str(rest);
    o
}

/// `<t(?:\s[^>]*)?>([\s\S]*?)</t>` 의 첫 것, 안쪽을 trim 뒤 un
fn tag(s: &str, t: &str) -> String {
    let open = format!("<{}", t);
    let close = format!("</{}>", t);
    let mut i = 0;
    while let Some(p) = find_from(s, i, &open) {
        i = p + 1;
        let q = p + open.len();
        let body = if s[q..].starts_with('>') {
            q + 1
        } else if ws_at(s, q).is_some() {
            match find_from(s, q, ">") {
                Some(g) => g + 1,
                None => continue,
            }
        } else {
            continue;
        };
        if let Some(e) = find_from(s, body, &close) {
            return un(js_trim(&s[body..e]));
        }
    }
    String::new()
}

/// `<open\s+ref="(v)"[^>]*>\s*<inner[^>]*>([\s\S]*?)</inner>` 를 모두 — (v, 안쪽)
fn pairs<'a>(s: &'a str, open: &str, refname: &str, inner: &str) -> Vec<(&'a str, &'a str)> {
    let close = format!("</{}>", inner);
    let inner_open = format!("<{}", inner);
    let mut out = vec![];
    let mut i = 0;
    while let Some(p) = find_from(s, i, open) {
        let try_at = || -> Option<(&'a str, &'a str, usize)> {
            let a = p + open.len();
            let b = skip_ws(s, a);
            if b == a {
                return None;
            }
            let (v, c) = attr(s, b, refname)?;
            let g = find_from(s, c, ">")? + 1;
            let h = skip_ws(s, g);
            if !s[h..].starts_with(&inner_open) {
                return None;
            }
            let body = find_from(s, h + inner_open.len(), ">")? + 1;
            let e = find_from(s, body, &close)?;
            Some((v, &s[body..e], e + close.len()))
        };
        match try_at() {
            Some((v, body, end)) => {
                out.push((v, body));
                i = end;
            }
            None => i = p + 1,
        }
    }
    out
}

/// id에 남기는 글자 — 글자(한글 포함) · 숫자 · 밑줄 · 줄표. id는 화면 틀의 속성에 그대로 끼워진다
fn id_text(s: &str) -> String {
    s.chars().map(|c| if c.is_alphabetic() || c.is_numeric() || c == '_' || c == '-' { c } else { '_' }).collect()
}
/// 열쇠가 곧 id인 칸
const IDKEYS: [&str; 6] = ["objects", "laneMap", "lanes", "rowNames", "usecaseNotes", "diagrams"];

fn find_ids(v: &mut J, key: &str, ids: &mut Vec<String>, seen: &mut HashSet<String>) {
    match v {
        J::Arr(a) => a.iter_mut().enumerate().for_each(|(i, x)| find_ids(x, &i.to_string(), ids, seen)),
        J::Obj(o) => {
            let mut add = |s: &str| {
                if seen.insert(s.to_string()) {
                    ids.push(s.to_string());
                }
            };
            if let Some(id @ (J::Arr(_) | J::Obj(_))) = o.get("id").cloned() {
                o.set("id", J::Str(id.tos()));
            }
            if let Some(J::Str(s)) = o.get("id") {
                add(s);
            }
            let keys: Vec<String> = o.entries().into_iter().map(|(k, _)| k.to_string()).collect();
            if IDKEYS.contains(&key) {
                keys.iter().for_each(|k| add(k));
            }
            for k in keys {
                if let Some(mut x) = o.get(&k).cloned() {
                    find_ids(&mut x, &k, ids, seen);
                    o.set(&k, x);
                }
            }
        }
        _ => {}
    }
}
/// 사람이 읽는 이름과 글 — id와 글자가 같아도 바꾸지 않는다(엔진의 거르기와 같은 규칙)
const WORDS: [&str; 16] = ["n", "name", "title", "t", "d", "desc", "sub", "label", "kicker", "tag", "cap", "sl", "lead", "one", "what", "why"];

/// key: 이 칸들의 이름 · up: 그 위의 이름 · in_arr: 배열 안에 든 것인가 — 배열로 적은 줄은 셋째 칸부터 글이다
fn put_ids(v: &J, key: &str, up: &str, in_arr: bool, ren: &HashMap<String, String>) -> J {
    let one = |x: &J, word: bool, k: &str, u: &str, arr: bool| match x {
        J::Str(s) if word => J::Str(s.clone()),
        J::Str(s) => J::Str(ren.get(s).unwrap_or(s).clone()),
        _ => put_ids(x, k, u, arr, ren),
    };
    match v {
        J::Arr(a) => J::Arr(
            a.iter()
                .enumerate()
                .map(|(i, x)| {
                    let word = if in_arr { key != "arrange" && (i > 1 || i == 1 && ["w", "r", "v"].contains(&key)) } else { up == "lanes" && i == 0 };
                    one(x, word, key, up, true)
                })
                .collect(),
        ),
        J::Obj(o) => {
            let steps = matches!(o.get("steps"), Some(J::Arr(_)));
            let mut out = Obj::new();
            for (k, x) in o.entries() {
                let nk = if IDKEYS.contains(&key) { ren.get(k).map(|s| s.as_str()).unwrap_or(k) } else { k };
                let word = key == "rowNames" || WORDS.contains(&k) || k == "s" && steps;
                out.set(nk, one(x, word, k, key, false));
            }
            J::Obj(out)
        }
        _ => v.clone(),
    }
}
/// 옆 파일을 부르는 칸은 받지 않는다 — 밖에서 온 파일이 무엇을 부를지 정하지 못하게
fn drop_files(b: &mut J) {
    let mut dropped = vec![];
    if let J::Obj(o) = b {
        if o.remove("texts") {
            dropped.push("texts");
        }
        if let Some(J::Obj(mut c)) = o.get("chunks").cloned() {
            if c.remove("dir") {
                o.set("chunks", J::Obj(c));
                dropped.push("chunks.dir");
            }
        }
    }
    if !dropped.is_empty() {
        eprintln!("받지 않은 칸: {} — 쓰려면 파일을 보드 옆에 두고 다시 적는다", dropped.join(" · "));
    }
}
/// 상태 이름은 다섯 칸의 글만, 태그 글자(< >)가 없는 것만 받는다
fn clean_states(b: &mut J) {
    let J::Obj(o) = b else { return };
    let lost = match o.get("states").cloned() {
        None | Some(J::Undef) => false,
        Some(J::Obj(s)) => {
            let (mut kept, mut lost) = (Obj::new(), false);
            for (k, v) in s.entries() {
                match v {
                    J::Str(t) if ["done", "part", "todo", "cand", "gone"].contains(&k) && !t.contains(['<', '>']) => kept.set(k, v.clone()),
                    _ => lost = true,
                }
            }
            o.set("states", J::Obj(kept));
            lost
        }
        _ => o.remove("states"),
    };
    if lost {
        eprintln!("states에서 받지 않은 칸이 있다 — 상태 이름은 done · part · todo · cand · gone의 글이고 < >를 쓰지 않는다");
    }
}
/// 속성에 담겨 온 나머지 칸의 id도 같은 글자만 남기고, 그 id를 가리키는 열쇠와 글도 같이 바꾼다
fn clean_ids(mut b: J) -> J {
    let (mut ids, mut seen, mut ren) = (vec![], HashSet::new(), HashMap::new());
    find_ids(&mut b, "", &mut ids, &mut seen);
    for v in ids {
        let mut n = id_text(&v);
        if n == v {
            continue;
        }
        while seen.contains(&n) {
            n.push('_');
        }
        seen.insert(n.clone());
        ren.insert(v, n);
    }
    if ren.is_empty() {
        b
    } else {
        put_ids(&b, "", "", false, &ren)
    }
}

fn go(xml_file: &str, out_file: &str) -> Result<(), String> {
    let m = model()?;
    let mut t2k: HashMap<String, String> = HashMap::new();
    if let J::Obj(o) = &m.types {
        for (k, v) in o.entries() {
            t2k.insert(v.get("1")?.tos().replace(' ', ""), k.to_string());
        }
    }
    let mut r2k: HashMap<String, String> = HashMap::new();
    if let J::Obj(o) = &m.rels {
        for (k, v) in o.entries() {
            r2k.insert(v.get("1")?.tos(), k.to_string());
        }
    }
    let layer = |l: &str| -> Option<&str> {
        Some(match l {
            "mot" => "동기",
            "str" => "전략",
            "bus" => "업무",
            "app" => "프로그램",
            "tec" => "기술",
            "imp" => "이행",
            _ => return None,
        })
    };

    let bytes = std::fs::read(xml_file).map_err(|e| format!("{}: {}", xml_file, e))?;
    let xml = String::from_utf8_lossy(&bytes).into_owned();
    let mut pdefs: HashMap<String, String> = HashMap::new();
    for (id, name) in pairs(&xml, "<propertyDefinition", "identifier", "name") {
        pdefs.insert(id.to_string(), un(js_trim(name)));
    }
    let props_of = |s: &str| -> HashMap<String, String> {
        let mut o = HashMap::new();
        for (r, v) in pairs(s, "<property", "propertyDefinitionRef", "value") {
            o.insert(pdefs.get(r).cloned().unwrap_or_else(|| "undefined".into()), un(v));
        }
        o
    };

    let mut id_map: HashMap<String, String> = HashMap::new();
    let mut taken: HashSet<String> = HashSet::new();
    let mut mk = |raw: &str| -> String {
        let raw = raw.strip_prefix("id-").unwrap_or(raw);
        let mut b: String = id_text(raw);
        if b.is_empty() {
            b = "x".into();
        }
        let (mut id, mut i) = (b.clone(), 2);
        while taken.contains(&id) {
            id = format!("{}_{}", b, i);
            i += 1;
        }
        taken.insert(id.clone());
        id
    };

    // <element\s+identifier="(..)"[^>]*xsi:type="(..)"[^>]*>([\s\S]*?)</element>
    let mut elements: Vec<J> = vec![];
    let mut i = 0;
    while let Some(p) = find_from(&xml, i, "<element") {
        let hit = (|| {
            let a = p + "<element".len();
            let b = skip_ws(&xml, a);
            if b == a {
                return None;
            }
            let (ident, c) = attr(&xml, b, "identifier")?;
            for (ty, after) in xsi_types(&xml, c) {
                let Some(g) = find_from(&xml, after, ">") else { continue };
                if let Some(e) = find_from(&xml, g + 1, "</element>") {
                    return Some((ident, ty, &xml[g + 1..e], e + "</element>".len()));
                }
            }
            None
        })();
        let Some((ident, ty, body, end)) = hit else {
            i = p + 1;
            continue;
        };
        i = end;
        let Some(k) = t2k.get(ty) else {
            eprintln!("건너뜀: 모르는 종류 {} ({})", ty, ident);
            continue;
        };
        let id = mk(ident);
        id_map.insert(ident.to_string(), id.clone());
        let p = props_of(body);
        let pv = |n: &str| p.get(n).filter(|v| !v.is_empty()).cloned();
        let mut e = Obj::new();
        let lay = lookup(&m.types, k).get("2")?.tos();
        e.set("f", J::Str(pv("archi-board.frame").unwrap_or_else(|| format!("imp_{}", lay))));
        e.set("id", J::Str(id.clone()));
        e.set("t", J::Str(k.clone()));
        let n = tag(body, "name");
        e.set("n", J::Str(if n.is_empty() { id.clone() } else { n }));
        let d = tag(body, "documentation");
        if !d.is_empty() {
            e.set("d", J::Str(d));
        }
        if let Some(s) = pv("archi-board.status") {
            e.set("s", J::Str(s));
        }
        if let Some(c) = pv("archi-board.code") {
            e.set("c", J::Str(c));
        }
        if let Some(f) = pv("archi-board.fields") {
            match json_parse(&f) {
                Ok(v) => {
                    v.spread_into(&mut e)?;
                    e.set("id", J::Str(id.clone()));
                }
                Err(_) => eprintln!("상자 {}의 archi-board.fields를 읽지 못했다", id),
            }
        }
        elements.push(J::Obj(e));
    }

    // <relationship\s+identifier="[^"]+"\s+source="(..)"\s+target="(..)"[^>]*xsi:type="(..)"
    let mut relations: Vec<J> = vec![];
    let mut i = 0;
    while let Some(p) = find_from(&xml, i, "<relationship") {
        let hit = (|| {
            let mut c = p + "<relationship".len();
            let mut vals = vec![];
            for name in ["identifier", "source", "target"] {
                let b = skip_ws(&xml, c);
                if b == c {
                    return None;
                }
                let (v, after) = attr(&xml, b, name)?;
                vals.push(v);
                c = after;
            }
            let (ty, end) = xsi_types(&xml, c).into_iter().next()?;
            Some((vals[1], vals[2], ty, end))
        })();
        let Some((a, b, ty, end)) = hit else {
            i = p + 1;
            continue;
        };
        i = end;
        if let (Some(x), Some(y), Some(k)) = (id_map.get(a), id_map.get(b), r2k.get(ty)) {
            relations.push(J::Arr(vec![J::Str(x.clone()), J::Str(y.clone()), J::Str(k.clone())]));
        }
    }

    let head: &str = match xml.find("<elements") {
        Some(p) => &xml[..p],
        None => {
            let mut cs = xml.char_indices();
            match cs.next_back() {
                Some((p, _)) => &xml[..p],
                None => "",
            }
        }
    };
    let model_props = props_of(head);
    let mut b = Obj::new();
    b.set("format", J::Num(1.0));
    let title = tag(head, "name");
    b.set("title", J::Str(if title.is_empty() { "가져온 보드".into() } else { title }));
    if let Some(x) = model_props.get("archi-board.extra").filter(|v| !v.is_empty()) {
        match json_parse(x) {
            Ok(v) => v.spread_into(&mut b)?,
            Err(e) => eprintln!("archi-board.extra를 읽지 못했다: {}", e),
        }
    }
    let mut bj = J::Obj(b);
    if !bj.get("frames")?.truthy() {
        let mut layers: Vec<String> = vec![];
        for e in &elements {
            let f = e.get("f")?.tos();
            if !layers.contains(&f) {
                layers.push(f);
            }
        }
        let frames = layers
            .iter()
            .map(|f| {
                let mut o = Obj::new();
                o.set("id", J::Str(f.clone()));
                let key = f.replacen("imp_", "", 1);
                o.set("title", J::Str(layer(&key).map(String::from).unwrap_or_else(|| f.clone())));
                o.set("kicker", J::Str("가져온 상자".into()));
                o.set("weight", J::Num(3.0));
                o.set("w", J::Num(1100.0));
                o.set("layout", J::Str("rows".into()));
                J::Obj(o)
            })
            .collect();
        if let J::Obj(o) = &mut bj {
            o.set("frames", J::Arr(frames));
            o.set("sub", J::Str("다른 도구에서 가져온 보드 — 설명 · 이야기 · 판단 차트는 아직 없다".into()));
        }
    }
    let (ne, nr) = (elements.len(), relations.len());
    if let J::Obj(o) = &mut bj {
        o.set("elements", J::Arr(elements));
        o.set("relations", J::Arr(relations));
    }
    drop_files(&mut bj);
    clean_states(&mut bj);
    let bj = clean_ids(bj);
    let text = format!("// archi-board import-archimate로 만든 파일 — 점검: node check.mjs <이 파일>\nwindow.BOARD = {};\n", stringify(&bj, 1).unwrap_or_default());
    std::fs::write(out_file, text).map_err(|e| format!("{}: {}", out_file, e))?;
    println!("가져옴: 상자 {} · 선 {} → {}", ne, nr, out_file);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tag_and_un_like_the_regexes() {
        assert_eq!(tag("<names>x</names><name a=\"1\"> &amp;lt; </name>", "name"), "&lt;");
        assert_eq!(tag("<name>a</name>", "documentation"), "");
        assert_eq!(un("&amp;amp; &#39; &lt"), "&amp; &#39; &lt");
    }

    #[test]
    fn last_xsi_type_wins_like_greedy_regex() {
        let s = r#" xsi:type="A" b="1" xsi:type="B">"#;
        assert_eq!(xsi_types(s, 0)[0].0, "B");
        let s = r#" xsi:type="A" xsi:type="">"#;
        assert_eq!(xsi_types(s, 0)[0].0, "A");
    }
}
