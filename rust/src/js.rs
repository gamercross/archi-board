//! JS 값을 Node와 글자까지 같게 다룬다 — `JSON.parse` · `JSON.stringify` · `String()` · 숫자 글 · 열쇠 차례,
//! 그리고 값만 쓴 board-data.js(`window.BOARD = {…}`)를 실행 없이 읽는 엄격한 파서.
//! value.rs는 너그럽게 읽어 점검에 쓰고, 이 파일은 옛 Node 도구와 같은 결과 파일을 써야 하는 명령(hook · export · import)이 쓴다.
//! 값이 아닌 식(함수 · 변수 · 빈 칸 `[a,,b]` · `${}` · 홀로 선 서로게이트)을 만나면 다르게 읽기보다 잘못으로 멈춘다.

#[derive(Clone, Debug, PartialEq)]
pub enum J {
    Undef,
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<J>),
    Obj(Obj),
}

/// JS 객체 — 같은 열쇠는 처음 자리에 값만 바꾸고, 꺼낼 때는 정수 열쇠가 먼저(작은 수부터) 온다.
#[derive(Clone, Debug, PartialEq, Default)]
pub struct Obj {
    v: Vec<(String, J)>,
}

fn index_key(k: &str) -> Option<u64> {
    let b = k.as_bytes();
    if b.is_empty() || b.len() > 10 || !b.iter().all(|c| c.is_ascii_digit()) || (b[0] == b'0' && b.len() > 1) {
        return None;
    }
    let n: u64 = k.parse().ok()?;
    (n <= 4_294_967_294).then_some(n)
}

impl Obj {
    pub fn new() -> Self {
        Obj { v: vec![] }
    }
    pub fn set(&mut self, k: &str, val: J) {
        match self.v.iter_mut().find(|(kk, _)| kk == k) {
            Some(e) => e.1 = val,
            None => self.v.push((k.to_string(), val)),
        }
    }
    /// `delete o[k]` — 있었으면 true
    pub fn remove(&mut self, k: &str) -> bool {
        let n = self.v.len();
        self.v.retain(|(kk, _)| kk != k);
        self.v.len() < n
    }
    pub fn get(&self, k: &str) -> Option<&J> {
        self.v.iter().find(|(kk, _)| kk == k).map(|(_, v)| v)
    }
    /// `Object.keys` 차례
    pub fn entries(&self) -> Vec<(&str, &J)> {
        let mut idx: Vec<(u64, &str, &J)> = vec![];
        let mut rest = vec![];
        for (k, v) in &self.v {
            match index_key(k) {
                Some(n) => idx.push((n, k, v)),
                None => rest.push((k.as_str(), v)),
            }
        }
        idx.sort_by_key(|x| x.0);
        idx.into_iter().map(|(_, k, v)| (k, v)).chain(rest).collect()
    }
}

pub type R<T> = Result<T, String>;

/// 글을 UTF-16 한 칸씩 — `'글'[i]` · 펼치기(`...'글'`)가 쓴다. 서로게이트 반쪽이 나오면 다룰 수 없어 멈춘다.
fn utf16_units(s: &str) -> R<Vec<String>> {
    let mut out = vec![];
    for c in s.chars() {
        if c.len_utf16() == 2 {
            return Err("글자 하나를 반으로 나누는 자리(서로게이트)는 다루지 않는다".into());
        }
        out.push(c.to_string());
    }
    Ok(out)
}

