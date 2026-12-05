//! `ab hook` — skills/archi-board/scripts/board-hook.mjs와 글자까지 같게 움직이는 Claude Code 훅(PostToolUse).
//! 고친 파일을 보드(docs/board/board-data.js)가 근거로 쓰면 "보드도 다시 보라"는 메모를 표준 출력에 JSON으로 낸다.
//! 그 밖의 경우에는 아무것도 내지 않는다. 일을 막지 않는다 — 늘 0으로 끝난다.
//! 같은 세션에서 같은 파일은 한 번만 알린다. 표시 파일은 Node판과 같은 자리 · 같은 이름 · 같은 꼴이라 둘이 이어진다.
use crate::js::{json_parse, quote, stringify, J};
use std::io::Read;

pub fn run() -> i32 {
    let mut raw = Vec::new();
    let _ = std::io::stdin().read_to_end(&mut raw);
    if let Some(out) = note(&String::from_utf8_lossy(&raw)) {
        use std::io::Write;
        let mut o = std::io::stdout();
        let _ = o.write_all(out.as_bytes());
        let _ = o.flush();
    }
    0
}

/// 낼 글. 아무것도 안 내는 경우는 None
fn note(raw: &str) -> Option<String> {
    let inp = json_parse(if raw.is_empty() { "{}" } else { raw }).ok()?;
    let pick = |a: &str, b: &str| inp.get(a).ok().and_then(|x| if x.truthy() { x.get(b).ok() } else { Some(J::Undef) });
    let mut file = pick("tool_input", "file_path")?;
    if !file.truthy() {
        file = pick("tool_response", "filePath")?;
    }
    let env_root = std::env::var("CLAUDE_PROJECT_DIR").unwrap_or_default();
    let root: String = if !env_root.is_empty() {
        env_root
    } else {
        match inp.get("cwd").ok()? {
            J::Str(s) if !s.is_empty() => s,
            c if c.truthy() => return None, // 글이 아닌 cwd — Node는 path.join에서 멈춘다
            _ => cwd()?,
        }
    };
    let file = match file {
        J::Str(s) if !s.is_empty() => s,
        f if !f.truthy() => return None,
        _ => return None, // 글이 아닌 길 — Node는 path.resolve에서 멈춘다
    };
    let board = path_join(&root, "docs/board/board-data.js");
    if !std::path::Path::new(&board).exists() {
        return None;
    }
    let rel = relative(&root, &resolve(&root, &file)?)?;
    if rel.is_empty() || rel.starts_with("..") || rel.starts_with("docs/board/") {
        return None;
    }
    let src = String::from_utf8_lossy(&std::fs::read(&board).ok()?).into_owned();
    let n = src.matches(rel.as_str()).count();
    if n == 0 {
        return None;
    }

    let sid = match inp.get("session_id").ok()? {
        v if v.truthy() => v.tos(),
        _ => "x".into(),
    };
    let sid: String = sid.encode_utf16().filter_map(|u| char::from_u32(u as u32)).filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-').collect();
    let mark = format!("{}/archi-board-hook-{}.json", tmpdir(), sid);
    let seen: J = std::fs::read(&mark).ok().and_then(|b| json_parse(&String::from_utf8_lossy(&b)).ok()).unwrap_or(J::Arr(vec![]));
    let mut list = match seen {
        J::Arr(a) => {
            if a.iter().any(|x| matches!(x, J::Str(s) if *s == rel)) {
                return None;
            }
            a
        }
        // 글이면 includes는 글 찾기, [...글]은 글자(코드 포인트) 하나씩이 된다 (Node와 같게)
        J::Str(s) => {
            if s.contains(rel.as_str()) {
                return None;
            }
            s.chars().map(|c| J::Str(c.to_string())).collect()
        }
        _ => return None, // 객체 · 숫자에는 includes가 없어 Node는 멈춘다
    };
    list.push(J::Str(rel.clone()));
    let _ = std::fs::write(&mark, stringify(&J::Arr(list), 0).unwrap_or_default());

    // 이 파일을 근거로 쓰는 상자 · 객체 id를 같은 줄에서 몇 개 찾아 준다
    let mut ids: Vec<String> = vec![];
    for l in src.split('\n').filter(|l| l.contains(rel.as_str())) {
        if let Some(id) = id_quoted(l).or_else(|| id_key(l)) {
            if !ids.contains(&id) {
                ids.push(id);
            }
        }
    }
    ids.truncate(6);
    let note = format!(
        "archi-board: 고친 파일 {}을 보드(docs/board/board-data.js)가 근거로 쓴다 — {}곳{}. \
         바꾼 동작이 보드와 달라졌으면 그 칸만 고치고, 바뀐 상자에는 ch: '날짜 · 무엇이 바뀜'을 단다. \
         요구가 바뀐 것이면 요구(requirement) 상자를 먼저 고치고 ab impact <요구 id>로 다시 볼 곳을 본다. 끝나면 node check.mjs와 ab drift로 확인한다.",
        rel,
        n,
        if ids.is_empty() { String::new() } else { format!(" ({})", ids.join(", ")) }
    );
    let mut q = String::new();
    quote(&note, &mut q);
    Some(format!("{{\"hookSpecificOutput\":{{\"hookEventName\":\"PostToolUse\",\"additionalContext\":{}}}}}", q))
}

