mod ask;
mod blocks;
mod board;
mod brief;
mod check;
mod drift;
mod export;
mod hook;
mod impact;
mod import;
mod inline;
mod js;
mod npath;
mod req;
mod reqs;
mod scan;
mod steps;
mod text;
mod trace;
mod unpack;
mod value;

use std::path::PathBuf;
use std::process::exit;

const HELP: &str = "ab — archi-board 보조 도구

  ab brief <board-data.js>              보드를 한 화면 글로 줄인다 (창 · 허브 · 유즈케이스 · 객체 · 데이터 · 판단)
  ab trace <board-data.js> <id>         상자 · 객체 · 데이터 · 창 · 유즈케이스 하나를 둘러싼 것을 모은다
  ab impact <board-data.js> <id>        상자(보통 요구) 하나가 바뀌면 다시 볼 상자 · 객체 · 데이터 · 유즈케이스 · 시험 · 코드
  ab check <board-data.js>              id · 연결 · 요구 번호(reqs) 점검 (글자 한도 · 종류 표는 node check.mjs가 맡는다)
  ab req <board-data.js> [번호] [--prd PRD.md] [--md 파일] [--strict]   요구 번호 표 · 번호 하나가 닿는 곳 · PRD와 대 보기
  ab steps <board-data.js>              엔진 v2의 단계 순서 표 — 창 · 순서도 · 그림이 일곱 단계 가운데 어디로 가는지와 고른 까닭 (마크다운 표)
  ab blocks <블록 폴더> <나갈 폴더> [--title 이름] [--engine 주소] [--one 파일] [--check]   블록 폴더(덩어리/이름.md)에서 보드 데이터를 뽑는다 — 처음 받는 요약 + 덩어리마다 파일
  ab ask <보드 폴더> [--root 프로젝트]  블록 보드: 「기준:」 뒤에 바뀐 블록을 찾고(AI를 안 부름), 블록 하나를 고칠지 세 줄로 묻는다
  ab fix <보드 폴더> <블록 이름>        「고쳐」: 그 블록 하나를 고치게 열고 · --done 으로 검사(밖이 바뀌면 되돌림) · --no <블록>은 「아니야」
  ab drift <board-data.js> [--root 폴더] 보드가 근거로 단 파일 · 줄이 코드에 있는지, 보드 뒤에 코드가 바뀌었는지
  ab scan  <폴더>                       코드베이스를 훑어 보드 재료를 모은다 (언어 · 경로 · 표 · 환경 변수 · 많이 불리는 파일)
  ab inline <보드 폴더> [나갈 파일] [--engine 폴더]   엔진과 데이터를 한 html로 묶는다 (node inline.mjs와 같은 파일)
  ab unpack <묶은 html> <나갈 폴더>     묶은 html에서 board-data.js · 글 표 · 머리 주석을 꺼낸다 (node unpack.mjs와 같은 파일)
  ab text list  <board-data.js> [더 …]   보드에 든 한국어 글귀를 `번호<탭>자리<탭>한국어`로 (서로 다른 것만)
  ab text build <board-data.js> [더 …] --table en.tsv --out board-text.en.js   번역표로 브라우저가 읽는 글 표를 만든다
  ab text check <board-data.js> [더 …] --table en.tsv   안 옮긴 것 · 옛 것 · 한글이 남은 것 · 숫자나 코드가 사라진 것을 센다";

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let cmd = a.first().map(|s| s.as_str()).unwrap_or("");
    let load = |i: usize| -> (PathBuf, board::Board) {
        let Some(p) = a.get(i) else {
            eprintln!("{}", HELP);
            exit(2)
        };
        match board::load(&PathBuf::from(p)) {
            Ok(b) => (PathBuf::from(p), b),
            Err(e) => {
                eprintln!("읽지 못했다: {}", e);
                exit(1)
            }
        }
    };
    match cmd {
        "brief" => brief::run(&load(1).1),
        "trace" => {
            let id = a.get(2).cloned().unwrap_or_else(|| {
                eprintln!("{}", HELP);
                exit(2)
            });
            if !trace::run(&load(1).1, &id) {
                exit(1)
            }
        }
        "impact" => {
            let id = a.get(2).cloned().unwrap_or_else(|| {
                eprintln!("{}", HELP);
                exit(2)
            });
            if !impact::run(&load(1).1, &id) {
                exit(1)
            }
        }
        "check" => {
            let (p, bd) = load(1);
            let (mut errs, mut warns) = check::run(&bd);
            match reqs::diagrams(&bd, &p) {
                Ok(d) => reqs::run(&bd, &d, &mut errs, &mut warns),
                Err(e) => {
                    eprintln!("diagrams.js를 읽지 못했다: {}", e);
                    exit(1)
                }
            }
            for w in &warns {
                println!("경고 · {}", w);
            }
            for e in &errs {
                println!("잘못 · {}", e);
            }
            println!("상자 {} · 관계 {} · 객체 {} · 데이터 {} — 잘못 {} · 경고 {}", bd.els.len(), bd.rels.len(), bd.objects().len(), bd.data().len(), errs.len(), warns.len());
            if !errs.is_empty() {
                exit(1)
            }
        }
        "drift" => {
            let (p, bd) = load(1);
            let root = a.iter().position(|x| x == "--root").and_then(|i| a.get(i + 1)).map(PathBuf::from);
            if !drift::run(&bd, &p, root) {
                exit(1)
            }
        }
        "steps" => {
            let (p, bd) = load(1);
            match reqs::diagrams(&bd, &p) {
                Ok(d) => print!("{}", steps::table(&bd, &d)),
                Err(e) => {
                    eprintln!("diagrams.js를 읽지 못했다: {}", e);
                    exit(1)
                }
            }
        }
        "req" => exit(req::run(&a[1..])),
        "blocks" => exit(blocks::run(&a[1..])),
        "ask" | "fix" => exit(ask::run(cmd, &a[1..])),
        "hook" => exit(hook::run()),
        "export" => exit(export::run(&a[1..])),
        "import" => exit(import::run(&a[1..])),
        "inline" => exit(inline::run(&a[1..])),
        "unpack" => exit(unpack::run(&a[1..])),
        "scan" => scan::run(&PathBuf::from(a.get(1).map(|s| s.as_str()).unwrap_or("."))),
        "text" => match text::run(&a[1..]) {
            Ok(true) => {}
            Ok(false) => exit(1),
            Err(e) => {
                eprintln!("{}", e);
                exit(2)
            }
        },
        _ => {
            eprintln!("{}", HELP);
            exit(2)
        }
    }
}