impl J {
    pub fn truthy(&self) -> bool {
        match self {
            J::Undef | J::Null => false,
            J::Bool(b) => *b,
            J::Num(n) => !(*n == 0.0 || n.is_nan()),
            J::Str(s) => !s.is_empty(),
            _ => true,
        }
    }
    /// `String(v)` · 템플릿 글 `${v}` · 속성 열쇠
    pub fn tos(&self) -> String {
        match self {
            J::Undef => "undefined".into(),
            J::Null => "null".into(),
            J::Bool(b) => b.to_string(),
            J::Num(n) => num_str(*n),
            J::Str(s) => s.clone(),
            J::Arr(a) => a.iter().map(|x| if matches!(x, J::Undef | J::Null) { String::new() } else { x.tos() }).collect::<Vec<_>>().join(","),
            J::Obj(_) => "[object Object]".into(),
        }
    }
    /// `v[k]` — undefined · null에서 읽으면 Node처럼 TypeError
    pub fn get(&self, k: &str) -> R<J> {
        Ok(match self {
            J::Undef | J::Null => return Err(format!("TypeError: Cannot read properties of {} (reading '{}')", self.tos(), k)),
            J::Obj(o) => o.get(k).cloned().unwrap_or(J::Undef),
            J::Arr(a) => match index_key(k) {
                Some(i) => a.get(i as usize).cloned().unwrap_or(J::Undef),
                None if k == "length" => J::Num(a.len() as f64),
                None => J::Undef,
            },
            J::Str(s) => match index_key(k) {
                Some(i) => utf16_units(s)?.get(i as usize).cloned().map(J::Str).unwrap_or(J::Undef),
                None if k == "length" => J::Num(s.encode_utf16().count() as f64),
                None => J::Undef,
            },
            _ => J::Undef,
        })
    }
    /// `Object.keys(v)`
    pub fn keys(&self) -> R<Vec<String>> {
        Ok(match self {
            J::Undef | J::Null => return Err("TypeError: Cannot convert undefined or null to object".into()),
            J::Obj(o) => o.entries().into_iter().map(|(k, _)| k.to_string()).collect(),
            J::Arr(a) => (0..a.len()).map(|i| i.to_string()).collect(),
            J::Str(s) => (0..utf16_units(s)?.len()).map(|i| i.to_string()).collect(),
            _ => vec![],
        })
    }
    /// `{...v}` · `Object.assign(o, v)`에서 옮겨지는 칸
    pub fn spread_into(&self, o: &mut Obj) -> R<()> {
        match self {
            J::Obj(src) => src.entries().into_iter().for_each(|(k, v)| o.set(k, v.clone())),
            J::Arr(a) => a.iter().enumerate().for_each(|(i, v)| o.set(&i.to_string(), v.clone())),
            J::Str(s) => utf16_units(s)?.into_iter().enumerate().for_each(|(i, c)| o.set(&i.to_string(), J::Str(c))),
            _ => {}
        }
        Ok(())
    }
    pub fn arr(&self) -> Vec<J> {
        match self {
            J::Arr(a) => a.clone(),
            _ => vec![],
        }
    }
}

/// `===` (NaN은 자기와도 다르다, 객체는 같은 것이 아니면 다르다 — 여기서는 늘 다르다고 본다)
pub fn strict_eq(a: &J, b: &J) -> bool {
    match (a, b) {
        (J::Undef, J::Undef) | (J::Null, J::Null) => true,
        (J::Bool(x), J::Bool(y)) => x == y,
        (J::Num(x), J::Num(y)) => x == y,
        (J::Str(x), J::Str(y)) => x == y,
        _ => false,
    }
}
/// `Set.has` · `includes` (SameValueZero — NaN끼리는 같다)
pub fn same_zero(a: &J, b: &J) -> bool {
    match (a, b) {
        (J::Num(x), J::Num(y)) if x.is_nan() && y.is_nan() => true,
        _ => strict_eq(a, b),
    }
}

/// JS의 `Number.prototype.toString()` — 가장 짧게 되돌아오는 자릿수 + JS의 지수 규칙
pub fn num_str(n: f64) -> String {
    if n.is_nan() {
        return "NaN".into();
    }
    if n.is_infinite() {
        return if n > 0.0 { "Infinity".into() } else { "-Infinity".into() };
    }
    if n == 0.0 {
        return "0".into();
    }
    let e = format!("{:e}", n.abs());
    let (m, x) = e.split_once('e').unwrap();
    let digits: String = m.chars().filter(|c| *c != '.').collect();
    let k = digits.len() as i32;
    let p: i32 = x.parse::<i32>().unwrap() + 1;
    let body = if k <= p && p <= 21 {
        format!("{}{}", digits, "0".repeat((p - k) as usize))
    } else if 0 < p && p <= 21 {
        format!("{}.{}", &digits[..p as usize], &digits[p as usize..])
    } else if -6 < p && p <= 0 {
        format!("0.{}{}", "0".repeat((-p) as usize), digits)
    } else {
        let ex = p - 1;
        let sign = if ex < 0 { '-' } else { '+' };
        if k == 1 {
            format!("{}e{}{}", digits, sign, ex.abs())
        } else {
            format!("{}.{}e{}{}", &digits[..1], &digits[1..], sign, ex.abs())
        }
    };
    if n < 0.0 {
        format!("-{}", body)
    } else {
        body
    }
}

/// JSON.stringify의 글 따옴표
pub fn quote(s: &str, out: &mut String) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\u{8}' => out.push_str("\\b"),
            '\u{c}' => out.push_str("\\f"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
}

/// `JSON.stringify(v, null, gap)` — 맨 위가 undefined면 None
pub fn stringify(v: &J, gap: usize) -> Option<String> {
    let mut out = String::new();
    if ser(v, &" ".repeat(gap), "", &mut out) {
        Some(out)
    } else {
        None
    }
}

