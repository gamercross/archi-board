//! `ab blocks` — 블록 폴더를 읽어 보드 데이터를 뽑는다. 손으로 그리지 않는다.
//!   ab blocks <블록 폴더> <나갈 폴더> [--title 이름] [--engine 엔진 주소] [--one 한 파일] [--check]
//! 블록 폴더: `덩어리/이름.md` — 파일 하나가 블록 하나. 칸은 `블록 · 한줄 · 상태 · 자리 · 받는것 · 주는것 · 확인 · 채울것 · 기준`.
//! 뽑는 것: 덩어리 = 창, 블록 = 상자, 받는것 · 주는것 = 선(주는 블록 → 받는 블록), 상태 셋(있음 · 채울 것 · 없음) = done · part · todo.
//! 나눠 싣기: `board-data.js`는 처음 받는 요약(덩어리마다 셈 · 덩어리 사이 선의 수)만 담고,
//! 블록은 `chunk/<덩어리>.js`에 덩어리마다 따로 둔다. 블록 하나를 고치면 그 덩어리 파일만 바뀐다(셈이 바뀌면 요약도).
//! 덩어리 파일은 `engine/v2/glance.js`(한눈에 보기) · `engine/v2/chunks.js`(판 보기)가 그 덩어리를 펼칠 때 받는다.
//! 그림: 블록 파일 옆의 `이름.그림.json` — 그 블록을 열면 먼저 보이는 표준 다이어그램(셋까지). 그리는 것은 `engine/v1/diagram.js`다.
use crate::js::{json_parse, quote, stringify, J};
use std::collections::{BTreeMap, HashMap, HashSet};
use std::fmt::Write as _;
use std::path::{Path, PathBuf};

const USAGE: &str = "쓰는 법: ab blocks <블록 폴더> <나갈 폴더> [--title 이름] [--engine 엔진 주소] [--one 한 파일] [--check]
  블록 폴더   덩어리/이름.md — 칸: 블록 · 한줄 · 상태(있음 · 채울 것 · 없음) · 자리 · 받는것 · 주는것 · 확인 · 채울것 · 기준(ab ask가 읽는 커밋)
              덩어리/이름.그림.json — 그 블록의 그림(셋까지): [{이름, 뜻, 까닭, 근거, 잇기, 그림}] 또는 {\"아직\": [종류, 말]}
  나갈 폴더   board-data.js(처음 받는 요약) · chunk/<덩어리>.js(덩어리마다) · index.html(없을 때만)
  --one 파일  덩어리를 모두 펼친 보드 한 파일도 쓴다 (ab check · ab inline에 넣을 때)
  --check     쓰지 않고, 나갈 폴더의 파일이 지금 블록과 같은지만 본다 (다르면 1)";

/// 처음 받는 요약의 한도 (바이트)
pub const FIRST_MAX: usize = 150_000;
const ENGINE: &str = "https://gamercross.github.io/archi-board/engine";
const KEYS: [&str; 9] = ["블록", "한줄", "상태", "자리", "받는것", "주는것", "확인", "채울것", "기준"];
/// 한 띠에 놓는 상자 수
const PER_ROW: usize = 4;
/// 한 블록에 싣는 그림 수
const PEEK: usize = 3;
const PICS_MAX: usize = 3;
/// 그림 파일의 끝 이름 — `자동_저장.md` 옆의 `자동_저장.그림.json`
const PIC_EXT: &str = ".그림.json";
/// 「채울 것」인데 채울것 줄을 하나도 못 읽었을 때 화면에 나오는 말 (「없음」이라고 하지 않는다)
const FILL_LOST: &str = "블록 파일에서 못 읽음";

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum State {
    Done,
    Part,
    Todo,
}

impl State {
    fn parse(s: &str) -> Option<State> {
        Some(match s {
            "있음" => State::Done,
            "채울 것" => State::Part,
            "없음" => State::Todo,
            _ => return None,
        })
    }
    fn s(self) -> &'static str {
        match self {
            State::Done => "done",
            State::Part => "part",
            State::Todo => "todo",
        }
    }
    fn ko(self) -> &'static str {
        match self {
            State::Done => "있음",
            State::Part => "채울 것",
            State::Todo => "없음",
        }
    }
    fn i(self) -> usize {
        self as usize
    }
}

#[derive(Debug)]
pub struct Block {
    pub name: String,  // 덩어리/이름
    pub short: String, // 이름
    pub file: String,  // 덩어리/파일.md
    pub one: String,
    pub state: State,
    pub place: Vec<String>,
    pub from: Vec<String>, // 받는것
    pub to: Vec<String>,   // 주는것
    pub seen: String,
    pub fill: Vec<String>,
    pub base: String, // 기준 — 이 블록을 그린 때의 커밋 (ab ask가 읽는다. 보드에는 싣지 않는다)
    pub id: String,
    pub pics: Vec<Pic>,
    pub later: Option<(String, String)>, // 그림 아직 — (맞을 종류, 말)
}

/// 블록의 그림 한 장 — `이름.그림.json`의 한 칸
#[derive(Debug, Clone)]
pub struct Pic {
    pub name: String,
    pub says: String,                // 뜻 — 그림 아래 한 줄
    pub why: String,                 // 까닭 — 왜 이 종류인가
    pub at: Vec<String>,             // 근거 — 저장소:파일:줄
    pub jump: Vec<(String, String)>, // 잇기 — 마디 id → 블록 이름
    pub spec: String,                // 그리개에 그대로 넘기는 내용 (JSON 한 줄)
}

#[derive(Debug)]
pub struct Chunk {
    pub name: String,
    pub id: String,
    pub blocks: Vec<Block>,
}

/// 뽑은 것: (나갈 폴더 기준 길, 글)
pub struct Out {
    pub files: Vec<(String, String)>,
    pub one: String,
    pub say: String,
    pub first: usize,
}

/// 한글 자모를 글자 마디로 모은다 (NFC 가운데 한글 몫) — 맥의 파일 이름이 풀어 쓴 꼴이어도 같은 이름이 되게
pub fn nfc(s: &str) -> String {
    let mut out: Vec<char> = Vec::with_capacity(s.len());
    for c in s.chars() {
        let u = c as u32;
        if let Some(&p) = out.last() {
            let p = p as u32;
            if (0x1100..=0x1112).contains(&p) && (0x1161..=0x1175).contains(&u) {
                *out.last_mut().unwrap() = char::from_u32(0xAC00 + ((p - 0x1100) * 21 + (u - 0x1161)) * 28).unwrap();
                continue;
            }
            if (0xAC00..=0xD7A3).contains(&p) && (p - 0xAC00) % 28 == 0 && (0x11A8..=0x11C2).contains(&u) {
                *out.last_mut().unwrap() = char::from_u32(p + (u - 0x11A7)).unwrap();
                continue;
            }
        }
        out.push(c);
    }
    out.into_iter().collect()
}

