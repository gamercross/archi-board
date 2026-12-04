//! 보드에 든 한국어 글귀를 뽑고, 번역표(`번호<탭>영어`)를 맞춰 보고, 브라우저가 읽는 글 표로 만든다.
//! 번호는 글귀에서 셈한 값이라 보드의 차례가 바뀌어도 같다. 글귀가 한 글자라도 바뀌면 번호도 바뀌어 "안 옮긴 것"으로 잡힌다.
use crate::value::{parse_literals, V};
use std::collections::{HashMap, HashSet};

pub struct Item {
    pub id: String,
    pub at: String,
    pub ko: String,
}

/// 번역표 한 줄. 글은 줄바꿈 · 탭이 풀린 것
pub type Table = Vec<(String, String)>;

pub fn has_hangul(s: &str) -> bool {
    s.chars().any(is_hangul)
}

fn is_hangul(c: char) -> bool {
    matches!(c, '\u{ac00}'..='\u{d7a3}' | '\u{3131}'..='\u{318e}' | '\u{1100}'..='\u{11ff}')
}

/// 글귀의 번호 — FNV-1a를 여섯 글자(36진수)로
pub fn id_of(s: &str) -> String {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for b in s.bytes() {
        h = (h ^ b as u64).wrapping_mul(0x100_0000_01b3);
    }
    h ^= h >> 32;
    let mut out = String::new();
    for _ in 0..6 {
        out.push(b"0123456789abcdefghijklmnopqrstuvwxyz"[(h % 36) as usize] as char);
        h /= 36;
    }
    out
}

fn walk(v: &V, at: &str, seen: &mut HashSet<String>, out: &mut Vec<Item>) {
    match v {
        V::Str(s) if has_hangul(s) => {
            if seen.insert(s.clone()) {
                out.push(Item { id: id_of(s), at: at.to_string(), ko: s.clone() });
            }
        }
        V::Arr(a) => a.iter().enumerate().for_each(|(i, x)| walk(x, &format!("{}[{}]", at, i), seen, out)),
        V::Obj(o) => o.iter().for_each(|(k, x)| walk(x, &if at.is_empty() { k.clone() } else { format!("{}.{}", at, k) }, seen, out)),
        _ => {}
    }
}

/// 파일 글 여럿에서 서로 다른 한국어 글귀를 나온 차례로 모은다
pub fn collect(srcs: &[String]) -> Result<Vec<Item>, String> {
    let (mut seen, mut out) = (HashSet::new(), vec![]);
    for s in srcs {
        for v in parse_literals(s)? {
            walk(&v, "", &mut seen, &mut out);
        }
    }
    let mut ids: HashMap<&str, &str> = HashMap::new();
    for x in &out {
        if let Some(y) = ids.insert(&x.id, &x.ko) {
            return Err(format!("번호 {}가 겹친다: {} / {}", x.id, y, x.ko));
        }
    }
    Ok(out)
}

/// 한 줄에 적으려고 줄바꿈 · 탭을 `\n` · `\t`로
fn esc(s: &str) -> String {
    s.replace('\\', "\\\\").replace('\n', "\\n").replace('\t', "\\t").replace('\r', "\\r")
}

fn unesc(s: &str) -> String {
    let (mut out, mut it) = (String::new(), s.chars());
    while let Some(c) = it.next() {
        if c != '\\' {
            out.push(c);
            continue;
        }
        match it.next() {
            Some('n') => out.push('\n'),
            Some('t') => out.push('\t'),
            Some('r') => out.push('\r'),
            Some(x) => out.push(x),
            None => out.push('\\'),
        }
    }
    out
}

pub fn parse_table(src: &str) -> Result<Table, String> {
    let (mut out, mut seen) = (vec![], HashSet::new());
    for (i, l) in src.lines().enumerate() {
        if l.trim().is_empty() || l.starts_with('#') {
            continue;
        }
        let Some((id, en)) = l.split_once('\t') else {
            return Err(format!("번역표 {}줄: 탭이 없다", i + 1));
        };
        if !seen.insert(id) {
            return Err(format!("번역표 {}줄: 번호 {}가 두 번 나온다", i + 1, id));
        }
        out.push((id.to_string(), unesc(en)));
    }
    Ok(out)
}

