//! Node의 `path.join` · `path.resolve` · `path.sep` — 묶기 · 꺼내기가 쓴다.
//! posix는 Node와 글자까지 같다. 윈도우는 드라이브와 `\` · `/`만 따르는 줄인 판이다(UNC 길은 다루지 않는다).

#[cfg(not(windows))]
pub const SEP: char = '/';
#[cfg(windows)]
pub const SEP: char = '\\';
const WIN: bool = cfg!(windows);

fn is_sep(c: char, win: bool) -> bool {
    c == '/' || (win && c == '\\')
}

/// 길 앞의 드라이브(`C:`)와 뿌리(`/`)가 있는지
fn split_root(p: &str, win: bool) -> (&str, bool, &str) {
    let b = p.as_bytes();
    let (dev, rest) = if win && b.len() >= 2 && b[1] == b':' && b[0].is_ascii_alphabetic() { p.split_at(2) } else { ("", p) };
    let abs = rest.chars().next().is_some_and(|c| is_sep(c, win));
    (dev, abs, rest)
}

/// 조각을 줄인다 — 빈 조각과 `.`은 빼고, `..`는 하나 올라간다. 위로 넘을 수 있으면(상대 길) 넘는 `..`는 남긴다
fn segs(rest: &str, above: bool, win: bool) -> Vec<&str> {
    let mut out: Vec<&str> = vec![];
    for s in rest.split(|c| is_sep(c, win)) {
        match s {
            "" | "." => {}
            ".." => {
                if out.last().is_some_and(|l| *l != "..") {
                    out.pop();
                } else if above {
                    out.push("..");
                }
            }
            s => out.push(s),
        }
    }
    out
}

fn normalize_with(p: &str, win: bool) -> String {
    if p.is_empty() {
        return ".".into();
    }
    let sep = if win { "\\" } else { "/" };
    let (dev, abs, rest) = split_root(p, win);
    let trail = p.chars().last().is_some_and(|c| is_sep(c, win));
    let mut s = segs(rest, !abs, win).join(sep);
    if s.is_empty() {
        if abs {
            return format!("{}{}", dev, sep);
        }
        s = if trail { format!(".{}", sep) } else { ".".into() };
        return format!("{}{}", dev, s);
    }
    if trail {
        s.push_str(sep);
    }
    if abs {
        format!("{}{}{}", dev, sep, s)
    } else {
        format!("{}{}", dev, s)
    }
}

/// `path.join(a, b, …)`
pub fn join(parts: &[&str]) -> String {
    join_with(parts, WIN)
}
fn join_with(parts: &[&str], win: bool) -> String {
    let j: Vec<&str> = parts.iter().copied().filter(|s| !s.is_empty()).collect();
    if j.is_empty() {
        return ".".into();
    }
    normalize_with(&j.join(if win { "\\" } else { "/" }), win)
}

/// `path.resolve(a, b, …)` — 상대 길이면 지금 폴더(process.cwd())에서 시작한다
pub fn resolve(parts: &[&str]) -> String {
    let cwd = std::env::current_dir().map(|p| p.to_string_lossy().into_owned()).unwrap_or_default();
    resolve_with(parts, &cwd, WIN)
}
fn resolve_with(parts: &[&str], cwd: &str, win: bool) -> String {
    let sep = if win { "\\" } else { "/" };
    let mut acc = String::new();
    let mut dev = "";
    for p in parts.iter().rev().copied().chain(std::iter::once(cwd)) {
        if p.is_empty() {
            continue;
        }
        let (d, abs, rest) = split_root(p, win);
        if !d.is_empty() {
            if !dev.is_empty() && !d.eq_ignore_ascii_case(dev) {
                continue;
            }
            dev = d;
        }
        acc = if acc.is_empty() { rest.to_string() } else { format!("{}{}{}", rest, sep, acc) };
        if abs {
            break;
        }
    }
    format!("{}{}{}", dev, sep, segs(&acc, false, win).join(sep))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn join_like_node_posix() {
        // node -e 'console.log(path.posix.join(a, b))'로 얻은 값
        let j = |a: &str, b: &str| join_with(&[a, b], false);
        assert_eq!(j("docs/board", "board-data.js"), "docs/board/board-data.js");
        assert_eq!(j("docs/board/", "x.js"), "docs/board/x.js");
        assert_eq!(j("./a b/", "x"), "a b/x");
        assert_eq!(j("a/../a/.", "x"), "a/x");
        assert_eq!(j("a//b", "x"), "a/b/x");
        assert_eq!(j(".", "x"), "x");
        assert_eq!(j("..", "x"), "../x");
        assert_eq!(j("../../a/..", "x"), "../../x");
        assert_eq!(j("/a/../..", "x"), "/x");
        assert_eq!(j("/", "x"), "/x");
        assert_eq!(j("a", ".."), ".");
        assert_eq!(j("a", "../"), "./");
        assert_eq!(j("a", "b/"), "a/b/");
        assert_eq!(join_with(&["", ""], false), ".");
    }

    #[test]
    fn resolve_like_node_posix() {
        let r = |a: &[&str]| resolve_with(a, "/w/d", false);
        assert_eq!(r(&["b", "c.png"]), "/w/d/b/c.png");
        assert_eq!(r(&["b", "../../../../x.png"]), "/x.png");
        assert_eq!(r(&["b", "/abs/y.png"]), "/abs/y.png");
        assert_eq!(r(&["/r/", "./a/./b.png"]), "/r/a/b.png");
        assert_eq!(r(&["/"]), "/");
        assert_eq!(r(&["b/"]), "/w/d/b");
    }

    #[test]
    fn windows_shape() {
        assert_eq!(join_with(&["C:/a/b", "..\\c.js"], true), "C:\\a\\c.js");
        assert_eq!(join_with(&["a\\", "x"], true), "a\\x");
        assert_eq!(resolve_with(&["b", "c.png"], "C:\\w", true), "C:\\w\\b\\c.png");
        assert_eq!(resolve_with(&["D:\\r", "x.png"], "C:\\w", true), "D:\\r\\x.png");
    }
}