/// 이름 → 바뀌지 않는 id (FNV-1a 64비트의 앞 40비트). 차례가 바뀌어도 같은 블록은 같은 id다
pub fn id_of(prefix: &str, name: &str) -> String {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for b in name.as_bytes() {
        h ^= *b as u64;
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    format!("{}_{:010x}", prefix, h >> 24)
}

fn list(s: &str) -> Vec<String> {
    s.split(',').map(|x| x.trim()).filter(|x| !x.is_empty() && *x != "없음").map(String::from).collect()
}

/// 블록 파일 하나. 잘못은 errs에, 지나쳐도 되는 것은 warns에 쌓는다
pub fn parse_block(chunk: &str, file: &str, text: &str, errs: &mut Vec<String>, warns: &mut Vec<String>) -> Option<Block> {
    // 윈도우 편집기가 맨 앞에 붙이는 표시(BOM)와 줄 끝(CRLF)은 걷어 낸다
    let text = nfc(&text.trim_start_matches('\u{feff}').replace("\r\n", "\n"));
    let mut body = text.as_str();
    if let Some(rest) = body.strip_prefix("---\n") {
        if let Some(e) = rest.find("\n---\n") {
            body = &rest[e + 5..];
        }
    }
    let mut cell: HashMap<&str, String> = HashMap::new();
    let mut fill = vec![];
    let mut filling = false;
    for line in body.lines() {
        if line.trim().is_empty() {
            continue;
        }
        let key = KEYS.iter().find(|k| line.strip_prefix(**k).is_some_and(|r| r.starts_with(':')));
        if let Some(k) = key {
            if cell.contains_key(k) {
                errs.push(format!("{}: 「{}」 칸이 두 번", file, k));
            }
            cell.insert(k, line[k.len() + 1..].trim().to_string());
            filling = *k == "채울것";
        } else if let Some(item) = filling.then(|| fill_item(line)).flatten() {
            fill.push(item.to_string()); // 들여 쓴 줄 · `*` · `+`로 적은 줄도 채울 일이다 — 버리면 화면이 「없음」이라고 말한다
        } else {
            warns.push(format!("{}: 모르는 줄을 건너뛰었다 — {}", file, line.trim()));
        }
    }
    let get = |k: &str| cell.get(k).cloned().unwrap_or_default();
    let name = get("블록");
    if name.is_empty() {
        errs.push(format!("{}: 「블록」 칸이 없다", file));
        return None;
    }
    let Some(short) = name.strip_prefix(chunk).and_then(|r| r.strip_prefix('/')).filter(|r| !r.is_empty()) else {
        errs.push(format!("{}: 블록 이름 「{}」이 덩어리 「{}/」로 시작하지 않는다", file, name, chunk));
        return None;
    };
    let Some(state) = State::parse(&get("상태")) else {
        errs.push(format!("{}: 상태 「{}」 — 있음 · 채울 것 · 없음만 된다", file, get("상태")));
        return None;
    };
    if !get("채울것").is_empty() {
        warns.push(format!("{}: 「채울것:」 줄에 적힌 글은 읽지 않는다 — 다음 줄부터 「- 」로 적는다", file));
    }
    if list(&get("받는것")).contains(&name) || list(&get("주는것")).contains(&name) {
        warns.push(format!("{}: 자기 자신을 받거나 준다고 적혔다 — 그 선은 그리지 않는다", file));
    }
    // 상태와 적힌 것이 어긋나면 알린다 — 화면은 블록 파일 그대로라서, 어긋난 채로 초록(있음)이 되지 않게
    match state {
        State::Part if fill.is_empty() => warns.push(format!("{}: 상태가 「채울 것」인데 채울것 줄을 하나도 못 읽었다 — 화면에 「{}」으로 나온다", file, FILL_LOST)),
        State::Done if get("확인").is_empty() => warns.push(format!("{}: 상태가 「있음」인데 확인 줄이 없다 — 확인한 날과 본 방법을 적는다", file)),
        _ => {}
    }
    if state == State::Done && !fill.is_empty() {
        warns.push(format!("{}: 상태가 「있음」인데 채울것이 {}줄 남아 있다 — 「채울 것」으로 바꾸거나 채울것을 비운다", file, fill.len()));
    }
    Some(Block {
        id: id_of("b", &name),
        short: short.to_string(),
        name,
        file: file.to_string(),
        one: get("한줄"),
        state,
        place: list(&get("자리")),
        from: list(&get("받는것")),
        to: list(&get("주는것")),
        seen: get("확인"),
        fill,
        base: get("기준"),
        pics: vec![],
        later: None,
    })
}

/// 채울것 아래의 한 줄 — `- 일` · `* 일` · `+ 일`, 들여 써도 된다. 일이 아니면 None
fn fill_item(line: &str) -> Option<&str> {
    let t = line.trim_start();
    ["- ", "* ", "+ "].iter().find_map(|p| t.strip_prefix(p)).map(str::trim).filter(|x| !x.is_empty())
}

/// 그림 파일(`이름.그림.json`) — `[{이름, 뜻, 까닭, 근거, 잇기, 그림}, …]` 또는 `{"아직": [종류, 말]}`.
/// 근거가 없는 그림은 싣지 않는다(잘못). 그림의 내용은 그리개에 그대로 넘기므로 여기서는 종류가 적혔는지만 본다
pub fn parse_pics(file: &str, text: &str, errs: &mut Vec<String>) -> (Vec<Pic>, Option<(String, String)>) {
    let v = match json_parse(nfc(text.trim_start_matches('\u{feff}')).trim()) {
        Ok(v) => v,
        Err(e) => {
            errs.push(format!("{}: JSON으로 읽지 못했다 — {}", file, e));
            return (vec![], None);
        }
    };
    let text_of = |o: &J, k: &str| match o.get(k) {
        Ok(J::Str(s)) => s.trim().to_string(),
        _ => String::new(),
    };
    if let J::Obj(_) = v {
        let l = v.get("아직").map(|x| x.arr()).unwrap_or_default();
        return match (l.first(), l.get(1)) {
            (Some(J::Str(t)), Some(J::Str(w))) if l.len() == 2 => (vec![], Some((t.trim().to_string(), w.trim().to_string()))),
            _ => {
                errs.push(format!("{}: 그림이 아직 없으면 {{\"아직\": [\"맞을 종류\", \"말\"]}}로 적는다", file));
                (vec![], None)
            }
        };
    }
    let J::Arr(list) = v else {
        errs.push(format!("{}: 그림 목록([ … ])이나 {{\"아직\": …}}이어야 한다", file));
        return (vec![], None);
    };
    if list.len() > PICS_MAX {
        errs.push(format!("{}: 그림이 {}장이다 — 한 블록에 {}장까지", file, list.len(), PICS_MAX));
    }
    let mut pics = vec![];
    for (i, e) in list.iter().enumerate() {
        let n = i + 1;
        let spec = e.get("그림").unwrap_or(J::Undef);
        if !matches!(spec, J::Obj(_)) || text_of(&spec, "type").is_empty() {
            errs.push(format!("{}: {}째 그림에 「그림」(type이 적힌 내용)이 없다", file, n));
            continue;
        }
        let at: Vec<String> = e.get("근거").map(|x| x.arr()).unwrap_or_default().iter().filter_map(|x| if let J::Str(s) = x { Some(s.trim().to_string()) } else { None }).filter(|s| !s.is_empty()).collect();
        if at.is_empty() {
            errs.push(format!("{}: {}째 그림에 근거(저장소:파일:줄)가 없다 — 근거가 없으면 그리지 않고 {{\"아직\": …}}로 적는다", file, n));
            continue;
        }
        let why = text_of(e, "까닭");
        let mut says = text_of(e, "뜻");
        if says.is_empty() {
            says = why.split_inclusive('.').next().unwrap_or("").trim().to_string(); // 안 적으면 까닭의 첫 문장
        }
        let jump = match e.get("잇기") {
            Ok(J::Obj(o)) => o.entries().into_iter().filter_map(|(k, v)| if let J::Str(s) = v { Some((k.to_string(), s.trim().to_string())) } else { None }).collect(),
            _ => vec![],
        };
        pics.push(Pic { name: text_of(e, "이름"), says, why, at, jump, spec: stringify(&spec, 0).unwrap_or_default() });
    }
    (pics, None)
}

fn sorted_names(dir: &Path, want_dir: bool) -> Result<Vec<(String, PathBuf)>, String> {
    let rd = std::fs::read_dir(dir).map_err(|e| format!("{}: {}", dir.display(), e))?;
    let mut v = vec![];
    for e in rd.flatten() {
        let p = e.path();
        let n = nfc(&e.file_name().to_string_lossy());
        if n.starts_with('.') || n.starts_with('_') || p.is_dir() != want_dir {
            continue;
        }
        if !want_dir && !n.ends_with(".md") {
            continue;
        }
        v.push((n, p));
    }
    v.sort();
    Ok(v)
}

/// 블록 폴더를 읽는다. 덩어리 차례는 `00_목차.md`의 `## 이름` 차례, 거기 없는 덩어리는 이름 차례로 뒤에
pub fn read(dir: &Path, errs: &mut Vec<String>, warns: &mut Vec<String>) -> Result<Vec<Chunk>, String> {
    let mut dirs = sorted_names(dir, true)?;
    if let Ok(index) = std::fs::read_to_string(dir.join("00_목차.md")) {
        let order: Vec<String> = nfc(&index).lines().filter_map(|l| l.strip_prefix("## ")).map(|s| s.trim().to_string()).collect();
        let at = |n: &str| order.iter().position(|o| o == n).unwrap_or(usize::MAX);
        dirs.sort_by(|a, b| at(&a.0).cmp(&at(&b.0)).then(a.0.cmp(&b.0)));
    }
    let mut chunks = vec![];
    for (name, p) in dirs {
        let mut blocks = vec![];
        for (f, fp) in sorted_names(&p, false)? {
            let file = format!("{}/{}", name, f);
            match std::fs::read_to_string(&fp) {
                Ok(t) => {
                    if let Some(mut b) = parse_block(&name, &file, &t, errs, warns) {
                        let pf = fp.with_file_name(format!("{}{}", f.trim_end_matches(".md"), PIC_EXT));
                        let pfile = format!("{}/{}{}", name, f.trim_end_matches(".md"), PIC_EXT);
                        match std::fs::read_to_string(&pf).or_else(|e| pic_file_nfd(&p, &pf).ok_or(e)) {
                            Ok(pt) => (b.pics, b.later) = parse_pics(&pfile, &pt, errs),
                            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
                            Err(e) => errs.push(format!("{}: {}", pfile, e)),
                        }
                        blocks.push(b);
                    }
                }
                Err(e) => errs.push(format!("{}: {}", file, e)),
            }
        }
        // 블록 파일이 없는 그림 파일은 알린다 (이름을 고치다 남은 것)
        if let Ok(rd) = std::fs::read_dir(&p) {
            let mut lone: Vec<String> = rd.flatten().map(|e| nfc(&e.file_name().to_string_lossy())).filter(|n| n.ends_with(PIC_EXT) && !blocks.iter().any(|b: &Block| b.file == format!("{}/{}.md", name, n.trim_end_matches(PIC_EXT)))).collect();
            lone.sort();
            for n in lone {
                warns.push(format!("{}/{}: 짝이 되는 블록 파일이 없다 — 읽지 않았다", name, n));
            }
        }
        if blocks.is_empty() {
            continue; // 블록 파일이 없는 폴더는 덩어리가 아니다
        }
        chunks.push(Chunk { id: id_of("k", &name), name, blocks });
    }
    Ok(chunks)
}

/// 맥의 파일 이름은 풀어 쓴 한글일 수 있다 — 모아 쓴 이름으로 못 찾으면 폴더를 훑어 같은 이름을 찾는다
fn pic_file_nfd(dir: &Path, want: &Path) -> Option<String> {
    let name = nfc(&want.file_name()?.to_string_lossy());
    std::fs::read_dir(dir).ok()?.flatten().find(|e| nfc(&e.file_name().to_string_lossy()) == name).and_then(|e| std::fs::read_to_string(e.path()).ok())
}

/// 주석 한 줄에 넣을 이름 — 줄바꿈 같은 제어 글자를 빈칸으로 (이름이 주석 밖으로 나가 코드가 되지 않게)
fn one_line(s: &str) -> String {
    s.chars().map(|c| if c.is_control() || c == '\u{2028}' || c == '\u{2029}' { ' ' } else { c }).collect()
}

fn q(s: &str) -> String {
    let mut o = String::new();
    quote(s, &mut o);
    o
}

fn q_list(v: &[String]) -> String {
    format!("[{}]", v.iter().map(|s| q(s)).collect::<Vec<_>>().join(", "))
}

/// 덩어리 안의 띠: 받는 것이 없는 블록이 「먼저」, 그것을 받는 블록이 그 아래. 이어진 것이 없는 블록은 「따로」.
/// 돌려주는 것: (블록 차례 번호, 띠 번호) 목록과 띠 이름
fn bands(n: usize, edges: &[(usize, usize)]) -> (Vec<usize>, Vec<String>) {
    let mut level = vec![0usize; n];
    let mut indeg = vec![0usize; n];
    let mut linked = vec![false; n];
    for &(a, b) in edges {
        indeg[b] += 1;
        linked[a] = true;
        linked[b] = true;
    }
    let mut left = indeg.clone();
    let mut done = vec![false; n];
    let mut count = 0;
    while count < n {
        // 들어오는 선이 다 풀린 것부터. 서로 물린 고리는 차례가 앞선 것 하나를 풀어 끊는다
        let next: Vec<usize> = (0..n).filter(|&i| !done[i] && left[i] == 0).collect();
        let next = if next.is_empty() { vec![(0..n).find(|&i| !done[i]).unwrap()] } else { next };
        for i in next {
            done[i] = true;
            count += 1;
            for &(a, b) in edges {
                if a == i && !done[b] {
                    level[b] = level[b].max(level[i] + 1);
                    left[b] = left[b].saturating_sub(1);
                }
            }
        }
    }
    // 층마다 PER_ROW개씩 띠로 나눈다. 아래 층은 위 층에서 받는 블록의 자리 차례로 놓아 선이 덜 엇갈리게 한다
    let top = level.iter().zip(&linked).filter(|(_, l)| **l).map(|(v, _)| *v).max();
    let mut row_of = vec![0usize; n];
    let mut names = vec![];
    let mut pos = vec![0f64; n];
    let put = |ids: Vec<usize>, label: &str, names: &mut Vec<String>, row_of: &mut Vec<usize>, pos: &mut Vec<f64>| {
        for part in ids.chunks(PER_ROW) {
            for (k, &i) in part.iter().enumerate() {
                row_of[i] = names.len();
                pos[i] = k as f64 - (part.len() as f64 - 1.0) / 2.0;
            }
            names.push(label.to_string());
        }
    };
    if let Some(top) = top {
        for l in 0..=top {
            let mut ids: Vec<usize> = (0..n).filter(|&i| linked[i] && level[i] == l).collect();
            if l > 0 {
                let key = |i: usize| -> f64 {
                    let ps: Vec<f64> = edges.iter().filter(|e| e.1 == i && level[e.0] < l).map(|e| pos[e.0]).collect();
                    if ps.is_empty() { 0.0 } else { ps.iter().sum::<f64>() / ps.len() as f64 }
                };
                ids.sort_by(|a, b| key(*a).partial_cmp(&key(*b)).unwrap().then(a.cmp(b)));
            }
            let label = match l {
                0 => "먼저".to_string(),
                1 => "다음".to_string(),
                2 => "그다음".to_string(),
                _ => format!("그다음 {}", l - 1),
            };
            put(ids, &label, &mut names, &mut row_of, &mut pos);
        }
    }
    let alone: Vec<usize> = (0..n).filter(|&i| !linked[i]).collect();
    if !alone.is_empty() {
        put(alone, if top.is_some() { "따로" } else { "블록" }, &mut names, &mut row_of, &mut pos);
    }
    (row_of, names)
}

fn counts(blocks: &[Block]) -> [usize; 3] {
    let mut c = [0; 3];
    for b in blocks {
        c[b.state.i()] += 1;
    }
    c
}

fn count_text(c: [usize; 3]) -> String {
    [State::Done, State::Part, State::Todo].iter().filter(|s| c[s.i()] > 0).map(|s| format!("{} {}", s.ko(), c[s.i()])).collect::<Vec<_>>().join(" · ")
}

fn frame_w(cols: usize) -> usize {
    260 + cols * 290
}

/// 덩어리의 상자 줄들(펼친 모습)
type Parts = (String, Vec<String>, Vec<(String, String, u8)>, Vec<(String, String)>);

/// 그림의 id — 블록 id와 몇째 그림인지로. 블록 이름이 같으면 다시 뽑아도 같다
fn pic_id(block_id: &str, n: usize) -> String {
    format!("d_{}_{}", block_id.trim_start_matches("b_"), n + 1)
}

fn chunk_parts(c: &Chunk, by_name: &HashMap<&str, (usize, usize)>, chunks: &[Chunk], ci: usize) -> Parts {
    let n = c.blocks.len();
    // 이 덩어리의 블록이 적은 선: 받는것 X → (X → 나), 주는것 Y → (나 → Y). 같은 선을 두 블록이 적어도 한 번만
    // 셋째 값: 적힌 곳 — 1 = 주는 블록의 파일, 2 = 받는 블록의 파일, 3 = 둘 다
    let mut links: Vec<(String, String, u8)> = vec![];
    let mut inner: Vec<(usize, usize)> = vec![];
    let mut seen: HashMap<(String, String), usize> = HashMap::new();
    for (bi, b) in c.blocks.iter().enumerate() {
        let pairs = b.from.iter().map(|x| (x.as_str(), true)).chain(b.to.iter().map(|x| (x.as_str(), false)));
        for (other, incoming) in pairs {
            let Some(&(oc, ob)) = by_name.get(other) else { continue };
            if oc == ci && ob == bi {
                continue;
            }
            let oid = chunks[oc].blocks[ob].id.clone();
            let pair = if incoming { (oid, b.id.clone()) } else { (b.id.clone(), oid) };
            let side = if incoming { 2 } else { 1 };
            if let Some(&at) = seen.get(&pair) {
                links[at].2 |= side;
            } else {
                seen.insert(pair.clone(), links.len());
                if oc == ci {
                    inner.push(if incoming { (ob, bi) } else { (bi, ob) });
                }
                links.push((pair.0, pair.1, side));
            }
        }
    }
    let (row_of, names) = bands(n, &inner);
    let widest = (0..names.len()).map(|r| row_of.iter().filter(|x| **x == r).count()).max().unwrap_or(1);
    let cols = widest.clamp(2, PER_ROW);
    let rows = names.iter().enumerate().map(|(i, s)| format!("{}: {}", i, q(s))).collect::<Vec<_>>().join(", ");
    let frame = format!("{{w: {}, cols: {}, rows: {{{}}}}}", frame_w(cols), cols, rows);
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&i| row_of[i]); // 띠 차례로 적는다 (같은 띠 안은 파일 차례)
    let els = order
        .iter()
        .map(|&i| {
            let b = &c.blocks[i];
            let mut rows = vec![format!("[\"확인한 것\", {}]", q(if b.seen.is_empty() { "블록 파일에 확인 줄이 없다" } else { &b.seen }))];
            // 「채울 것」인데 읽은 줄이 없으면 「없음」이라고 하지 않는다 — 블록 파일과 다른 말이 화면에 나오지 않게
            rows.push(match (b.fill.is_empty(), b.state) {
                (true, State::Part) => format!("[\"채울 것\", {}]", q(FILL_LOST)),
                (true, _) => "[\"채울 것\", \"없음\"]".to_string(),
                _ => format!("[\"채울 것\", {}]", q_list(&b.fill)),
            });
            if !b.place.is_empty() {
                rows.push(format!("[\"자리\", {}]", q_list(&b.place)));
            }
            rows.push(format!("[\"블록 파일\", {}]", q(&b.file)));
            // 그림: 열면 먼저 보인다 — dia는 덩어리 파일의 diagrams에 있는 그림의 id, 나머지 칸은 한눈에 보기가 읽는다(뜻 · 까닭 · 근거 · 누르면 갈 블록)
            let mut dia = String::new();
            if !b.pics.is_empty() {
                let items: Vec<String> = b
                    .pics
                    .iter()
                    .enumerate()
                    .map(|(k, p)| {
                        let jump: Vec<String> = p.jump.iter().filter_map(|(node, name)| by_name.get(name.as_str()).map(|&(oc, ob)| format!("{}: {}", q(node), q(&chunks[oc].blocks[ob].id)))).collect();
                        format!(
                            "{{dia: {}{}{}{}, at: {}{}}}",
                            q(&pic_id(&b.id, k)),
                            if p.name.is_empty() { String::new() } else { format!(", n: {}", q(&p.name)) },
                            if p.says.is_empty() { String::new() } else { format!(", cap: {}", q(&p.says)) },
                            if p.why.is_empty() { String::new() } else { format!(", why: {}", q(&p.why)) },
                            q_list(&p.at),
                            if jump.is_empty() { String::new() } else { format!(", jump: {{{}}}", jump.join(", ")) }
                        )
                    })
                    .collect();
                dia = format!(" dia: [{}],", items.join(", "));
            } else if let Some((t, w)) = &b.later {
                dia = format!(" later: [{}, {}],", q(t), q(w));
            }
            format!(
                "{{f: {}, id: {}, t: \"capability\", n: {}, sub: {}, s: {}, row: {}, rep: {{k: {}, p: {},{} table: \"check\", std: \"블록 파일에 적힌 그대로다\", rows: [{}]}}}}",
                q(&c.id),
                q(&b.id),
                q(&b.short),
                q(&b.one),
                q(b.state.s()),
                row_of[i],
                q(&format!("블록 · {}", b.state.ko())),
                q(if b.one.is_empty() { &b.short } else { &b.one }),
                dia,
                rows.join(", ")
            )
        })
        .collect();
    let pics = order.iter().flat_map(|&i| c.blocks[i].pics.iter().enumerate().map(move |(k, p)| (pic_id(&c.blocks[i].id, k), p.spec.clone()))).collect();
    (frame, els, links, pics)
}

