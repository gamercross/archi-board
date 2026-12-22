//! `ab inline` — skills/archi-board/scripts/inline.mjs(+ lib-inline-images.mjs)와 같은 인자 · 같은 html(바이트까지) ·
//! 같은 끝 번호 · 같은 안내 글.
//!   ab inline <보드 폴더> [나갈 파일] [--engine <engine/v1 폴더>]
//! 엔진(board.css · board.js · diagram.js · 길잡이 물범 seal-art.js · seal.js)은 지을 때 넣은 것을 쓴다. `--engine`을 주면 그 폴더의 것을 쓴다 —
//! 플러그인의 엔진이 이 ab보다 새것일 때(SKILL.md는 늘 준다).
//! board-data.js의 `lang` · `texts`는 실행하지 않고 값으로 읽는다(js.rs). Node는 읽다 실패하면 둘 다 없는 것으로 본다.
//! 값이 아닌 식이 있는데 그 글에 `lang` · `texts`(또는 `\u` · `\x` 글자 바꿈)가 보이면, 다르게 묶기보다 멈추고 node inline.mjs를 쓰라고 알린다.
use crate::js::{js_space, parse_board_script, J};
use crate::npath;
use std::path::Path;

const USAGE: &str = "쓰는 법: node inline.mjs <보드 폴더> [나갈 파일]";
const ENGINE: [(&str, &str); 5] = [
    ("board.css", include_str!("../../engine/v1/board.css")),
    ("board.js", include_str!("../../engine/v1/board.js")),
    ("diagram.js", include_str!("../../engine/v1/diagram.js")),
    ("seal-art.js", include_str!("../../engine/v1/seal-art.js")),
    ("seal.js", include_str!("../../engine/v1/seal.js")),
];

const SEAL: [&str; 2] = ["seal-art.js", "seal.js"];

type Fail = (i32, String);

pub fn run(args: &[String]) -> i32 {
    let mut pos: Vec<&str> = vec![];
    let mut engine: Option<&str> = None;
    let mut it = args.iter();
    while let Some(a) = it.next() {
        if a == "--engine" {
            match it.next() {
                Some(e) if !e.is_empty() => engine = Some(e),
                _ => {
                    eprintln!("{}", USAGE);
                    return 2;
                }
            }
        } else {
            pos.push(a);
        }
    }
    let dir = pos.first().copied().unwrap_or("");
    if dir.is_empty() {
        eprintln!("{}", USAGE);
        return 2;
    }
    let out = match pos.get(1) {
        Some(o) if !o.is_empty() => o.to_string(),
        _ => npath::join(&[dir, "board.single.html"]),
    };
    match go(dir, &out, engine) {
        Ok(msg) => {
            println!("{}", msg);
            0
        }
        Err((code, m)) => {
            eprintln!("{}", m);
            code
        }
    }
}

/// `fs.readFileSync(f, 'utf8')` — 깨진 글자는 U+FFFD로
fn read(f: &str) -> Result<String, Fail> {
    std::fs::read(f).map(|b| String::from_utf8_lossy(&b).into_owned()).map_err(|e| (1, format!("ab: {}: {}", f, e)))
}
fn exists(f: &str) -> bool {
    Path::new(f).exists()
}
pub fn trim_end(s: &str) -> &str {
    s.trim_end_matches(js_space)
}

fn engine_file(engine: Option<&str>, name: &str) -> Result<String, Fail> {
    match engine {
        Some(d) => read(&npath::join(&[d, name])),
        None => Ok(ENGINE.iter().find(|(n, _)| *n == name).map(|(_, s)| s.to_string()).unwrap_or_default()),
    }
}

