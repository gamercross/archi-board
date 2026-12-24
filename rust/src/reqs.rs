//! 요구 번호 따라가기 — `reqs` 칸 점검. `ab check`가 부른다.
//! `check.mjs`의 "요구 번호 따라가기" 덩어리와 같은 규칙 · 같은 글 · 같은 차례다. 고치면 둘 다 고친다.
//! 시험: `tools/test-reqs.mjs`가 틀린 보드들을 두 점검에 넣어 글자까지 견준다.
use crate::board::Board;
use crate::value::{parse_literals, V};
use std::collections::HashSet;
use std::path::Path;

/// 번호 꼴 `^[A-Z][A-Z0-9]{0,5}-\d{1,4}(\.\d{1,3})?$` — FR-1 · NFR-2 · FR-3.1 · UC-4
pub fn is_no(s: &str) -> bool {
    let b = s.as_bytes();
    let Some(dash) = b.iter().position(|&c| c == b'-') else { return false };
    let (head, tail) = (&b[..dash], &b[dash + 1..]);
    if head.is_empty() || head.len() > 6 || !head[0].is_ascii_uppercase() {
        return false;
    }
    if !head[1..].iter().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit()) {
        return false;
    }
    let digits = |p: &[u8], max: usize| !p.is_empty() && p.len() <= max && p.iter().all(|c| c.is_ascii_digit());
    match tail.iter().position(|&c| c == b'.') {
        None => digits(tail, 4),
        Some(d) => digits(&tail[..d], 4) && digits(&tail[d + 1..], 3),
    }
}

/// 보드의 그림 목록 — board-data.js의 `diagrams`에 같은 폴더 diagrams.js를 덧댄다(엔진이 불러오는 차례와 같다)
pub fn diagrams(bd: &Board, data_file: &Path) -> Result<Vec<(String, V)>, String> {
    let mut out: Vec<(String, V)> = match bd.b.get("diagrams") {
        V::Obj(o) => o.clone(),
        V::Arr(a) => a.iter().map(|d| (d.get("id").s().to_string(), d.clone())).collect(),
        _ => vec![],
    };
    let f = data_file.parent().unwrap_or(Path::new(".")).join("diagrams.js");
    if f.exists() {
        let src = std::fs::read_to_string(&f).map_err(|e| format!("{}: {}", f.display(), e))?;
        for v in parse_literals(&src).map_err(|e| format!("{} {}", f.display(), e))? {
            // 그림 묶음은 값마다 type이 있는 객체다 — 다른 덩어리(빈 {} 등)는 지나친다
            let V::Obj(o) = v else { continue };
            if o.is_empty() || !o.iter().all(|(_, d)| d.has("type")) {
                continue;
            }
            for (k, d) in o {
                match out.iter_mut().find(|(id, _)| *id == k) {
                    Some(slot) => slot.1 = d,
                    None => out.push((k, d)),
                }
            }
        }
    }
    Ok(out)
}