/// 블록 폴더 → 요약 · 덩어리 파일 · 한 파일
pub fn build(chunks: &[Chunk], title: &str) -> Result<Out, Vec<String>> {
    let mut errs = vec![];
    let mut by_name: HashMap<&str, (usize, usize)> = HashMap::new();
    let mut ids: HashMap<&str, &str> = HashMap::new();
    for (ci, c) in chunks.iter().enumerate() {
        if let Some(o) = ids.insert(&c.id, &c.name) {
            errs.push(format!("덩어리 「{}」와 「{}」의 id가 겹친다 ({})", o, c.name, c.id));
        }
        for (bi, b) in c.blocks.iter().enumerate() {
            if by_name.insert(&b.name, (ci, bi)).is_some() {
                errs.push(format!("{}: 블록 이름 「{}」이 겹친다", b.file, b.name));
            } else if let Some(o) = ids.insert(&b.id, &b.name) {
                errs.push(format!("{}: 블록 「{}」와 「{}」의 id가 겹친다 ({})", b.file, o, b.name, b.id));
            }
        }
    }
    for c in chunks {
        for b in &c.blocks {
            for (k, v) in [("받는것", &b.from), ("주는것", &b.to)] {
                for x in v {
                    if !by_name.contains_key(x.as_str()) {
                        errs.push(format!("{}: {}의 블록이 없다 — {}", b.file, k, x));
                    }
                }
            }
        }
    }
    for c in chunks {
        for b in &c.blocks {
            for p in &b.pics {
                for (node, name) in &p.jump {
                    if !by_name.contains_key(name.as_str()) {
                        errs.push(format!("{}: 그림의 잇기 「{}」가 가리키는 블록이 없다 — {}", b.file, node, name));
                    }
                }
            }
        }
    }
    if chunks.is_empty() {
        errs.push("블록이 하나도 없다 — 블록 폴더 안에 덩어리 폴더와 .md 파일이 있어야 한다".into());
    }
    if !errs.is_empty() {
        return Err(errs);
    }

    let parts: Vec<_> = chunks.iter().enumerate().map(|(ci, c)| chunk_parts(c, &by_name, chunks, ci)).collect();
    // 덩어리 사이 선은 묶어서 수로: (주는 덩어리, 받는 덩어리) → 줄 수. 같은 선을 양쪽이 적어도 한 번만 센다
    let chunk_of: HashMap<&str, usize> = chunks.iter().enumerate().flat_map(|(ci, c)| c.blocks.iter().map(move |b| (b.id.as_str(), ci))).collect();
    let mut all: HashSet<(&str, &str)> = HashSet::new();
    let mut cross: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for p in &parts {
        for (a, b, _) in &p.2 {
            if all.insert((a, b)) {
                let (ca, cb) = (chunk_of[a.as_str()], chunk_of[b.as_str()]);
                if ca != cb {
                    *cross.entry((ca, cb)).or_default() += 1;
                }
            }
        }
    }
    let total: [usize; 3] = chunks.iter().fold([0; 3], |mut t, c| {
        let x = counts(&c.blocks);
        (0..3).for_each(|i| t[i] += x[i]);
        t
    });
    let n_blocks: usize = chunks.iter().map(|c| c.blocks.len()).sum();
    let n_cross: usize = cross.values().sum();
    let sub = format!("덩어리 {} · 블록 {} — {}", chunks.len(), n_blocks, count_text(total));

    let head = |o: &mut String| {
        let _ = write!(
            o,
            "  format: 1,\n  title: {},\n  sub: {},\n  legend: [\n    \"**블록 보드** 창 하나가 덩어리(폴더) 하나, 상자 하나가 블록(파일) 하나다. 선은 블록 파일의 받는것 · 주는것이고, 주는 블록에서 받는 블록으로 간다. 덩어리 사이의 굵은 선은 그 사이를 건너는 선의 수다.\",\n    \"**상태 셋** 있음은 귀퉁이에 말이 없다(확인한 날과 본 방법이 적힌 블록). 채울 것은 귀퉁이에 「채울 것」, 없음은 「없음」과 점선이다. 상자를 누르면 그림과 확인한 것 · 채울 것이 나온다.\",\n    \"**덩어리 펴기** 처음에는 덩어리마다 셈만 받는다. 셈 상자를 누르면 그 덩어리의 블록을 받아 편다. 누를 때 판은 저절로 움직이지 않는다.\"\n  ],\n  // 귀퉁이와 옆 칸에 나오는 상태 이름 · 누를 때 판을 옮기지 않음 — 엔진(engine/v1/board.js)이 읽는다\n  states: {{done: \"있음\", part: \"채울 것\", todo: \"없음\"}},\n  still: true,\n",
            q(title),
            q(&sub)
        );
    };
    let frame = |c: &Chunk, i: usize, open: Option<&str>| -> String {
        let cnt = count_text(counts(&c.blocks));
        let shape = match open {
            Some(f) => f[1..f.len() - 1].to_string(),
            None => format!("w: {}, cols: 3, rows: {{0: {}}}", frame_w(3), q(&format!("블록 {}", c.blocks.len()))),
        };
        format!(
            "{{id: {}, kicker: {}, title: {}, weight: 3, layout: \"view\", step: \"build\", {}, sub: {}, desc: {}, why: \"폴더 하나가 창 하나다.\"}}",
            q(&c.id),
            q(&format!("덩어리 · {}", i + 1)),
            q(&c.name),
            shape,
            q(&cnt),
            q(&format!("「{}/」 폴더의 블록 {}개", c.name, c.blocks.len()))
        )
    };
    let flows: Vec<String> = cross.iter().map(|((a, b), n)| format!("[{}, {}, {}]", q(&chunks[*a].id), q(&chunks[*b].id), q(&format!("{}줄", n)))).collect();
    let arrange = format!("[[{}]]", chunks.chunks(3).map(|r| format!("[{}]", r.iter().map(|c| q(&c.id)).collect::<Vec<_>>().join(", "))).collect::<Vec<_>>().join(", "));
    let list = |o: &mut String, key: &str, items: &[String]| {
        if items.is_empty() {
            let _ = writeln!(o, "  {}: [],", key);
        } else {
            let _ = writeln!(o, "  {}: [\n    {}\n  ],", key, items.join(",\n    "));
        }
    };

    // ① 처음 받는 요약
    let mut sum = String::from("// ab blocks가 블록 폴더에서 뽑았다 — 손으로 고치지 않는다. 처음 받는 요약: 덩어리마다 셈만 있고, 블록은 chunk/ 아래 덩어리 파일에 있다.\nwindow.BOARD = {\n");
    head(&mut sum);
    list(&mut sum, "frames", &chunks.iter().enumerate().map(|(i, c)| frame(c, i, None)).collect::<Vec<_>>());
    let mut stubs = vec![];
    for c in chunks {
        let cnt = counts(&c.blocks);
        for s in [State::Done, State::Part, State::Todo] {
            if cnt[s.i()] > 0 {
                stubs.push(format!(
                    "{{f: {}, id: {}, t: \"capability\", n: {}, sub: \"눌러서 펴기\", row: 0, count: {}, d: {}}}",
                    q(&c.id),
                    q(&format!("{}_{}", c.id, s.s())),
                    q(&format!("{} {}", s.ko(), cnt[s.i()])),
                    q(s.s()),
                    q(&format!("블록 {}개 가운데 {}개", c.blocks.len(), cnt[s.i()]))
                ));
            }
        }
    }
    list(&mut sum, "elements", &stubs);
    sum.push_str("  relations: [],\n");
    list(&mut sum, "flows", &flows);
    let _ = writeln!(sum, "  arrange: {},", arrange);
    let of: Vec<String> = chunks.iter().map(|c| format!("{}: {}", c.id, q(&format!("{}.js", c.name)))).collect();
    // 한눈에 보기의 카드: 셈 [있음, 채울 것, 없음] · 남은 블록 셋까지 [상태, 이름] (채울 것 먼저)
    let cards: Vec<String> = chunks
        .iter()
        .map(|c| {
            let n = counts(&c.blocks);
            let peek: Vec<String> = [State::Part, State::Todo].iter().flat_map(|s| c.blocks.iter().filter(move |b| b.state == *s)).take(PEEK).map(|b| format!("[{}, {}]", q(b.state.s()), q(&b.short))).collect();
            format!("{}: {{n: [{}, {}, {}], peek: [{}]}}", c.id, n[0], n[1], n[2], peek.join(", "))
        })
        .collect();
    // 블록의 확인 줄 맨 앞 날짜 가운데 가장 늦은 날 — 머리 한 줄에 보인다
    let is_day = |s: &str| s.len() == 10 && s.bytes().enumerate().all(|(i, c)| if i == 4 || i == 7 { c == b'-' } else { c.is_ascii_digit() });
    let day = chunks.iter().flat_map(|c| c.blocks.iter()).filter_map(|b| b.seen.get(..10).filter(|d| is_day(d))).max().map(|d| format!(",\n    date: {}", q(d))).unwrap_or_default();
    let lines: Vec<String> = cross.iter().map(|((a, b), n)| format!("[{}, {}, {}]", q(&chunks[*a].id), q(&chunks[*b].id), n)).collect();
    let _ = write!(
        sum,
        "  // 나눠 싣기 — engine/v2/glance.js · chunks.js가 읽는다: 덩어리를 펼 때 dir 아래 그 파일만 받는다\n  chunks: {{\n    v: 1, dir: \"chunk\", done: \"done\", narrow: {{per: 2, w: {}}},\n    of: {{\n      {}\n    }},\n    // 한눈에 보기의 카드가 쓴다 — n: [있음, 채울 것, 없음] 수 · peek: 남은 블록 셋까지 · lines: [주는 덩어리, 받는 덩어리, 블록 선의 수]\n    cards: {{\n      {}\n    }},\n    lines: [{}]{}\n  }}\n}};\n",
        frame_w(2),
        of.join(",\n      "),
        cards.join(",\n      "),
        lines.join(", "),
        day
    );

    // ② 덩어리 파일
    let mut files = vec![("board-data.js".to_string(), sum)];
    let dia_lines = |pics: &[(String, String)]| pics.iter().map(|(id, spec)| format!("{}: {}", q(id), spec)).collect::<Vec<_>>();
    for (c, (fr, els, links, pics)) in chunks.iter().zip(&parts) {
        let mut s = format!("// ab blocks — 덩어리 「{}」. 블록 파일에서 뽑았다, 손으로 고치지 않는다.\n(window.BOARD_CHUNK = window.BOARD_CHUNK || {{}})[{}] = {{\n  frame: {},\n", one_line(&c.name), q(&c.id), fr);
        list(&mut s, "elements", els);
        let here: HashSet<&str> = c.blocks.iter().map(|b| b.id.as_str()).collect();
        let ls: Vec<String> = links.iter().map(|(a, b, w)| if *w != 3 && here.contains(a.as_str()) && here.contains(b.as_str()) { format!("[{}, {}, \"\", {}]", q(a), q(b), w) } else { format!("[{}, {}]", q(a), q(b)) }).collect();
        // 그림이 없는 덩어리의 파일은 전과 글자까지 같다 — diagrams 칸은 그림이 있을 때만 붙는다
        let tail = if pics.is_empty() { String::new() } else { format!(",\n  // 블록의 그림 — engine/v1/diagram.js가 그린다. 상자의 rep.dia가 가리킨다\n  diagrams: {{\n    {}\n  }}", dia_lines(pics).join(",\n    ")) };
        if ls.is_empty() {
            let _ = write!(s, "  links: []{}\n}};\n", tail);
        } else {
            let _ = write!(s, "  links: [\n    {}\n  ]{}\n}};\n", ls.join(",\n    "), tail);
        }
        files.push((format!("chunk/{}.js", c.name), s));
    }

    // ③ 모두 편 한 파일 — chunks.js가 모두 펴서 합친 것과 같은 보드
    let mut one = String::from("// ab blocks --one — 덩어리를 모두 편 보드 한 파일. 손으로 고치지 않는다.\nwindow.BOARD = {\n");
    head(&mut one);
    list(&mut one, "frames", &chunks.iter().enumerate().map(|(i, c)| frame(c, i, Some(&parts[i].0))).collect::<Vec<_>>());
    list(&mut one, "elements", &parts.iter().flat_map(|p| p.1.iter().cloned()).collect::<Vec<_>>());
    let mut seen = HashSet::new();
    let rels: Vec<String> = parts.iter().flat_map(|p| p.2.iter()).filter(|l| seen.insert((l.0.as_str(), l.1.as_str()))).map(|(a, b, _)| format!("[{}, {}, \"flow\"]", q(a), q(b))).collect();
    list(&mut one, "relations", &rels);
    list(&mut one, "flows", &flows);
    let all_pics: Vec<(String, String)> = parts.iter().flat_map(|p| p.3.iter().cloned()).collect();
    if all_pics.is_empty() {
        let _ = write!(one, "  arrange: {}\n}};\n", arrange);
    } else {
        let _ = write!(one, "  arrange: {},\n  diagrams: {{\n    {}\n  }}\n}};\n", arrange, dia_lines(&all_pics).join(",\n    "));
    }

    let first = files[0].1.len();
    let big = files[1..].iter().max_by_key(|f| f.1.len()).map(|f| format!(" · 가장 큰 덩어리 파일 {} {}바이트", f.0, f.1.len())).unwrap_or_default();
    let say = format!(
        "덩어리 {} · 블록 {} ({}) · 선 {} (덩어리 사이 {})\n처음 받는 요약 board-data.js {}바이트 ({}까지){}",
        chunks.len(),
        n_blocks,
        count_text(total),
        all.len(),
        n_cross,
        first,
        FIRST_MAX,
        big
    );
    Ok(Out { files, one, say, first })
}