fn go(dir: &str, out: &str, engine: Option<&str>) -> Result<String, Fail> {
    let raw = read(&npath::join(&[dir, "board-data.js"]))?;
    let (data, img_n) = inline_images(&raw, dir)?;
    let title = find_title(&data).unwrap_or_else(|| "archi-board".into());
    let head_file = npath::join(&[dir, "head.html"]);
    let head = if exists(&head_file) { format!("{}\n", trim_end(&read(&head_file)?)) } else { String::new() };
    let dia_file = npath::join(&[dir, "diagrams.js"]);
    let dia_data = if exists(&dia_file) { trim_end(&read(&dia_file)?).to_string() } else { String::new() };
    let has_dia = !dia_data.is_empty() || has_dia_key(&data);
    let mut dia_html = String::new();
    if !dia_data.is_empty() {
        dia_html += &format!("<script>\n/*@diagrams.js*/\n{}\n</script>\n", guard(&dia_data));
    }
    if has_dia {
        dia_html += &format!("<script>\n{}\n</script>\n", guard(&engine_file(engine, "diagram.js")?));
    }
    let (en, vals, guide) = board_meta(&data)?;
    let mut texts: Vec<String> = vec![];
    for v in &vals {
        match v {
            J::Str(t) if text_name(t) && !texts.contains(t) && exists(&npath::join(&[dir, t])) => texts.push(t.clone()),
            // Node는 배열을 글로 바꿔 이름 꼴을 보고, 맞으면 path.join이 TypeError로 멈춘다
            J::Arr(_) if text_name(&v.tos()) => {
                return Err((1, "TypeError [ERR_INVALID_ARG_TYPE]: The \"path\" argument must be of type string. Received an instance of Array".into()))
            }
            _ => {}
        }
    }
    let mut text_html = String::new();
    for t in &texts {
        text_html += &format!("<script>\n/*@{}*/\n{}\n</script>\n", t, guard(trim_end(&read(&npath::join(&[dir, t]))?)));
    }
    // 길잡이 물범 — 그림과 움직임을 돌지 않는 글(type="text/plain")로 넣는다. 보드에 guide: false가 있거나 그 엔진 폴더에 물범 파일이 없으면(옛 엔진) 넣지 않는다
    let has_seal = guide && SEAL.iter().all(|f| engine.map_or(true, |d| exists(&npath::join(&[d, f]))));
    let mut seal_html = String::new();
    if has_seal {
        for f in SEAL {
            seal_html += &format!("<script type=\"text/plain\" data-file=\"engine/v1/{}\">\n{}\n</script>\n", f, guard(&engine_file(engine, f)?));
        }
    }
    let css = engine_file(engine, "board.css")?;
    let js = engine_file(engine, "board.js")?;
    let html = format!(
        "<!doctype html>\n<html lang=\"{}\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>{}</title>\n{}<style>\n{}\n</style>\n</head>\n<body>\n<script>\n{}\n</script>\n{}{}{}<script>\n{}\n</script>\n</body>\n</html>\n",
        if en { "en" } else { "ko" },
        title.replace(['<', '&'], ""),
        head,
        css,
        guard(&data),
        text_html,
        dia_html,
        seal_html,
        guard(&js)
    );
    std::fs::write(out, &html).map_err(|e| (1, format!("ab: {}: {}", out, e)))?;
    // html.length는 UTF-16 칸 수, toFixed(0)은 반올림(.5는 위로)
    let kb = (html.encode_utf16().count() + 512) / 1024;
    Ok(format!(
        "묶음: {} ({}KB{}{}{}{}) — 엔진이 새로 나오면 다시 묶는다",
        out,
        kb,
        if img_n > 0 { format!(" · 사진 {}장", img_n) } else { String::new() },
        if has_dia { " · 다이어그램 그리개" } else { "" },
        if texts.is_empty() { String::new() } else { format!(" · 글 표 {}개", texts.len()) },
        if has_seal { " · 길잡이 물범" } else { "" }
    ))
}

/// `/^[\w.-]+\.js$/`
fn text_name(t: &str) -> bool {
    t.len() >= 4 && t.ends_with(".js") && t.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'_' || c == b'.' || c == b'-')
}

/// `s.replace(/<\/script/gi, '<\\/script')`
pub fn guard(s: &str) -> String {
    swap_ci(s, "</", "<\\/script")
}

/// `앞 + script`(대소문자 무시)를 `to`로 바꾼다
pub fn swap_ci(s: &str, lead: &str, to: &str) -> String {
    let b = s.as_bytes();
    let n = lead.len() + 6;
    let mut out = String::with_capacity(s.len() + 64);
    let (mut i, mut last) = (0, 0);
    while i + n <= b.len() {
        if b[i] == b'<' && &b[i..i + lead.len()] == lead.as_bytes() && b[i + lead.len()..i + n].eq_ignore_ascii_case(b"script") {
            out.push_str(&s[last..i]);
            out.push_str(to);
            i += n;
            last = i;
        } else {
            i += 1;
        }
    }
    out.push_str(&s[last..]);
    out
}

/// 빈칸(`\s*`)을 건너뛴 자리
fn skip_space(d: &str, i: usize) -> usize {
    d.len() - d[i..].trim_start_matches(js_space).len()
}