fn ser(v: &J, gap: &str, ind: &str, out: &mut String) -> bool {
    match v {
        J::Undef => return false,
        J::Null => out.push_str("null"),
        J::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        J::Num(n) => out.push_str(&if n.is_finite() { num_str(*n) } else { "null".into() }),
        J::Str(s) => quote(s, out),
        J::Arr(a) => {
            if a.is_empty() {
                out.push_str("[]");
                return true;
            }
            let inner = format!("{}{}", ind, gap);
            out.push('[');
            for (i, x) in a.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                if !gap.is_empty() {
                    out.push('\n');
                    out.push_str(&inner);
                }
                if !ser(x, gap, &inner, out) {
                    out.push_str("null");
                }
            }
            if !gap.is_empty() {
                out.push('\n');
                out.push_str(ind);
            }
            out.push(']');
        }
        J::Obj(o) => {
            let inner = format!("{}{}", ind, gap);
            let mut any = false;
            out.push('{');
            for (k, x) in o.entries() {
                if matches!(x, J::Undef) {
                    continue;
                }
                if any {
                    out.push(',');
                }
                any = true;
                if !gap.is_empty() {
                    out.push('\n');
                    out.push_str(&inner);
                }
                quote(k, out);
                out.push(':');
                if !gap.is_empty() {
                    out.push(' ');
                }
                ser(x, gap, &inner, out);
            }
            if any && !gap.is_empty() {
                out.push('\n');
                out.push_str(ind);
            }
            out.push('}');
        }
    }
    true
}