fn word(c: char) -> bool {
    c.is_ascii_alphanumeric() || c == '_'
}

/// `/\bid:\s*'([^']+)'/`
fn id_quoted(l: &str) -> Option<String> {
    let cs: Vec<char> = l.chars().collect();
    for i in 0..cs.len() {
        if cs[i] != 'i' || cs.get(i + 1) != Some(&'d') || cs.get(i + 2) != Some(&':') {
            continue;
        }
        if i > 0 && word(cs[i - 1]) {
            continue;
        }
        let mut j = i + 3;
        while j < cs.len() && crate::js::js_space(cs[j]) {
            j += 1;
        }
        if cs.get(j) != Some(&'\'') {
            continue;
        }
        let st = j + 1;
        if let Some(end) = cs[st..].iter().position(|&c| c == '\'') {
            if end > 0 {
                return Some(cs[st..st + end].iter().collect());
            }
        }
    }
    None
}

/// `/^\s*([A-Za-z_]\w*):\s*\{/`
fn id_key(l: &str) -> Option<String> {
    let t = l.trim_start_matches(crate::js::js_space);
    let first = t.chars().next()?;
    if !(first.is_ascii_alphabetic() || first == '_') {
        return None;
    }
    let end = t.find(|c: char| !word(c)).unwrap_or(t.len());
    let rest = t[end..].strip_prefix(':')?;
    rest.trim_start_matches(crate::js::js_space).starts_with('{').then(|| t[..end].to_string())
}

/// Node의 os.tmpdir()
fn tmpdir() -> String {
    #[cfg(windows)]
    {
        let mut p = ["TEMP", "TMP"].iter().filter_map(|k| std::env::var(k).ok()).find(|v| !v.is_empty()).unwrap_or_else(|| {
            let root = std::env::var("SystemRoot").or_else(|_| std::env::var("windir")).unwrap_or_default();
            format!("{}\\temp", root)
        });
        if p.len() > 1 && p.ends_with('\\') && !p.ends_with(":\\") {
            p.pop();
        }
        p
    }
    #[cfg(not(windows))]
    {
        let mut p = ["TMPDIR", "TMP", "TEMP"].iter().filter_map(|k| std::env::var(k).ok()).find(|v| !v.is_empty()).unwrap_or_else(|| "/tmp".into());
        if p.len() > 1 && p.ends_with('/') {
            p.pop();
        }
        p
    }
}

fn cwd() -> Option<String> {
    std::env::current_dir().ok().map(|p| p.to_string_lossy().into_owned())
}

/* ───────── Node의 path (posix) ───────── */

#[cfg(not(windows))]
fn normalize(abs: &str) -> String {
    let mut out: Vec<&str> = vec![];
    for seg in abs.split('/') {
        match seg {
            "" | "." => {}
            ".." => {
                out.pop();
            }
            s => out.push(s),
        }
    }
    format!("/{}", out.join("/"))
}

#[cfg(not(windows))]
fn resolve(root: &str, file: &str) -> Option<String> {
    let joined = if file.starts_with('/') {
        file.to_string()
    } else if root.starts_with('/') {
        format!("{}/{}", root, file)
    } else {
        format!("{}/{}/{}", cwd()?, root, file)
    };
    Some(normalize(&joined))
}