/// JS 글로 — `</script>`나 줄 나눔 글자가 들어가도 깨지지 않게
fn js(s: &str) -> String {
    let mut o = String::from("\"");
    for c in s.chars() {
        match c {
            '"' => o.push_str("\\\""),
            '\\' => o.push_str("\\\\"),
            '\n' => o.push_str("\\n"),
            '<' => o.push_str("\\u003c"),
            '\u{2028}' | '\u{2029}' => o.push_str(&format!("\\u{:04x}", c as u32)),
            c if (c as u32) < 0x20 => o.push_str(&format!("\\u{:04x}", c as u32)),
            c => o.push(c),
        }
    }
    o.push('"');
    o
}

/// 옮긴 글이 없는 글귀는 넣지 않는다(화면에는 한국어가 남는다)
pub fn build(items: &[Item], table: &Table, lang: &str) -> String {
    let t: HashMap<&str, &str> = table.iter().map(|(a, b)| (a.as_str(), b.as_str())).collect();
    let rows: Vec<String> = items
        .iter()
        .filter_map(|x| t.get(x.id.as_str()).filter(|e| !e.trim().is_empty()).map(|e| format!("  {}: {}", js(&x.ko), js(e))))
        .collect();
    format!(
        "// 보드 글 표 — ab text build가 만든다. 손으로 고치지 않고 text/{0}.tsv를 고친 뒤 다시 만든다.\nwindow.BOARD_TEXT = window.BOARD_TEXT || {{}};\nwindow.BOARD_TEXT.{0} = {{\n{1}\n}};\n",
        lang,
        rows.join(",\n")
    )
}

/// 글 속의 숫자 (1,000은 1000으로)
fn numbers(s: &str) -> Vec<String> {
    let c: Vec<char> = s.chars().collect();
    let (mut out, mut i) = (vec![], 0);
    while i < c.len() {
        if !c[i].is_ascii_digit() {
            i += 1;
            continue;
        }
        let mut n = String::new();
        while i < c.len() {
            let next = c.get(i + 1).is_some_and(|x| x.is_ascii_digit());
            if c[i].is_ascii_digit() || (c[i] == '.' && next) {
                n.push(c[i]);
            } else if !(c[i] == ',' && next && c.get(i + 3).is_some_and(|x| x.is_ascii_digit())) {
                break;
            }
            i += 1;
        }
        out.push(n);
    }
    out
}

/// 글 속의 코드 · 파일 이름 · 영어 낱말 · `{…}` — 옮겨도 그대로 있어야 하는 것
fn codes(s: &str) -> Vec<String> {
    let mut out = vec![];
    // {…} 자리표
    let mut rest = s;
    while let Some(a) = rest.find('{') {
        let Some(b) = rest[a..].find('}') else { break };
        if !has_hangul(&rest[a..a + b]) {
            out.push(rest[a..=a + b].to_string());
        }
        rest = &rest[a + b + 1..];
    }
    // 글자로 시작하는 ASCII 덩이. 두 글자부터
    for w in s.split(|c: char| !(c.is_ascii_alphanumeric() || "_./-$#@".contains(c))) {
        let w = w.trim_matches(|c: char| ".-/".contains(c));
        if w.len() > 1 && w.chars().any(|c| c.is_ascii_alphabetic()) {
            out.push(w.to_string());
        }
    }
    out
}

/// 옮긴 글에서 사라진 숫자 · 코드
pub fn lost(ko: &str, en: &str) -> Vec<String> {
    let mut have = numbers(en);
    let mut out: Vec<String> = numbers(ko)
        .into_iter()
        .filter(|n| match have.iter().position(|h| h == n) {
            Some(i) => {
                have.swap_remove(i);
                false
            }
            None => true,
        })
        .collect();
    let low = en.to_lowercase();
    out.extend(codes(ko).into_iter().filter(|w| !low.contains(&w.to_lowercase())));
    out
}