/// JS가 빈칸으로 보는 글자 (`\s`, `trim`)
pub fn js_space(c: char) -> bool {
    matches!(c, '\t' | '\n' | '\u{b}' | '\u{c}' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'..='\u{200a}' | '\u{2028}' | '\u{2029}' | '\u{202f}' | '\u{205f}' | '\u{3000}' | '\u{feff}')
}
pub fn js_trim(s: &str) -> &str {
    s.trim_matches(js_space)
}
fn line_end(c: char) -> bool {
    matches!(c, '\n' | '\r' | '\u{2028}' | '\u{2029}')
}

/* ───────── JSON.parse (엄격) ───────── */

pub fn json_parse(s: &str) -> R<J> {
    let c: Vec<char> = s.chars().collect();
    let mut p = Jp { c: &c, i: 0 };
    p.ws();
    let v = p.value(0)?;
    p.ws();
    if p.i < c.len() {
        return Err(format!("Unexpected non-whitespace character after JSON at position {}", p.i));
    }
    Ok(v)
}

struct Jp<'a> {
    c: &'a [char],
    i: usize,
}
impl<'a> Jp<'a> {
    fn ws(&mut self) {
        while matches!(self.c.get(self.i), Some(' ' | '\t' | '\n' | '\r')) {
            self.i += 1;
        }
    }
    fn bad<T>(&self) -> R<T> {
        match self.c.get(self.i) {
            None => Err("Unexpected end of JSON input".into()),
            Some(ch) => Err(format!("Unexpected token '{}' at position {}", ch, self.i)),
        }
    }
    fn lit(&mut self, w: &str, v: J) -> R<J> {
        for ch in w.chars() {
            if self.c.get(self.i) != Some(&ch) {
                return self.bad();
            }
            self.i += 1;
        }
        Ok(v)
    }
    fn value(&mut self, depth: usize) -> R<J> {
        if depth > 2000 {
            return Err("JSON이 너무 깊다".into());
        }
        match self.c.get(self.i) {
            Some('{') => {
                self.i += 1;
                let mut o = Obj::new();
                self.ws();
                if self.c.get(self.i) == Some(&'}') {
                    self.i += 1;
                    return Ok(J::Obj(o));
                }
                loop {
                    self.ws();
                    if self.c.get(self.i) != Some(&'"') {
                        return self.bad();
                    }
                    let k = self.string()?;
                    self.ws();
                    if self.c.get(self.i) != Some(&':') {
                        return self.bad();
                    }
                    self.i += 1;
                    self.ws();
                    let v = self.value(depth + 1)?;
                    o.set(&k, v);
                    self.ws();
                    match self.c.get(self.i) {
                        Some(',') => self.i += 1,
                        Some('}') => {
                            self.i += 1;
                            return Ok(J::Obj(o));
                        }
                        _ => return self.bad(),
                    }
                }
            }
            Some('[') => {
                self.i += 1;
                let mut a = vec![];
                self.ws();
                if self.c.get(self.i) == Some(&']') {
                    self.i += 1;
                    return Ok(J::Arr(a));
                }
                loop {
                    self.ws();
                    a.push(self.value(depth + 1)?);
                    self.ws();
                    match self.c.get(self.i) {
                        Some(',') => self.i += 1,
                        Some(']') => {
                            self.i += 1;
                            return Ok(J::Arr(a));
                        }
                        _ => return self.bad(),
                    }
                }
            }
            Some('"') => Ok(J::Str(self.string()?)),
            Some('t') => self.lit("true", J::Bool(true)),
            Some('f') => self.lit("false", J::Bool(false)),
            Some('n') => self.lit("null", J::Null),
            Some(ch) if *ch == '-' || ch.is_ascii_digit() => {
                let st = self.i;
                if self.c[self.i] == '-' {
                    self.i += 1;
                }
                let digits = |p: &mut Self| {
                    let s = p.i;
                    while p.c.get(p.i).is_some_and(|c| c.is_ascii_digit()) {
                        p.i += 1;
                    }
                    p.i - s
                };
                match self.c.get(self.i) {
                    Some('0') => self.i += 1,
                    Some(c) if c.is_ascii_digit() => {
                        digits(self);
                    }
                    _ => return self.bad(),
                }
                if self.c.get(self.i) == Some(&'.') {
                    self.i += 1;
                    if digits(self) == 0 {
                        return self.bad();
                    }
                }
                if matches!(self.c.get(self.i), Some('e' | 'E')) {
                    self.i += 1;
                    if matches!(self.c.get(self.i), Some('+' | '-')) {
                        self.i += 1;
                    }
                    if digits(self) == 0 {
                        return self.bad();
                    }
                }
                let t: String = self.c[st..self.i].iter().collect();
                Ok(J::Num(t.parse::<f64>().map_err(|e| e.to_string())?))
            }
            _ => self.bad(),
        }
    }
    fn hex4(&mut self) -> R<u32> {
        let mut n = 0;
        for _ in 0..4 {
            match self.c.get(self.i).and_then(|c| c.to_digit(16)) {
                Some(d) => n = n * 16 + d,
                None => return self.bad(),
            }
            self.i += 1;
        }
        Ok(n)
    }
    fn string(&mut self) -> R<String> {
        self.i += 1;
        let mut s = String::new();
        loop {
            match self.c.get(self.i) {
                None => return self.bad(),
                Some('"') => {
                    self.i += 1;
                    return Ok(s);
                }
                Some('\\') => {
                    self.i += 1;
                    let e = self.c.get(self.i).copied();
                    self.i += 1;
                    match e {
                        Some('"') => s.push('"'),
                        Some('\\') => s.push('\\'),
                        Some('/') => s.push('/'),
                        Some('b') => s.push('\u{8}'),
                        Some('f') => s.push('\u{c}'),
                        Some('n') => s.push('\n'),
                        Some('r') => s.push('\r'),
                        Some('t') => s.push('\t'),
                        Some('u') => {
                            let h = self.hex4()?;
                            if (0xd800..0xdc00).contains(&h) && self.c.get(self.i) == Some(&'\\') && self.c.get(self.i + 1) == Some(&'u') {
                                let save = self.i;
                                self.i += 2;
                                let l = self.hex4()?;
                                if (0xdc00..0xe000).contains(&l) {
                                    s.push(char::from_u32(0x10000 + ((h - 0xd800) << 10) + (l - 0xdc00)).unwrap());
                                    continue;
                                }
                                self.i = save;
                            }
                            match char::from_u32(h) {
                                Some(ch) => s.push(ch),
                                None => return Err("홀로 선 서로게이트(\\ud800 ~ \\udfff)는 다루지 않는다".into()),
                            }
                        }
                        _ => {
                            self.i -= 1;
                            return self.bad();
                        }
                    }
                }
                Some(ch) if (*ch as u32) < 0x20 => return self.bad(),
                Some(ch) => {
                    s.push(*ch);
                    self.i += 1;
                }
            }
        }
    }
}

/* ───────── 값만 쓴 JS 파일 (board-data.js) ───────── */

/// `window.BOARD = …` 문장을 차례로 읽어 마지막 값을 준다. 대입이 없으면 None.
pub fn parse_board_script(src: &str) -> R<Option<J>> {
    let c: Vec<char> = src.chars().collect();
    let mut p = Sp { c: &c, i: 0 };
    let mut board = None;
    loop {
        p.ws()?;
        match p.peek() {
            None => return Ok(board),
            Some(';') => p.i += 1,
            _ => {
                for w in ["window", ".", "BOARD"] {
                    p.ws()?;
                    if !p.eat(w) {
                        return p.err("`window.BOARD = 값` 말고 다른 문장이 있다");
                    }
                }
                if p.ident_char_at(p.i) {
                    return p.err("`window.BOARD = 값` 말고 다른 문장이 있다");
                }
                p.ws()?;
                if !p.eat("=") || p.peek() == Some('=') {
                    return p.err("`window.BOARD` 뒤에 = 이 와야 한다");
                }
                board = Some(p.expr()?);
                p.ws()?;
                match p.peek() {
                    None | Some(';') => {}
                    _ => return p.err("값 뒤에 ; 이 와야 한다"),
                }
            }
        }
    }
}