#[cfg(not(windows))]
fn path_join(a: &str, b: &str) -> String {
    let j = format!("{}/{}", a, b);
    if a.starts_with('/') {
        normalize(&j)
    } else {
        j
    }
}

/// path.relative(from, to) — to는 이미 resolve된 길
#[cfg(not(windows))]
fn relative(from: &str, to: &str) -> Option<String> {
    let from = resolve(from, "")?;
    if from == to {
        return Some(String::new());
    }
    let f: Vec<&str> = from.split('/').filter(|s| !s.is_empty()).collect();
    let t: Vec<&str> = to.split('/').filter(|s| !s.is_empty()).collect();
    let common = f.iter().zip(&t).take_while(|(a, b)| a == b).count();
    let mut parts: Vec<&str> = vec![".."; f.len() - common];
    parts.extend(&t[common..]);
    Some(parts.join("/"))
}

/* ───────── 윈도우 — Node의 path.win32를 줄여 따른다(드라이브 · \ 와 / · 대소문자 무시) ───────── */

#[cfg(windows)]
fn split_win(p: &str) -> (String, Vec<String>) {
    let p = p.replace('/', "\\");
    let (drive, rest) = if p.len() >= 2 && p.as_bytes()[1] == b':' { (p[..2].to_uppercase(), p[2..].to_string()) } else { (String::new(), p) };
    let mut out: Vec<String> = vec![];
    for seg in rest.split('\\') {
        match seg {
            "" | "." => {}
            ".." => {
                out.pop();
            }
            s => out.push(s.to_string()),
        }
    }
    (drive, out)
}
#[cfg(windows)]
fn is_abs_win(p: &str) -> bool {
    let b = p.as_bytes();
    (b.len() >= 3 && b[1] == b':' && (b[2] == b'\\' || b[2] == b'/')) || p.starts_with('\\') || p.starts_with('/')
}
#[cfg(windows)]
fn resolve(root: &str, file: &str) -> Option<String> {
    let joined = if is_abs_win(file) {
        file.to_string()
    } else if is_abs_win(root) {
        format!("{}\\{}", root, file)
    } else {
        format!("{}\\{}\\{}", cwd()?, root, file)
    };
    let (d, segs) = split_win(&joined);
    Some(format!("{}\\{}", d, segs.join("\\")))
}
#[cfg(windows)]
fn path_join(a: &str, b: &str) -> String {
    format!("{}\\{}", a, b.replace('/', "\\"))
}
#[cfg(windows)]
fn relative(from: &str, to: &str) -> Option<String> {
    let (fd, f) = split_win(&resolve(from, "")?);
    let (td, t) = split_win(to);
    if fd != td {
        return Some(to.replace('\\', "/"));
    }
    let common = f.iter().zip(&t).take_while(|(a, b)| a.to_lowercase() == b.to_lowercase()).count();
    let mut parts: Vec<String> = vec!["..".into(); f.len() - common];
    parts.extend(t[common..].iter().cloned());
    Some(parts.join("/"))
}

#[cfg(all(test, not(windows)))]
mod tests {
    use super::*;

    #[test]
    fn relative_like_node() {
        assert_eq!(relative("/a/b", "/a/b/c/d.js").unwrap(), "c/d.js");
        assert_eq!(relative("/a/b", "/a/bc/d.js").unwrap(), "../bc/d.js");
        assert_eq!(relative("/a/b/", "/a/b").unwrap(), "");
        assert_eq!(relative("/", "/x/y").unwrap(), "x/y");
        assert_eq!(resolve("/a/b", "../c/./d//e/").unwrap(), "/a/c/d/e");
        assert_eq!(resolve("/a", "/../x").unwrap(), "/x");
    }

    #[test]
    fn ids_like_the_regexes() {
        assert_eq!(id_quoted("{f: 'a', id: 'ac_core', c: 'x'}").as_deref(), Some("ac_core"));
        assert_eq!(id_quoted("{xid: 'no', id:  'yes'}").as_deref(), Some("yes"));
        assert_eq!(id_quoted("{id: '', id: 'z'}").as_deref(), Some("z"));
        assert_eq!(id_quoted("['a', 'arr_el']"), None);
        assert_eq!(id_key("    store: {n: 1}").as_deref(), Some("store"));
        assert_eq!(id_key("  9x: {"), None);
        assert_eq!(id_key("  a : {"), None);
    }
}