fn page(title: &str, engine: &str) -> String {
    let t = title.replace('&', "&amp;").replace('<', "&lt;");
    let e = engine.trim_end_matches('/').replace('"', "%22");
    format!(
        "<!doctype html>\n<html lang=\"ko\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>{t}</title>\n<link rel=\"icon\" href=\"data:,\">\n</head>\n<body>\n<!-- board-data.js는 처음 받는 요약이다. glance.js가 한눈에 보기(카드)를 열고, 덩어리 파일(chunk/)은 그 카드를 열 때 받는다. 주소에 ?view=board를 붙이면 판 보기(v1 엔진)로 연다. -->\n<script src=\"board-data.js\"></script>\n<script src=\"{e}/v2/glance.js\"></script>\n</body>\n</html>\n"
    )
}

pub fn run(args: &[String]) -> i32 {
    let mut pos = vec![];
    let (mut title, mut engine, mut one, mut check) = (String::new(), ENGINE.to_string(), None, false);
    let mut i = 0;
    while i < args.len() {
        let a = args[i].as_str();
        let mut val = || {
            i += 1;
            args.get(i).cloned()
        };
        match a {
            "--check" => check = true,
            "--title" | "--engine" | "--one" => {
                let Some(v) = val() else {
                    eprintln!("{}", USAGE);
                    return 2;
                };
                match a {
                    "--title" => title = v,
                    "--engine" => engine = v,
                    _ => one = Some(v),
                }
            }
            _ if a.starts_with("--") => {
                eprintln!("{}", USAGE);
                return 2;
            }
            _ => pos.push(args[i].clone()),
        }
        i += 1;
    }
    if pos.len() != 2 {
        eprintln!("{}", USAGE);
        return 2;
    }
    let (src, out) = (PathBuf::from(&pos[0]), PathBuf::from(&pos[1]));
    let (mut errs, mut warns) = (vec![], vec![]);
    let chunks = match read(&src, &mut errs, &mut warns) {
        Ok(c) => c,
        Err(e) => {
            eprintln!("읽지 못했다: {}", e);
            return 1;
        }
    };
    if title.is_empty() {
        title = "블록 보드".to_string();
    }
    let built = if errs.is_empty() { build(&chunks, &title) } else { Err(errs) };
    for w in &warns {
        println!("경고 · {}", w);
    }
    let built = match built {
        Ok(b) => b,
        Err(errs) => {
            for e in &errs {
                eprintln!("잘못 · {}", e);
            }
            eprintln!("잘못 {}건 — 아무것도 쓰지 않았다", errs.len());
            return 1;
        }
    };
    println!("{}", built.say);
    let over = built.first > FIRST_MAX;
    if over {
        eprintln!("잘못 · 처음 받는 요약이 {}바이트를 넘었다", FIRST_MAX);
    }
    let same = |p: &Path, s: &str| std::fs::read(p).map(|b| b == s.as_bytes()).unwrap_or(false);
    if check {
        let diff: Vec<&str> = built.files.iter().filter(|(f, s)| !same(&out.join(f), s)).map(|(f, _)| f.as_str()).collect();
        if diff.is_empty() && !over {
            println!("같다 — 파일 {}개가 지금 블록과 같다", built.files.len());
            return 0;
        }
        for f in &diff {
            eprintln!("다름 · {}", f);
        }
        return 1;
    }
    let put = |p: &Path, s: &str| -> Result<bool, String> {
        if same(p, s) {
            return Ok(false);
        }
        if let Some(d) = p.parent() {
            std::fs::create_dir_all(d).map_err(|e| format!("{}: {}", d.display(), e))?;
        }
        std::fs::write(p, s).map_err(|e| format!("{}: {}", p.display(), e))?;
        Ok(true)
    };
    let mut wrote = vec![];
    let mut go = || -> Result<(), String> {
        for (f, s) in &built.files {
            if put(&out.join(f), s)? {
                wrote.push(f.clone());
            }
        }
        let html = out.join("index.html");
        if !html.exists() && put(&html, &page(&title, &engine))? {
            wrote.push("index.html".into());
        }
        if let Some(o) = &one {
            if put(Path::new(o), &built.one)? {
                wrote.push(o.clone());
            }
        }
        Ok(())
    };
    if let Err(e) = go() {
        eprintln!("쓰지 못했다: {}", e);
        return 1;
    }
    if wrote.is_empty() {
        println!("바뀐 파일 없음");
    } else {
        println!("쓴 파일 {} — {}", wrote.len(), wrote.join(" · "));
    }
    // 블록 폴더에서 사라진 덩어리의 파일은 지우지 않고 알리기만 한다
    let keep: HashSet<&str> = built.files.iter().map(|f| f.0.as_str()).collect();
    if let Ok(old) = sorted_names_any(&out.join("chunk")) {
        let stale: Vec<String> = old.into_iter().map(|n| format!("chunk/{}", n)).filter(|n| n.ends_with(".js") && !keep.contains(n.as_str())).collect();
        if !stale.is_empty() {
            println!("경고 · 블록 폴더에 없는 덩어리의 파일이 남아 있다(지우지 않았다) — {}", stale.join(" · "));
        }
    }
    if over { 1 } else { 0 }
}