/// `/["']?title["']?\s*:\s*['"]([^'"]+)['"]/`의 잡은 글
fn find_title(d: &str) -> Option<String> {
    let mut from = 0;
    while let Some(k) = d[from..].find("title") {
        let mut i = from + k + 5;
        from += k + 1;
        if d[i..].starts_with(['\'', '"']) {
            i += 1;
        }
        i = skip_space(d, i);
        if !d[i..].starts_with(':') {
            continue;
        }
        i = skip_space(d, i + 1);
        if !d[i..].starts_with(['\'', '"']) {
            continue;
        }
        i += 1;
        match d[i..].find(['\'', '"']) {
            Some(e) if e > 0 => return Some(d[i..i + e].to_string()),
            _ => continue,
        }
    }
    None
}

/// `/\bdiagrams["']?\s*[:=]/`
fn has_dia_key(d: &str) -> bool {
    let b = d.as_bytes();
    let mut from = 0;
    while let Some(k) = d[from..].find("diagrams") {
        let at = from + k;
        from = at + 1;
        if at > 0 && (b[at - 1].is_ascii_alphanumeric() || b[at - 1] == b'_') {
            continue;
        }
        let mut i = at + 8;
        if d[i..].starts_with(['\'', '"']) {
            i += 1;
        }
        i = skip_space(d, i);
        if d[i..].starts_with([':', '=']) {
            return true;
        }
    }
    false
}

/// `vm.runInNewContext(data, {window})` 뒤의 `B.lang === 'en'`과 `Object.values(Object(B.texts)).flat()`
/// (영어인가, texts의 값들, 길잡이 물범을 넣는가 — `B.guide === false`만 뺀다)
fn board_meta(data: &str) -> Result<(bool, Vec<J>, bool), Fail> {
    let b = match parse_board_script(data) {
        Ok(Some(b)) if b.truthy() => b,
        Ok(_) => J::Undef,
        Err(e) => {
            if ["texts", "lang", "guide", "\\u", "\\x"].iter().any(|w| data.contains(w)) {
                return Err((1, format!("ab: board-data.js {} — ab는 값만 쓴 board-data.js에서 lang · texts · guide를 읽는다. 식이 든 파일은 node inline.mjs를 써요", e)));
            }
            J::Undef // Node도 실행이 실패하면 B = {}
        }
    };
    let J::Obj(o) = &b else { return Ok((false, vec![], true)) };
    let guide = !matches!(o.get("guide"), Some(J::Bool(false)));
    let en = matches!(o.get("lang"), Some(J::Str(s)) if s == "en");
    let vals: Vec<J> = match o.get("texts") {
        Some(J::Obj(t)) => t.entries().into_iter().map(|(_, v)| v.clone()).collect(),
        Some(J::Arr(a)) => a.clone(),
        _ => vec![], // 글 · 수 · null은 이름 꼴이 될 수 없다
    };
    let flat = vals.into_iter().flat_map(|v| match v {
        J::Arr(a) => a,
        v => vec![v],
    });
    Ok((en, flat.collect(), guide))
}

/* ───────── lib-inline-images.mjs ───────── */

const EXTS: [(&str, &str); 6] = [
    ("png", "image/png"),
    ("jpg", "image/jpeg"),
    ("jpeg", "image/jpeg"),
    ("webp", "image/webp"),
    ("gif", "image/gif"),
    ("svg", "image/svg+xml"),
];

fn starts_ci(b: &[u8], w: &str) -> bool {
    b.len() >= w.len() && b[..w.len()].eq_ignore_ascii_case(w.as_bytes())
}

/// 글 끝이 `.png` 같은 사진 꼴이면 (MIME). 점 앞에 한 글자는 있어야 한다
fn pic_ext(rel: &[u8]) -> Option<&'static str> {
    EXTS.iter().find(|(e, _)| rel.len() > e.len() + 1 && rel[rel.len() - e.len() - 1] == b'.' && rel[rel.len() - e.len()..].eq_ignore_ascii_case(e.as_bytes())).map(|(_, m)| *m)
}