#[derive(Default)]
pub struct Report {
    pub missing: Vec<String>,
    pub stale: Vec<String>,
    pub hangul: Vec<String>,
    pub lost: Vec<String>,
}

impl Report {
    pub fn ok(&self) -> bool {
        self.missing.is_empty() && self.stale.is_empty() && self.hangul.is_empty() && self.lost.is_empty()
    }
}

pub fn check(items: &[Item], table: &Table) -> Report {
    let t: HashMap<&str, &str> = table.iter().map(|(a, b)| (a.as_str(), b.as_str())).collect();
    let mut r = Report::default();
    for x in items {
        let Some(en) = t.get(x.id.as_str()).filter(|e| !e.trim().is_empty()) else {
            r.missing.push(format!("{}\t{}\t{}", x.id, x.at, esc(&x.ko)));
            continue;
        };
        if has_hangul(en) {
            r.hangul.push(format!("{}\t{}", x.id, esc(en)));
        }
        let l = lost(&x.ko, en);
        if !l.is_empty() {
            r.lost.push(format!("{}\t{}\t{} → {}", x.id, l.join(" "), esc(&x.ko), esc(en)));
        }
    }
    let ids: HashSet<&str> = items.iter().map(|x| x.id.as_str()).collect();
    r.stale = table.iter().filter(|(id, _)| !ids.contains(id.as_str())).map(|(id, en)| format!("{}\t{}", id, esc(en))).collect();
    r
}

