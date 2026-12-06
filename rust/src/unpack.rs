//! `ab unpack` — skills/archi-board/scripts/unpack.mjs와 같은 인자 · 같은 꺼낸 파일(바이트까지) · 같은 끝 번호 · 같은 안내 글.
//!   ab unpack <묶은 html> <나갈 폴더>  →  board-data.js (+ diagrams.js · 글 표 · head.html)
//! html을 실행하지 않고 글자로만 자르므로 보드에 식이 들어 있어도 Node와 같다.
use crate::inline::{swap_ci, trim_end};
use crate::js::js_space;
use crate::npath;

const USAGE: &str = "쓰는 법: node unpack.mjs <묶은 html> <나갈 폴더>";

type Fail = (i32, String);

pub fn run(args: &[String]) -> i32 {
    let src = args.first().map(|s| s.as_str()).unwrap_or("");
    let dir = args.get(1).map(|s| s.as_str()).unwrap_or("");
    if src.is_empty() || dir.is_empty() {
        eprintln!("{}", USAGE);
        return 2;
    }
    match go(src, dir) {
        Ok(m) => {
            println!("{}", m);
            0
        }
        Err((code, m)) => {
            eprintln!("{}", m);
            code
        }
    }
}

fn write(f: &str, s: &str) -> Result<(), Fail> {
    std::fs::write(f, s).map_err(|e| (1, format!("ab: {}: {}", f, e)))
}

/// `s.replace(/<\\\/script/gi, '</script')`
fn unguard(s: &str) -> String {
    swap_ci(s, "<\\/", "</script")
}

/// `/<script>\n?([\s\S]*?)<\/script>/g`의 잡은 글들
fn scripts(html: &str) -> Vec<&str> {
    let mut out = vec![];
    let mut from = 0;
    while let Some(k) = html[from..].find("<script>") {
        let mut s = from + k + 8;
        if html[s..].starts_with('\n') {
            s += 1;
        }
        let Some(e) = html[s..].find("</script>") else { break };
        out.push(&html[s..s + e]);
        from = s + e + 9;
    }
    out
}

/// `/^\s*\/\*@([\w.-]+\.js)\*\/\n?/` — (이름, 잡은 글의 끝)
fn tag(s: &str) -> Option<(&str, usize)> {
    let i = s.len() - s.trim_start_matches(js_space).len();
    let r = s[i..].strip_prefix("/*@")?;
    let n = r.bytes().take_while(|c| c.is_ascii_alphanumeric() || matches!(c, b'_' | b'.' | b'-')).count();
    let name = &r[..n];
    if n < 4 || !name.ends_with(".js") || !r[n..].starts_with("*/") {
        return None;
    }
    let mut end = i + 3 + n + 2;
    if s[end..].starts_with('\n') {
        end += 1;
    }
    Some((name, end))
}

/// `/window\.BOARD\s*=/`
fn assigns_board(s: &str) -> bool {
    let mut from = 0;
    while let Some(k) = s[from..].find("window.BOARD") {
        let i = from + k + 12;
        from = from + k + 1;
        if s[i..].trim_start_matches(js_space).starts_with('=') {
            return true;
        }
    }
    false
}

/// `<!--[\s\S]*?-->`를 모두
fn comments(s: &str) -> Vec<&str> {
    let mut out = vec![];
    let mut from = 0;
    while let Some(k) = s[from..].find("<!--") {
        let a = from + k;
        let Some(e) = s[a + 4..].find("-->") else { break };
        let b = a + 4 + e + 3;
        out.push(&s[a..b]);
        from = b;
    }
    out
}

fn go(src: &str, dir: &str) -> Result<String, Fail> {
    let html = std::fs::read(src).map(|b| String::from_utf8_lossy(&b).into_owned()).map_err(|e| (1, format!("ab: {}: {}", src, e)))?;
    let sc = scripts(&html);
    let Some(data) = sc.iter().find(|s| assigns_board(s) && tag(s).is_none()) else {
        return Err((1, "window.BOARD가 든 <script>를 찾지 못했다 — archi-board로 묶은 파일이 아니다".into()));
    };
    std::fs::create_dir_all(dir).map_err(|e| (1, format!("ab: {}: {}", dir, e)))?;
    // 이미 있는 것이 폴더가 아니면 Node의 mkdirSync도 멈춘다
    if !std::path::Path::new(dir).is_dir() {
        return Err((1, format!("ab: {}: 폴더가 아니다", dir)));
    }
    let data_file = npath::join(&[dir, "board-data.js"]);
    write(&data_file, &format!("{}\n", trim_end(&unguard(data))))?;
    if let Some((s, end)) = sc.iter().find_map(|s| tag(s).filter(|(n, _)| *n == "diagrams.js").map(|(_, e)| (s, e))) {
        write(&npath::join(&[dir, "diagrams.js"]), &format!("{}\n", trim_end(&unguard(&s[end..]))))?;
    }
    let texts: Vec<(&str, &str)> = sc.iter().filter_map(|s| tag(s).filter(|(n, _)| *n != "diagrams.js").map(|(n, e)| (n, &s[e..]))).collect();
    for (name, body) in &texts {
        write(&npath::join(&[dir, name]), &format!("{}\n", trim_end(&unguard(body))))?;
    }
    let after = html.split_once("</title>").map(|(_, r)| r.split_once("</title>").map(|(a, _)| a).unwrap_or(r)).unwrap_or("");
    let before_style = after.split_once("<style>").map(|(a, _)| a).unwrap_or(after);
    let head = comments(before_style);
    if !head.is_empty() {
        write(&npath::join(&[dir, "head.html"]), &format!("{}\n", head.join("\n")))?;
    }
    Ok(format!(
        "꺼냄: {}{}{}",
        data_file,
        if head.is_empty() { String::new() } else { format!(" · 머리 주석 {}개는 head.html", head.len()) },
        if texts.is_empty() { String::new() } else { format!(" · 글 표 {}개", texts.len()) }
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scripts_like_the_regex() {
        assert_eq!(scripts("<script>\na</script><script>b<script>c</script><script>open"), vec!["a", "b<script>c"]);
        assert_eq!(scripts("<script>\n</script>"), vec![""]);
        assert_eq!(scripts("<script src=x></script>"), Vec::<&str>::new());
    }

    #[test]
    fn tag_like_the_regex() {
        assert_eq!(tag(" \n/*@diagrams.js*/\nx"), Some(("diagrams.js", 19)));
        assert_eq!(tag("/*@..js*/z"), Some(("..js", 9)));
        assert_eq!(tag("/*@a b.js*/"), None);
        assert_eq!(tag("/*@x.js */"), None);
        assert_eq!(tag("/*@.js*/"), None);
        assert_eq!(tag("x/*@a.js*/"), None);
    }

    #[test]
    fn board_and_comments() {
        assert!(assigns_board("window.BOARD\t= 1") && assigns_board("window.BOARD == 1") && !assigns_board("window.BOARDS = 1"));
        assert_eq!(comments("<!-- a --><!----><!-->x<!-- open"), vec!["<!-- a -->", "<!---->"]);
        assert_eq!(unguard("<\\/SCRIPT <\\/script"), "</script </script");
    }
}