/// 글 안 `at`(글자 자리)에서 값 하나를 읽는다 — 엔진의 `const TYPES = {…}` 같은 표
pub fn parse_value_at(src: &str, at_byte: usize) -> R<J> {
    let c: Vec<char> = src.chars().collect();
    let i = src[..at_byte].chars().count();
    let mut p = Sp { c: &c, i };
    p.expr()
}

struct Sp<'a> {
    c: &'a [char],
    i: usize,
}

impl<'a> Sp<'a> {
    fn peek(&self) -> Option<char> {
        self.c.get(self.i).copied()
    }
    fn at(&self, k: usize) -> Option<char> {
        self.c.get(self.i + k).copied()
    }
    fn err<T>(&self, m: &str) -> R<T> {
        let line = self.c[..self.i.min(self.c.len())].iter().filter(|&&c| c == '\n').count() + 1;
        Err(format!("{}줄: {}", line, m))
    }
    fn eat(&mut self, w: &str) -> bool {
        let n = w.chars().count();
        if self.c.len() >= self.i + n && self.c[self.i..self.i + n].iter().copied().eq(w.chars()) {
            self.i += n;
            true
        } else {
            false
        }
    }
    fn ident_char_at(&self, i: usize) -> bool {
        self.c.get(i).is_some_and(|c| c.is_alphanumeric() || *c == '_' || *c == '$' || *c == '\u{200c}' || *c == '\u{200d}')
    }
    fn ws(&mut self) -> R<()> {
        loop {
            match self.peek() {
                Some(c) if js_space(c) => self.i += 1,
                Some('/') if self.at(1) == Some('/') => {
                    while self.peek().is_some_and(|c| !line_end(c)) {
                        self.i += 1;
                    }
                }
                Some('/') if self.at(1) == Some('*') => {
                    self.i += 2;
                    loop {
                        match self.peek() {
                            None => return self.err("/* 주석이 닫히지 않았다"),
                            Some('*') if self.at(1) == Some('/') => {
                                self.i += 2;
                                break;
                            }
                            _ => self.i += 1,
                        }
                    }
                }
                _ => return Ok(()),
            }
        }
    }
    /// 값 (+ 값)* — JS의 + 규칙(글이 하나라도 있으면 이어 붙이기)
    fn expr(&mut self) -> R<J> {
        let mut v = self.unary(0)?;
        loop {
            let save = self.i;
            self.ws()?;
            if self.peek() == Some('+') && self.at(1) != Some('+') && self.at(1) != Some('=') {
                self.i += 1;
                let r = self.unary(0)?;
                v = plus(&v, &r);
            } else {
                self.i = save;
                return Ok(v);
            }
        }
    }
    fn unary(&mut self, depth: usize) -> R<J> {
        self.ws()?;
        match self.peek() {
            Some('-') if self.at(1) != Some('-') => {
                self.i += 1;
                match self.unary(depth + 1)? {
                    J::Num(n) => Ok(J::Num(-n)),
                    _ => self.err("- 는 숫자 앞에만 쓴다"),
                }
            }
            Some('+') if self.at(1) != Some('+') => {
                self.i += 1;
                match self.unary(depth + 1)? {
                    J::Num(n) => Ok(J::Num(n)),
                    _ => self.err("+ 는 숫자 앞에만 쓴다"),
                }
            }
            _ => self.primary(depth),
        }
    }
    fn primary(&mut self, depth: usize) -> R<J> {
        if depth > 500 {
            return self.err("값이 너무 깊다");
        }
        self.ws()?;
        let v = match self.peek() {
            None => return self.err("값이 와야 하는데 파일이 끝났다"),
            Some('{') => self.object(depth)?,
            Some('[') => self.array(depth)?,
            Some('(') => {
                self.i += 1;
                let v = self.expr()?;
                self.ws()?;
                if !self.eat(")") {
                    return self.err(") 가 와야 한다");
                }
                v
            }
            Some(q @ ('\'' | '"')) => J::Str(self.string(q)?),
            Some('`') => J::Str(self.template()?),
            Some(c) if c.is_ascii_digit() || (c == '.' && self.at(1).is_some_and(|d| d.is_ascii_digit())) => J::Num(self.number()?),
            Some(c) if c.is_alphabetic() || c == '_' || c == '$' => {
                let st = self.i;
                while self.ident_char_at(self.i) {
                    self.i += 1;
                }
                let id: String = self.c[st..self.i].iter().collect();
                match id.as_str() {
                    "true" => J::Bool(true),
                    "false" => J::Bool(false),
                    "null" => J::Null,
                    "undefined" => J::Undef,
                    "NaN" => J::Num(f64::NAN),
                    "Infinity" => J::Num(f64::INFINITY),
                    _ => {
                        self.i = st;
                        return self.err(&format!("값이 아닌 식 `{}` — board-data.js는 값만 쓴다", id));
                    }
                }
            }
            Some(c) => return self.err(&format!("뜻밖의 글자 `{}`", c)),
        };
        // 값 뒤에 . [ ( 가 붙으면 식이다
        let save = self.i;
        self.ws()?;
        if matches!(self.peek(), Some('.' | '[' | '(' | '?' | '*' | '/' | '%' | '<' | '>' | '&' | '|' | '^' | '=' | '!')) {
            if !(self.peek() == Some('/') && matches!(self.at(1), Some('/' | '*'))) {
                return self.err("값 뒤에 식이 이어진다 — board-data.js는 값만 쓴다");
            }
        }
        self.i = save;
        Ok(v)
    }
    fn number(&mut self) -> R<f64> {
        let st = self.i;
        let radix = if self.peek() == Some('0') {
            match self.at(1) {
                Some('x' | 'X') => 16,
                Some('o' | 'O') => 8,
                Some('b' | 'B') => 2,
                Some(d) if d.is_ascii_digit() => return self.err("0으로 시작하는 옛 8진수는 쓰지 않는다"),
                _ => 10,
            }
        } else {
            10
        };
        let v = if radix != 10 {
            self.i += 2;
            let mut n: f64 = 0.0;
            let mut any = false;
            while let Some(c) = self.peek() {
                if c == '_' {
                    self.i += 1;
                    continue;
                }
                match c.to_digit(radix) {
                    Some(d) => {
                        n = n * radix as f64 + d as f64;
                        any = true;
                        self.i += 1;
                    }
                    None => break,
                }
            }
            if !any || n > 9_007_199_254_740_991.0 {
                return self.err("숫자를 읽지 못했다");
            }
            n
        } else {
            let mut t = String::new();
            let digits = |p: &mut Self, t: &mut String| {
                while let Some(c) = p.peek() {
                    if c.is_ascii_digit() {
                        t.push(c);
                    } else if c != '_' {
                        break;
                    }
                    p.i += 1;
                }
            };
            digits(self, &mut t);
            if self.peek() == Some('.') {
                self.i += 1;
                t.push('.');
                digits(self, &mut t);
            }
            if matches!(self.peek(), Some('e' | 'E')) && (self.at(1).is_some_and(|c| c.is_ascii_digit()) || (matches!(self.at(1), Some('+' | '-')) && self.at(2).is_some_and(|c| c.is_ascii_digit()))) {
                t.push('e');
                self.i += 1;
                if let Some(s @ ('+' | '-')) = self.peek() {
                    t.push(s);
                    self.i += 1;
                }
                digits(self, &mut t);
            }
            if t.starts_with('.') {
                t.insert(0, '0');
            }
            if t.ends_with('.') {
                t.push('0');
            }
            match t.replace(".e", ".0e").parse::<f64>() {
                Ok(n) => n,
                Err(_) => return self.err("숫자를 읽지 못했다"),
            }
        };
        if self.ident_char_at(self.i) {
            self.i = st;
            return self.err("숫자 뒤에 글자가 붙었다");
        }
        Ok(v)
    }
    fn hex(&mut self, n: usize) -> R<u32> {
        let mut v = 0;
        for _ in 0..n {
            match self.peek().and_then(|c| c.to_digit(16)) {
                Some(d) => v = v * 16 + d,
                None => return self.err("\\x · \\u 번호가 잘못됐다"),
            }
            self.i += 1;
        }
        Ok(v)
    }
    /// \ 뒤 하나 — 서로게이트 짝은 둘을 묶는다. 붙일 것이 없으면(줄 잇기) None
    fn escape(&mut self, template: bool) -> R<Option<char>> {
        let e = self.peek();
        self.i += 1;
        let code = match e {
            None => return self.err("글이 닫히지 않았다"),
            Some('n') => 10,
            Some('t') => 9,
            Some('r') => 13,
            Some('b') => 8,
            Some('f') => 12,
            Some('v') => 11,
            Some('\r') => {
                if self.peek() == Some('\n') {
                    self.i += 1;
                }
                return Ok(None);
            }
            Some('\n' | '\u{2028}' | '\u{2029}') => return Ok(None),
            Some('x') => self.hex(2)?,
            Some('u') => {
                let h = if self.peek() == Some('{') {
                    self.i += 1;
                    let mut v: u32 = 0;
                    let mut any = false;
                    while let Some(d) = self.peek().and_then(|c| c.to_digit(16)) {
                        v = v.saturating_mul(16).saturating_add(d);
                        any = true;
                        self.i += 1;
                    }
                    if !any || !self.eat("}") || v > 0x10ffff {
                        return self.err("\\u{} 번호가 잘못됐다");
                    }
                    v
                } else {
                    self.hex(4)?
                };
                if (0xd800..0xdc00).contains(&h) && self.peek() == Some('\\') && self.at(1) == Some('u') && self.at(2) != Some('{') {
                    let save = self.i;
                    self.i += 2;
                    let l = self.hex(4)?;
                    if (0xdc00..0xe000).contains(&l) {
                        return Ok(char::from_u32(0x10000 + ((h - 0xd800) << 10) + (l - 0xdc00)));
                    }
                    self.i = save;
                }
                h
            }
            Some(d @ '0'..='7') => {
                if d == '0' && !self.peek().is_some_and(|c| c.is_ascii_digit()) {
                    0
                } else if template {
                    return self.err("템플릿 글에는 8진수 \\ 를 쓰지 않는다");
                } else {
                    let mut v = d.to_digit(8).unwrap();
                    let max = if d <= '3' { 2 } else { 1 };
                    for _ in 0..max {
                        match self.peek().and_then(|c| c.to_digit(8)) {
                            Some(x) => {
                                v = v * 8 + x;
                                self.i += 1;
                            }
                            None => break,
                        }
                    }
                    v
                }
            }
            Some(c @ ('8' | '9')) => {
                if template {
                    return self.err("템플릿 글에는 \\8 · \\9 를 쓰지 않는다");
                }
                c as u32
            }
            Some(c) => c as u32,
        };
        match char::from_u32(code) {
            Some(ch) => Ok(Some(ch)),
            None => self.err("홀로 선 서로게이트(\\ud800 ~ \\udfff)는 다루지 않는다"),
        }
    }
    fn string(&mut self, q: char) -> R<String> {
        self.i += 1;
        let mut s = String::new();
        loop {
            match self.peek() {
                None | Some('\n' | '\r') => return self.err("글이 닫히지 않았다"),
                Some(c) if c == q => {
                    self.i += 1;
                    return Ok(s);
                }
                Some('\\') => {
                    self.i += 1;
                    if let Some(ch) = self.escape(false)? {
                        s.push(ch);
                    }
                }
                Some(c) => {
                    s.push(c);
                    self.i += 1;
                }
            }
        }
    }
    fn template(&mut self) -> R<String> {
        self.i += 1;
        let mut s = String::new();
        loop {
            match self.peek() {
                None => return self.err("템플릿 글이 닫히지 않았다"),
                Some('`') => {
                    self.i += 1;
                    return Ok(s);
                }
                Some('$') if self.at(1) == Some('{') => return self.err("템플릿 글의 ${} 식은 쓸 수 없다"),
                Some('\\') => {
                    self.i += 1;
                    if let Some(ch) = self.escape(true)? {
                        s.push(ch);
                    }
                }
                Some('\r') => {
                    self.i += 1;
                    if self.peek() == Some('\n') {
                        self.i += 1;
                    }
                    s.push('\n');
                }
                Some(c) => {
                    s.push(c);
                    self.i += 1;
                }
            }
        }
    }
    fn array(&mut self, depth: usize) -> R<J> {
        self.i += 1;
        let mut out = vec![];
        loop {
            self.ws()?;
            match self.peek() {
                Some(']') => {
                    self.i += 1;
                    return Ok(J::Arr(out));
                }
                Some(',') => return self.err("빈 칸 `[a,,b]`은 쓰지 않는다"),
                None => return self.err("] 가 닫히지 않았다"),
                Some('.') if self.at(1) == Some('.') => return self.err("펼치기 `...`는 쓰지 않는다"),
                _ => {}
            }
            out.push(self.expr_d(depth)?);
            self.ws()?;
            match self.peek() {
                Some(',') => self.i += 1,
                Some(']') => {}
                _ => return self.err("배열에서 , 또는 ] 가 와야 한다"),
            }
        }
    }
    fn expr_d(&mut self, depth: usize) -> R<J> {
        let mut v = self.unary(depth + 1)?;
        loop {
            let save = self.i;
            self.ws()?;
            if self.peek() == Some('+') && self.at(1) != Some('+') && self.at(1) != Some('=') {
                self.i += 1;
                let r = self.unary(depth + 1)?;
                v = plus(&v, &r);
            } else {
                self.i = save;
                return Ok(v);
            }
        }
    }
    fn object(&mut self, depth: usize) -> R<J> {
        self.i += 1;
        let mut o = Obj::new();
        loop {
            self.ws()?;
            let key = match self.peek() {
                Some('}') => {
                    self.i += 1;
                    return Ok(J::Obj(o));
                }
                None => return self.err("} 가 닫히지 않았다"),
                Some(q @ ('\'' | '"')) => self.string(q)?,
                Some(c) if c.is_ascii_digit() || c == '.' => num_str(self.number()?),
                Some(c) if c.is_alphabetic() || c == '_' || c == '$' => {
                    let st = self.i;
                    while self.ident_char_at(self.i) {
                        self.i += 1;
                    }
                    self.c[st..self.i].iter().collect()
                }
                Some(c) => return self.err(&format!("열쇠 자리에 뜻밖의 글자 `{}`", c)),
            };
            self.ws()?;
            if self.peek() != Some(':') {
                return self.err(&format!("열쇠 `{}` 뒤에 : 가 와야 한다 (줄임 · 함수 칸은 쓰지 않는다)", key));
            }
            if key == "__proto__" {
                return self.err("__proto__ 열쇠는 쓰지 않는다");
            }
            self.i += 1;
            let v = self.expr_d(depth)?;
            o.set(&key, v);
            self.ws()?;
            match self.peek() {
                Some(',') => self.i += 1,
                Some('}') => {}
                _ => return self.err("객체에서 , 또는 } 가 와야 한다"),
            }
        }
    }
}