pub fn run(args: &[String]) -> Result<bool, String> {
    let (mut files, mut table, mut out, mut i) = (vec![], None, None, 1);
    while i < args.len() {
        match args[i].as_str() {
            k @ ("--table" | "--out") => {
                let v = args.get(i + 1).ok_or_else(|| format!("{} 뒤에 파일이 와야 한다", k))?;
                *(if k == "--table" { &mut table } else { &mut out }) = Some(v.clone());
                i += 1;
            }
            k if k.starts_with("--") => return Err(format!("모르는 말 {}", k)),
            f => files.push(f.to_string()),
        }
        i += 1;
    }
    if files.is_empty() {
        return Err("보드 파일을 적는다: ab text <list|build|check> <board-data.js> [diagrams.js …]".into());
    }
    let read = |f: &str| std::fs::read_to_string(f).map_err(|e| format!("{}: {}", f, e));
    let srcs = files.iter().map(|f| read(f)).collect::<Result<Vec<_>, _>>()?;
    let items = collect(&srcs)?;
    let load = || parse_table(&read(table.as_deref().ok_or("--table 번역표.tsv를 적는다")?)?);
    match args[0].as_str() {
        "list" => {
            let s: String = items.iter().map(|x| format!("{}\t{}\t{}\n", x.id, x.at, esc(&x.ko))).collect();
            print!("{}", s);
            Ok(true)
        }
        "build" => {
            let t = load()?;
            let lang = std::path::Path::new(table.as_deref().unwrap_or("")).file_stem().and_then(|s| s.to_str()).unwrap_or("en");
            if lang.is_empty() || !lang.chars().all(|c| c.is_ascii_alphabetic()) {
                return Err(format!("번역표 이름은 말 이름이어야 한다(en.tsv): {}", lang));
            }
            let o = out.as_deref().ok_or("--out 만들 파일.js를 적는다")?;
            std::fs::write(o, build(&items, &t, lang)).map_err(|e| format!("{}: {}", o, e))?;
            println!("{} — 글귀 {} / {}", o, items.len() - check(&items, &t).missing.len(), items.len());
            Ok(true)
        }
        "check" => {
            let r = check(&items, &load()?);
            for (n, l) in [("안 옮긴 것", &r.missing), ("옛 글귀", &r.stale), ("한글이 남은 것", &r.hangul), ("숫자 · 코드가 사라진 것", &r.lost)] {
                l.iter().for_each(|x| println!("{}\t{}", n, x));
            }
            println!(
                "글귀 {} — 안 옮긴 것 {} · 옛 글귀 {} · 한글이 남은 것 {} · 숫자나 코드가 사라진 것 {}",
                items.len(),
                r.missing.len(),
                r.stale.len(),
                r.hangul.len(),
                r.lost.len()
            );
            Ok(r.ok())
        }
        k => Err(format!("모르는 말 ab text {} — list · build · check", k)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const DATA: &str = "window.BOARD = {title: '보드', els: [['v', 'a', 'n', '상자 ' + '하나'], ['v', 'b', 'n', '보드']], code: 'plain'};";
    const DIA: &str = "// 머리 {글}\n(function (B) {\n  B.diagrams = Object.assign(B.diagrams || {}, {c: {t: '그림 2장', n: [{n: '줄\\n바꿈'}]}});\n})(window.BOARD = window.BOARD || {});";

    fn items() -> Vec<Item> {
        collect(&[DATA.into(), DIA.into()]).unwrap()
    }

    #[test]
    fn collects_distinct_korean_with_first_path() {
        let got: Vec<(String, String)> = items().into_iter().map(|x| (x.at, x.ko)).collect();
        let want = [("title", "보드"), ("els[0][3]", "상자 하나"), ("c.t", "그림 2장"), ("c.n[0].n", "줄\n바꿈")];
        assert_eq!(got, want.map(|(a, b)| (a.to_string(), b.to_string())));
    }

    #[test]
    fn id_depends_only_on_the_text() {
        let rev = collect(&[DIA.into(), DATA.into()]).unwrap();
        for x in items() {
            assert_eq!(rev.iter().find(|y| y.ko == x.ko).unwrap().id, x.id);
        }
        assert_eq!(id_of("보드").len(), 6);
        assert_ne!(id_of("보드"), id_of("보드 "));
    }

    #[test]
    fn broken_data_is_an_error_not_a_skip() {
        assert!(collect(&["window.BOARD = {a: '가', b: foo()};".into()]).is_err());
    }

    #[test]
    fn check_counts_four_kinds() {
        let it = items();
        let t = vec![
            (it[0].id.clone(), "Board".into()),
            (it[2].id.clone(), "A 그림".into()),
            (it[3].id.clone(), "Line\nbreak".into()),
            ("zzzzzz".into(), "Old".into()),
        ];
        let r = check(&it, &t);
        assert_eq!((r.missing.len(), r.stale.len(), r.hangul.len(), r.lost.len()), (1, 1, 1, 1));
        assert!(!r.ok());
    }

    #[test]
    fn lost_finds_numbers_codes_and_slots() {
        assert_eq!(lost("상자 12개 · board-data.js의 {name}", "Boxes"), ["12", "{name}", "board-data.js", "name"]);
        assert!(lost("FR-1은 1,000자까지, `check.mjs`로 1.5초", "FR-1 allows 1000 characters; check.mjs takes 1.5 s").is_empty());
        assert_eq!(lost("2에서 2까지", "from 2"), ["2"]);
    }

    #[test]
    fn build_round_trips_through_the_reader() {
        let it = items();
        let t = parse_table(&format!("# 머리\n{}\tThe \"board\" </script>\n{}\tLine\\nbreak\n", it[0].id, it[3].id)).unwrap();
        let s = build(&it, &t, "en");
        assert!(s.contains("window.BOARD_TEXT.en = {") && !s.contains("</script"));
        let v = parse_literals(&s).unwrap().pop().unwrap();
        assert_eq!(v.get("보드").s(), "The \"board\" </script>");
        assert_eq!(v.get("줄\n바꿈").s(), "Line\nbreak");
        assert_eq!(v.entries().len(), 2);
    }

    #[test]
    fn table_rejects_twice_and_no_tab() {
        assert!(parse_table("a\tx\na\ty").is_err());
        assert!(parse_table("a x").is_err());
    }
}