pub fn run(bd: &Board, dias: &[(String, V)], errs: &mut Vec<String>, warns: &mut Vec<String>) {
    let b = &bd.b;
    // 번호 → 가진 것(id, 상태). 요구 상자의 no, 순서도의 no
    let mut owners: Vec<(String, Vec<(String, String)>)> = vec![];
    let mut own = |no: &str, id: &str, s: &str| match owners.iter_mut().find(|(n, _)| n == no) {
        Some((_, xs)) => xs.push((id.into(), s.into())),
        None => owners.push((no.into(), vec![(id.into(), s.into())])),
    };
    for x in bd.els.iter().filter(|x| x.get("t").s() == "requirement" && is_no(x.get("no").s())) {
        own(x.get("no").s(), x.get("id").s(), x.get("s").s());
    }
    for u in bd.usecases().iter().filter(|u| is_no(u.get("no").s())) {
        own(u.get("no").s(), u.get("id").s(), "");
    }
    for (no, xs) in &owners {
        if xs.len() > 1 {
            let ids: Vec<&str> = xs.iter().map(|x| x.0.as_str()).collect();
            errs.push(format!("요구 번호 {}가 겹친다: {} — 한 번호는 요구 하나에만 쓴다", no, ids.join(" · ")));
        }
    }
    let mut used: HashSet<String> = HashSet::new();
    let mut look = |w: &str, v: &V, errs: &mut Vec<String>, warns: &mut Vec<String>| {
        if v.is_null() {
            return;
        }
        let ok = match v {
            V::Arr(a) => a.iter().all(|r| matches!(r, V::Str(_))),
            _ => false,
        };
        if !ok {
            errs.push(format!("{}: reqs는 번호 글의 배열이다 — reqs: ['FR-1']", w));
            return;
        }
        let mut seen: HashSet<&str> = HashSet::new();
        for r in v.arr().iter().map(|r| r.s()) {
            if !seen.insert(r) {
                warns.push(format!("{}: reqs에 {}가 두 번 있다", w, r));
                continue;
            }
            if !is_no(r) {
                warns.push(format!("{}: reqs의 {}는 번호 꼴이 아니다 — FR-1 · NFR-2 · FR-3.1처럼 대문자 접두와 숫자로 쓴다", w, r));
            } else if let Some((_, xs)) = owners.iter().find(|(n, _)| n == r) {
                used.insert(r.to_string());
                if xs.iter().all(|x| x.1 == "gone") {
                    warns.push(format!("{}: reqs의 {}는 뺀 요구(gone)다 — 번호를 지우거나 다른 요구로 바꾼다", w, r));
                }
            } else {
                errs.push(format!("{}: reqs의 {}는 요구 상자에 없다 — 번호를 고치거나 요구 상자를 더한다", w, r));
            }
        }
    };
    for x in &bd.els {
        let v = x.get("reqs");
        if v.is_null() {
            continue;
        }
        if x.get("t").s() == "wp" {
            look(&format!("상자 {}", x.get("id").s()), v, errs, warns);
        } else {
            warns.push(format!("상자 {}: reqs는 일 묶음(wp) 상자에만 둔다 — 요구와는 realization 선으로 잇는다", x.get("id").s()));
        }
    }
    for x in b.get("cards").arr() {
        look(&format!("카드 {}", x.get("id").s()), x.get("reqs"), errs, warns);
    }
    for u in bd.usecases() {
        look(&format!("순서도 {}", u.get("id").s()), u.get("reqs"), errs, warns);
    }
    for (id, o) in bd.objects() {
        // check.mjs의 `o && o.reqs` — 객체 자리에 빈 글 · 0 · false가 있으면 그 값을 본다
        let falsy = matches!(o, V::Str(s) if s.is_empty()) || matches!(o, V::Bool(false)) || o.num() == Some(0.0);
        look(&format!("객체 {}", id), if falsy { o } else { o.get("reqs") }, errs, warns);
    }
    for x in b.get("dataMap").get("stores").arr() {
        look(&format!("놓이는 곳 {}", x.get("id").s()), x.get("reqs"), errs, warns);
    }
    for x in bd.data() {
        look(&format!("데이터 {}", x.get("id").s()), x.get("reqs"), errs, warns);
    }
    for (id, d) in dias {
        if !matches!(d, V::Obj(_)) {
            continue;
        }
        look(&format!("그림 {}", id), d.get("reqs"), errs, warns);
        for n in d.get("nodes").arr().iter().filter(|n| !n.is_null()) {
            look(&format!("그림 {} 마디 {}", id, n.get("id").s()), n.get("reqs"), errs, warns);
        }
    }
    // 요구가 있음 · 일부인데 아무것도 닿지 않으면(선 · reqs · tests 모두 없음) 끊김. 선은 있는데 채우는 선(realization)만 없으면 따로 알린다
    for x in bd.els.iter().filter(|x| x.get("t").s() == "requirement" && matches!(x.get("s").s(), "done" | "part")) {
        let id = x.get("id").s();
        let line = bd.rels.iter().any(|(a, c, _)| a == id || c == id);
        if !line && x.get("tests").arr().is_empty() && !used.contains(x.get("no").s()) {
            warns.push(format!(
                "요구 {}: 상태가 {}인데 어디에도 이어지지 않았다 — 채우는 상자에서 realization 선을 잇거나, 그림 · 순서도의 reqs에 번호를 적거나, tests를 적는다",
                id,
                x.get("s").s()
            ));
        } else if !bd.rels.iter().any(|(_, c, t)| c == id && t == "realization") {
            warns.push(format!("요구 {}: 상태가 {}인데 이 요구를 채우는 상자가 없다 — 채우는 상자에서 realization 선을 잇는다", id, x.get("s").s()));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::board::from_src;

    #[test]
    fn number_shape() {
        for ok in ["FR-1", "NFR-2", "FR-3.1", "UC-4", "SEC-10", "A1B2C3-9999.999"] {
            assert!(is_no(ok), "{}", ok);
        }
        for bad in ["fr1", "FR 1", "FR1", "기능-1", "FR-", "-1", "FR-1.", "FR-12345", "ABCDEFG-1", "FR-1.1234", "1R-1", "FR-1-2"] {
            assert!(!is_no(bad), "{}", bad);
        }
    }

    #[test]
    fn missing_twice_gone_and_cut() {
        let bd = from_src(
            r#"window.BOARD = {format: 1, frames: [{id: 'w'}],
  elements: [
    {f: 'w', id: 'rq_a', t: 'requirement', n: 'A', no: 'FR-1', s: 'done'},
    {f: 'w', id: 'rq_b', t: 'requirement', n: 'B', no: 'FR-1', s: 'todo'},
    {f: 'w', id: 'rq_g', t: 'requirement', n: 'G', no: 'FR-2', s: 'gone'},
    {f: 'w', id: 'rq_c', t: 'requirement', n: 'C', no: 'FR-3', s: 'part'},
    {f: 'w', id: 'ac', t: 'acomp', n: '화면', reqs: ['FR-1']}
  ],
  usecases: [{id: 'save', f: 'w', reqs: ['FR-9', 'fr1', 'FR-2', 'FR-1', 'FR-1']}]
};"#,
        )
        .unwrap();
        let (mut e, mut w) = (vec![], vec![]);
        let dias = vec![("seq".to_string(), from_src("window.BOARD = {type: 'sequence', reqs: 'FR-1'}").unwrap().b)];
        run(&bd, &dias, &mut e, &mut w);
        assert_eq!(e[0], "요구 번호 FR-1가 겹친다: rq_a · rq_b — 한 번호는 요구 하나에만 쓴다");
        assert!(e[1].starts_with("순서도 save: reqs의 FR-9는 요구 상자에 없다"));
        assert!(e[2].starts_with("그림 seq: reqs는 번호 글의 배열이다"));
        assert_eq!(e.len(), 3);
        assert!(w[0].starts_with("상자 ac: reqs는 일 묶음(wp) 상자에만"));
        assert!(w[1].starts_with("순서도 save: reqs의 fr1는 번호 꼴이 아니다"));
        assert!(w[2].starts_with("순서도 save: reqs의 FR-2는 뺀 요구(gone)다"));
        assert_eq!(w[3], "순서도 save: reqs에 FR-1가 두 번 있다");
        assert!(w[4].starts_with("요구 rq_a: 상태가 done인데 이 요구를 채우는 상자가 없다")); // FR-1이 쓰였지만 채우는 선이 없다
        assert!(w[5].starts_with("요구 rq_c: 상태가 part인데 어디에도 이어지지 않았다"));
        assert_eq!(w.len(), 6);
    }
}