/// `/(['"])((?!data:|https?:|\/\/)[^'"\n]+\.(png|jpe?g|webp|gif|svg))\1/gi`를 찾아, 보드 폴더 안에 있는 사진이면 data: 주소로 바꾼다
pub fn inline_images(data: &str, dir: &str) -> Result<(String, usize), Fail> {
    let b = data.as_bytes();
    let root = format!("{}{}", npath::resolve(&[dir]), npath::SEP);
    let (mut bytes, mut n) = (0usize, 0usize);
    let mut out = String::with_capacity(data.len());
    let (mut i, mut last) = (0, 0);
    while i < b.len() {
        let q = b[i];
        if q != b'\'' && q != b'"' {
            i += 1;
            continue;
        }
        let s = i + 1;
        let t = &b[s..];
        if starts_ci(t, "data:") || starts_ci(t, "http:") || starts_ci(t, "https:") || t.starts_with(b"//") {
            i += 1;
            continue;
        }
        let e = s + t.iter().position(|c| matches!(c, b'\'' | b'"' | b'\n')).unwrap_or(t.len());
        let mime = if e < b.len() && b[e] == q { pic_ext(&b[s..e]) } else { None };
        let Some(mime) = mime else {
            i += 1;
            continue;
        };
        let rel = &data[s..e];
        let f = npath::resolve(&[dir, rel]);
        if f.starts_with(&root) && exists(&f) {
            let buf = std::fs::read(&f).map_err(|err| (1, format!("ab: {}: {}", f, err)))?;
            bytes += buf.len();
            n += 1;
            out.push_str(&data[last..i]);
            out.push(q as char);
            out.push_str("data:");
            out.push_str(mime);
            out.push_str(";base64,");
            base64(&buf, &mut out);
            out.push(q as char);
            last = e + 1;
        }
        i = e + 1; // 바꾸지 않아도 찾은 자리 뒤에서 다시 찾는다(정규식 g)
    }
    out.push_str(&data[last..]);
    if bytes > 6 * 1024 * 1024 {
        // (bytes / 1048576).toFixed(1) — 값이 2진수로 정확하니 정수로 반올림한다(.x5는 위로)
        let t = (bytes as u128 * 10 + 524_288) / 1_048_576;
        eprintln!("경고: 사진 {}장이 {}.{}MB — 너무 크면 아티팩트 · 메일에 안 올라간다. 줄여서(webp · 가로 1600px 안팎) 다시 묶는다", n, t / 10, t % 10);
    }
    Ok((out, n))
}

pub fn base64(src: &[u8], out: &mut String) {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for c in src.chunks(3) {
        let v = (c[0] as u32) << 16 | (*c.get(1).unwrap_or(&0) as u32) << 8 | *c.get(2).unwrap_or(&0) as u32;
        out.push(T[(v >> 18) as usize & 63] as char);
        out.push(T[(v >> 12) as usize & 63] as char);
        out.push(if c.len() > 1 { T[(v >> 6) as usize & 63] as char } else { '=' });
        out.push(if c.len() > 2 { T[v as usize & 63] as char } else { '=' });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn base64_like_buffer() {
        let b = |s: &[u8]| {
            let mut o = String::new();
            base64(s, &mut o);
            o
        };
        assert_eq!(b(b""), "");
        assert_eq!(b(b"x"), "eA==");
        assert_eq!(b(b"xy"), "eHk=");
        assert_eq!(b(b"xyz"), "eHl6");
        assert_eq!(b(&[0, 1, 255, 254, 128]), "AAH//oA=");
    }

    #[test]
    fn title_like_the_regex() {
        assert_eq!(find_title("{title: 'a'}").as_deref(), Some("a"));
        assert_eq!(find_title("{\"title\" : \"b c\"}").as_deref(), Some("b c"));
        assert_eq!(find_title("{subtitle: 'x', title: 'y'}").as_deref(), Some("x"));
        assert_eq!(find_title("{title: '', title: 'z'}").as_deref(), Some("z"));
        assert_eq!(find_title("{title: 'open"), None);
        assert_eq!(find_title("{title: 'a\"b'}").as_deref(), Some("a"));
        assert_eq!(find_title("{title\u{3000}:\n'한'}").as_deref(), Some("한"));
        assert_eq!(find_title("{title: x, b: 'y'}"), None);
    }

    #[test]
    fn dia_key_like_the_regex() {
        assert!(has_dia_key("{diagrams: []}"));
        assert!(has_dia_key("{'diagrams' = 1}"));
        assert!(has_dia_key("한diagrams:"));
        assert!(!has_dia_key("{xdiagrams: 1, diagrams_x: 2}"));
        assert!(!has_dia_key("diagrams"));
    }

    #[test]
    fn guard_and_names() {
        assert_eq!(guard("a</SCRIPT>b</script"), "a<\\/script>b<\\/script");
        assert_eq!(guard("</scrip"), "</scrip");
        assert!(text_name("board-text.en.js") && text_name("..js") && !text_name(".js") && !text_name("a b.js") && !text_name("../a.js"));
    }
}