fn sorted_names_any(dir: &Path) -> Result<Vec<String>, String> {
    let mut v: Vec<String> = std::fs::read_dir(dir).map_err(|e| e.to_string())?.flatten().map(|e| nfc(&e.file_name().to_string_lossy())).collect();
    v.sort();
    Ok(v)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn block(chunk: &str, file: &str, text: &str) -> (Option<Block>, Vec<String>, Vec<String>) {
        let (mut e, mut w) = (vec![], vec![]);
        let b = parse_block(chunk, file, text, &mut e, &mut w);
        (b, e, w)
    }

    #[test]
    fn parses_a_block_file() {
        let t = "---\n제목: \"블록\"\n---\n블록: 쓰기/자동 저장\n한줄: 쓰는 동안 저절로\n상태: 채울 것\n자리: web/save.js, web/save.css\n받는것: 쓰기/빠른 메모\n주는것: 없음\n확인: 2026-12-02 시험 통과\n채울것:\n- 끊겼다 이어질 때 다시 보내기\n- 저장 표시 글자\n";
        let (b, e, w) = block("쓰기", "쓰기/자동_저장.md", t);
        let b = b.unwrap();
        assert!(e.is_empty() && w.is_empty(), "{:?} {:?}", e, w);
        assert_eq!((b.short.as_str(), b.state, b.one.as_str()), ("자동 저장", State::Part, "쓰는 동안 저절로"));
        assert_eq!(b.place, ["web/save.js", "web/save.css"]);
        assert_eq!(b.from, ["쓰기/빠른 메모"]);
        assert!(b.to.is_empty());
        assert_eq!(b.fill.len(), 2);
        assert_eq!(b.id, id_of("b", "쓰기/자동 저장"));
    }

    #[test]
    fn reads_a_windows_file_and_warns_about_a_self_link() {
        let t = "\u{feff}블록: 가/하나\r\n한줄: 줄\r\n상태: 있음\r\n자리: a.md\r\n받는것: 가/하나\r\n주는것: 없음\r\n확인: 봤다\r\n";
        let (b, e, w) = block("가", "가/하나.md", t);
        assert!(e.is_empty(), "{:?}", e);
        assert_eq!(b.unwrap().name, "가/하나");
        assert_eq!(w.len(), 1, "{:?}", w);
        assert!(w[0].contains("자기 자신"));
    }

    #[test]
    fn rejects_what_would_break_the_board() {
        assert!(block("쓰기", "f.md", "한줄: 이름 없음\n상태: 있음\n").1[0].contains("「블록」 칸이 없다"));
        assert!(block("쓰기", "f.md", "블록: 찾기/낱말\n상태: 있음\n").1[0].contains("덩어리 「쓰기/」로 시작하지"));
        assert!(block("쓰기", "f.md", "블록: 쓰기/낱말\n상태: 일부\n").1[0].contains("있음 · 채울 것 · 없음만"));
        assert!(block("쓰기", "f.md", "블록: 쓰기/낱말\n블록: 쓰기/낱말\n상태: 있음\n").1[0].contains("두 번"));
        // 모르는 줄은 잘못이 아니라 경고
        let (b, e, w) = block("쓰기", "f.md", "블록: 쓰기/낱말\n상태: 있음\n확인: 2026-01-01 봄\n아무 말\n");
        assert!(b.is_some() && e.is_empty() && w.len() == 1);
    }

    #[test]
    fn reads_fill_lines_however_they_are_written_and_warns_when_state_and_lines_disagree() {
        // 들여 쓴 줄 · 별표 · 더하기표로 적은 채울 일도 읽는다
        let (b, e, w) = block("쓰기", "f.md", "블록: 쓰기/낱말\n상태: 채울 것\n채울것:\n  - 들여쓴 일\n* 별표 일\n\t+ 더하기 일\n- 그냥 일\n");
        assert!(e.is_empty() && w.is_empty(), "{:?} {:?}", e, w);
        assert_eq!(b.unwrap().fill, ["들여쓴 일", "별표 일", "더하기 일", "그냥 일"]);
        // 「채울 것」인데 채울 일이 0줄 → 경고, 화면에는 「없음」이 아니라 못 읽었다고 나온다
        let (b, _, w) = block("쓰기", "f.md", "블록: 쓰기/낱말\n상태: 채울 것\n");
        assert!(w.iter().any(|x| x.contains("채울것")), "{:?}", w);
        let c = Chunk { id: id_of("k", "쓰기"), name: "쓰기".into(), blocks: vec![b.unwrap()] };
        assert!(build(&[c], "시험").unwrap().files[1].1.contains(&format!("[\"채울 것\", \"{}\"]", FILL_LOST)));
        // 「있음」인데 확인 줄이 없다 · 「있음」인데 채울 일이 남았다 → 경고 둘
        let (_, e, w) = block("쓰기", "f.md", "블록: 쓰기/낱말\n상태: 있음\n채울것:\n- 남은 일\n");
        assert!(e.is_empty() && w.len() == 2, "{:?}", w);
    }

    #[test]
    fn a_picture_file_beside_a_block() {
        let mut e = vec![];
        let (pics, later) = parse_pics("쓰기/낱말.그림.json", r#"[{"이름": "차례", "까닭": "차례를 묻는 블록이라 액티비티. 둘째 문장.", "근거": ["app:a.js:1-9"], "잇기": {"n1": "쓰기/다른"}, "그림": {"type": "activity", "nodes": []}}]"#, &mut e);
        assert!(e.is_empty() && later.is_none(), "{:?}", e);
        assert_eq!((pics.len(), pics[0].name.as_str(), pics[0].says.as_str(), pics[0].jump.len()), (1, "차례", "차례를 묻는 블록이라 액티비티.", 1));
        assert!(pics[0].spec.contains("\"type\":\"activity\""));
        // 그림 대신 「아직」: 맞을 종류와 까닭
        let (pics, later) = parse_pics("f", r#"{"아직": ["state", "상태가 아직 정해지지 않았다"]}"#, &mut e);
        assert!(pics.is_empty() && later == Some(("state".into(), "상태가 아직 정해지지 않았다".into())) && e.is_empty(), "{:?}", e);
        // 근거가 없거나 · 종류가 없거나 · 넷 이상이면 잘못
        let one = r#"{"까닭": "까닭", "근거": ["a:1"], "그림": {"type": "state"}}"#;
        for bad in [r#"[{"까닭": "까닭", "그림": {"type": "state"}}]"#.to_string(), r#"[{"까닭": "까닭", "근거": ["a:1"], "그림": {}}]"#.to_string(), format!("[{0},{0},{0},{0}]", one), "글".to_string()] {
            let mut e = vec![];
            parse_pics("f", &bad, &mut e);
            assert!(!e.is_empty(), "{}", bad);
        }
    }

    #[test]
    fn the_summary_carries_what_the_cards_show() {
        let mut cs = vec![chunk("가", &[("감", "있음", "없음", "가/곶, 나/배"), ("곶", "채울 것", "없음", "없음"), ("귤", "없음", "없음", "없음"), ("깨", "채울 것", "없음", "없음"), ("꿀", "없음", "없음", "없음")]), chunk("나", &[("배", "있음", "없음", "없음")])];
        cs[0].blocks[1].later = Some(("state".into(), "아직 없다".into()));
        let o = build(&cs, "시험").unwrap();
        let sum = &o.files[0].1;
        // 카드: 셈과 남은 블록 셋까지(채울 것 먼저) · 덩어리 사이 선의 수 · 상태 이름 · 판 안 옮김
        assert!(sum.contains("{n: [1, 2, 2], peek: [[\"part\", \"곶\"], [\"part\", \"깨\"], [\"todo\", \"귤\"]]}"), "{}", sum);
        assert!(sum.contains(&format!("lines: [[\"{}\", \"{}\", 1]]", cs[0].id, cs[1].id)));
        assert!(sum.contains("states: {done: \"있음\", part: \"채울 것\", todo: \"없음\"}") && sum.contains("still: true"));
        assert!(sum.contains("date: \"2026-01-01\""), "{}", sum);
        assert!(!sum.contains("일부") && !sum.contains("아직"));
        // 덩어리 안에서 한쪽 파일에만 적힌 선은 적힌 쪽(1 = 주는 블록)을 달고, 덩어리 사이 선은 달지 않는다
        let a = &o.files[1].1;
        assert!(a.contains(&format!("[\"{}\", \"{}\", \"\", 1]", cs[0].blocks[0].id, cs[0].blocks[1].id)), "{}", a);
        assert!(a.contains(&format!("[\"{}\", \"{}\"]", cs[0].blocks[0].id, cs[1].blocks[0].id)));
        assert!(a.contains("later: [\"state\", \"아직 없다\"]") && !a.contains("diagrams:"));
        // 쪽은 요약과 glance.js만 부른다
        let page = page("시험", "../engine");
        assert!(page.contains("<script src=\"board-data.js\"></script>\n<script src=\"../engine/v2/glance.js\"></script>") && !page.contains("board.js"));
    }

    #[test]
    fn composes_hangul_so_mac_file_names_match() {
        let apart = "\u{1109}\u{1173}\u{11AB}\u{1100}\u{1175}"; // ㅅㅡㄴ ㄱㅣ → 슨기
        assert_eq!(nfc(apart), "슨기");
        assert_eq!(nfc("쓰기 abc"), "쓰기 abc");
        assert_eq!(id_of("k", &nfc(apart)), id_of("k", "슨기"));
    }

    fn chunk(name: &str, blocks: &[(&str, &str, &str, &str)]) -> Chunk {
        let (mut e, mut w) = (vec![], vec![]);
        let bs = blocks
            .iter()
            .map(|(n, st, from, to)| {
                let t = format!("블록: {}/{}\n한줄: {}\n상태: {}\n받는것: {}\n주는것: {}\n확인: 2026-01-01 봄\n", name, n, n, st, from, to);
                parse_block(name, &format!("{}/{}.md", name, n), &t, &mut e, &mut w).unwrap()
            })
            .collect();
        assert!(e.is_empty(), "{:?}", e);
        Chunk { id: id_of("k", name), name: name.into(), blocks: bs }
    }

    #[test]
    fn splits_into_a_summary_and_one_file_per_chunk() {
        let cs = vec![
            chunk("가", &[("감", "있음", "없음", "가/배, 나/밤"), ("배", "채울 것", "가/감", "없음")]),
            chunk("나", &[("밤", "없음", "가/감", "없음"), ("잣", "있음", "없음", "없음")]),
        ];
        let o = build(&cs, "시험").unwrap();
        let names: Vec<&str> = o.files.iter().map(|f| f.0.as_str()).collect();
        assert_eq!(names, ["board-data.js", "chunk/가.js", "chunk/나.js"]);
        let sum = &o.files[0].1;
        // 요약에는 블록 이름이 없고 셈과 묶은 선만 있다
        assert!(sum.contains("덩어리 2 · 블록 4 — 있음 2 · 채울 것 1 · 없음 1") && !sum.contains("감") && sum.contains("\"1줄\""), "{}", sum);
        // 같은 선을 양쪽 블록이 적어도 한 번만 센다: 가/감 → 나/밤
        assert_eq!(sum.matches("줄\"").count(), 1);
        let ga = &o.files[1].1;
        assert!(ga.contains("rows: {0: \"먼저\", 1: \"다음\"}") && ga.contains("\"블록 · 채울 것\""), "{}", ga);
        // 모두 편 한 파일: 선은 한 번씩 · 덩어리 안 선 하나 + 건너는 선 하나
        assert_eq!(o.one.matches("\"flow\"]").count(), 2);
        assert!(o.first < FIRST_MAX);
    }

    #[test]
    fn editing_one_block_touches_only_its_chunk_file() {
        let a = vec![chunk("가", &[("하나", "있음", "없음", "가/둘"), ("둘", "채울 것", "없음", "없음")]), chunk("나", &[("셋", "있음", "가/하나", "없음")])];
        let mut b = vec![chunk("가", &[("하나", "있음", "없음", "가/둘"), ("둘", "채울 것", "없음", "없음")]), chunk("나", &[("셋", "있음", "가/하나", "없음")])];
        b[0].blocks[1].fill.push("새로 채울 것".into());
        let (x, y) = (build(&a, "시험").unwrap(), build(&b, "시험").unwrap());
        let changed: Vec<&str> = x.files.iter().zip(&y.files).filter(|(p, q)| p.1 != q.1).map(|(p, _)| p.0.as_str()).collect();
        assert_eq!(changed, ["chunk/가.js"]);
        // 상태가 바뀌면 셈이 달라져 요약도 바뀐다. 다른 덩어리 파일은 그대로다
        b[0].blocks[1].state = State::Done;
        let y = build(&b, "시험").unwrap();
        let changed: Vec<&str> = x.files.iter().zip(&y.files).filter(|(p, q)| p.1 != q.1).map(|(p, _)| p.0.as_str()).collect();
        assert_eq!(changed, ["board-data.js", "chunk/가.js"]);
    }

    #[test]
    fn rings_and_unknown_links() {
        // 서로 주고받는 고리도 멈추지 않고 띠가 나온다
        let (rows, names) = bands(3, &[(0, 1), (1, 0), (1, 2)]);
        assert_eq!(rows.len(), 3);
        assert!(names.len() >= 2);
        // 이어진 것이 없으면 한 띠에 넷씩
        let (rows, names) = bands(6, &[]);
        assert_eq!((rows, names), (vec![0, 0, 0, 0, 1, 1], vec!["블록".to_string(), "블록".to_string()]));
        let cs = vec![chunk("가", &[("하나", "있음", "가/없는 것", "없음")])];
        assert!(build(&cs, "시험").err().unwrap()[0].contains("받는것의 블록이 없다"));
        let cs = vec![chunk("가", &[("하나", "있음", "없음", "없음"), ("하나", "있음", "없음", "없음")])];
        assert!(build(&cs, "시험").err().unwrap()[0].contains("겹친다"));
    }

    #[test]
    fn a_folder_name_cannot_leave_its_comment_line() {
        // 이름에 줄바꿈이 있어도 덩어리 파일의 첫 줄(주석) 밖으로 나가지 않는다 — 글은 모두 따옴표 안에 있다
        let mut cs = vec![chunk("가", &[("감", "있음", "없음", "없음")])];
        cs[0].name = "가\nalert(1)//".into();
        let o = build(&cs, "시험").unwrap();
        let file = &o.files[1].1;
        assert!(file.lines().next().unwrap().contains("가 alert(1)//"));
        assert!(file.lines().nth(1).unwrap().starts_with("(window.BOARD_CHUNK"));
        assert!(!file.lines().any(|l| l.starts_with("alert")));
    }
}