fn to_num(v: &J) -> f64 {
    match v {
        J::Undef => f64::NAN,
        J::Null => 0.0,
        J::Bool(b) => *b as u8 as f64,
        J::Num(n) => *n,
        _ => f64::NAN,
    }
}
fn plus(a: &J, b: &J) -> J {
    let prim = |v: &J| !matches!(v, J::Str(_) | J::Arr(_) | J::Obj(_));
    if prim(a) && prim(b) {
        J::Num(to_num(a) + to_num(b))
    } else {
        J::Str(a.tos() + &b.tos())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn numbers_print_like_js() {
        for (n, s) in [
            (1.0, "1"),
            (-0.0, "0"),
            (1.5, "1.5"),
            (1e21, "1e+21"),
            (1e20, "100000000000000000000"),
            (123456789012345680000.0, "123456789012345680000"),
            (0.000001, "0.000001"),
            (1e-7, "1e-7"),
            (1.25e-7, "1.25e-7"),
            (-2.5e30, "-2.5e+30"),
            (0.1 + 0.2, "0.30000000000000004"),
            (f64::NAN, "NaN"),
            (f64::NEG_INFINITY, "-Infinity"),
        ] {
            assert_eq!(num_str(n), s);
        }
    }

    #[test]
    fn keys_keep_js_order() {
        let v = json_parse(r#"{"b":1,"2":2,"a":3,"1":4,"b":5,"01":6}"#).unwrap();
        assert_eq!(stringify(&v, 0).unwrap(), r#"{"1":4,"2":2,"b":5,"a":3,"01":6}"#);
    }

    #[test]
    fn stringify_matches_node() {
        let v = json_parse(r#"{"a":[1,{"b":[]},{}],"s":"\u0001\"\\\n é","n":null}"#).unwrap();
        assert_eq!(stringify(&v, 1).unwrap(), "{\n \"a\": [\n  1,\n  {\n   \"b\": []\n  },\n  {}\n ],\n \"s\": \"\\u0001\\\"\\\\\\n\u{2028}é\",\n \"n\": null\n}");
    }

    #[test]
    fn json_parse_is_strict() {
        for bad in ["", " ", "{a:1}", "[1,]", "'x'", "01", "1.", "{\"a\":1} x", "\"\t\"", "NaN"] {
            assert!(json_parse(bad).is_err(), "{:?}", bad);
        }
        assert_eq!(json_parse(" [\"\\ud83d\\ude00\"] ").unwrap(), J::Arr(vec![J::Str("😀".into())]));
    }

    #[test]
    fn script_reads_values() {
        let v = parse_board_script("// a\nwindow.BOARD = {a: 'x' + 1, 2: `t\r\nu`, b: [.5, 0x10, 1_0, -1], c: '\\x41\\101\\u{1F600}', 'd': undefined};\n").unwrap().unwrap();
        assert_eq!(stringify(&v, 0).unwrap(), r#"{"2":"t\nu","a":"x1","b":[0.5,16,10,-1],"c":"AA😀"}"#);
        for bad in ["window.BOARD = foo", "window.BOARD = [1,,2]", "window.BOARD = {a}", "window.BOARD = `${x}`", "x = 1", "window.BOARD = {}.a", "window.BOARD = 017"] {
            assert!(parse_board_script(bad).is_err(), "{}", bad);
        }
        assert_eq!(parse_board_script("// 없음\n").unwrap(), None);
    }

    #[test]
    fn tos_like_js() {
        let v = J::Arr(vec![J::Num(1.0), J::Null, J::Arr(vec![J::Str("a".into()), J::Undef])]);
        assert_eq!(v.tos(), "1,,a,");
        assert_eq!(J::Obj(Obj::new()).tos(), "[object Object]");
    }
}
