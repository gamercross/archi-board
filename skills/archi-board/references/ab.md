# ab — 보드를 빠르게 읽는 Rust 도구

`board-data.js`를 JS 실행 없이 읽어 한 화면으로 줄이고, 코드와 어긋난 곳을 찾는다. 의존성 없는 단일 실행 파일이다.
없어도 스킬은 돈다 — 점검의 기준은 `check.mjs`다.

설치: `sh <이 스킬 폴더>/scripts/get-ab.sh` — 저장소에 적힌 판 · 확인값(`scripts/ab-release.txt`)과 맞을 때만 `~/.archi-board/bin/ab`에 놓는다. Rust가 있으면 `cargo install --path rust` (저장소 루트에서) 또는 `cargo build --release --manifest-path rust/Cargo.toml` 뒤 `rust/target/release/ab` — 훅이 쓰게 하려면 그 파일을 `~/.archi-board/bin/ab`로 복사한다.

이름이 같은 도구가 있다: 맥에는 웹 서버 부하 시험 도구 ApacheBench가 `/usr/sbin/ab`로 들어 있다. 그래서 훅은 PATH에서 `ab`를 찾지 않고 `~/.archi-board/bin/ab`만 부른다. 손으로 부를 때도 `~/.archi-board/bin/ab`처럼 길을 다 쓴다.

| 명령 | 언제 | 보여 주는 것 |
|---|---|---|
| `ab brief <board-data.js>` | 보드를 고치기 전 · 처음 읽을 때 | 창 목록 · 상태 · 이어진 것이 많은 상자 · 외톨이 · 유즈케이스 · 객체(파일) · 데이터(쓰는 곳→읽는 곳) · 판단 |
| `ab trace <board-data.js> <id>` | 상자 · 객체 · 데이터 · 창 · 유즈케이스 하나를 고칠 때 | 이어진 선 · 객체 카드 · 쓰고 읽는 데이터 · 나오는 유즈케이스 |
| `ab impact <board-data.js> <id>` | 요구 · 상자 하나가 바뀔 때 | 바로 이어진 상자 · 한 번 더 건너 이어진 상자(동기 층으로는 올라가지 않음) · 객체 · 데이터 · 유즈케이스 · 시험 · 코드 — 엔진의 "바뀌면 다시 볼 곳"과 같은 규칙 |
| `ab drift <board-data.js> [--root 폴더]` | 코드가 바뀐 뒤 | 근거로 단 파일이 없는지 · 줄 번호가 파일 끝을 넘는지 · 보드를 쓴 뒤에 고쳐진 파일. 없는 파일이 있으면 1로 끝난다 |
| `ab scan <폴더>` | 새로 만들 때 코드를 읽기 전 | 언어 · 설정 파일 · 진입점 후보 · 경로 · 표 · 환경 변수 · 많이 불리는 파일 |
| `ab check <board-data.js>` | 빠른 연결 점검 | id 겹침 · 없는 id를 가리키는 연결 · 요구 번호(`reqs`, `check.mjs`와 같은 규칙 · 같은 글). 글자 한도 · 종류 표는 하지 않으니 `check.mjs`를 돌린다 |
| `ab export <board-data.js> [--mermaid out.md] [--archimate out.xml]` | 다른 도구로 보낼 때 | `export.mjs`와 바이트까지 같은 파일 · 같은 끝 번호. Node 없이 돈다 |
| `ab import <model.xml> <out board-data.js>` | ArchiMate 파일을 보드로 | `import-archimate.mjs`와 바이트까지 같은 파일 · 같은 안내 글 |
| `ab inline <보드 폴더> [나갈 파일] [--engine 폴더]` | 인터넷 없이 · 아티팩트로 올릴 때 | `inline.mjs`와 바이트까지 같은 `board.single.html` · 같은 안내 글. 엔진은 `--engine` 폴더의 것(없으면 이 `ab`를 지을 때 넣은 것) |
| `ab unpack <묶은 html> <나갈 폴더>` | 묶은 보드를 고치거나 새 엔진으로 다시 묶을 때 | `unpack.mjs`와 바이트까지 같은 `board-data.js` · 글 표 · `diagrams.js` · `head.html` |
| `ab hook` | 직접 부르지 않는다 — 훅(`hooks/hooks.json`)이 부른다 | `board-hook.mjs`와 같은 메모. 표준 입력의 JSON을 읽고 늘 0으로 끝난다 |

- `ab scan`이 모은 것은 글자 모양으로 찾은 **짐작**이다. 보드에 쓰기 전에 줄을 열어 확인하고, 읽지 못한 것은 쓰지 않는다.
- `ab drift`는 `basis` · `files` · `tests` · `change`에 적힌 `경로[:줄]`만 본다. `check.mjs`는 이 글을 코드와 대조하지 않는다.
- 이름만 적은 근거(`check.mjs`)는 저장소 안에 같은 이름이 하나뿐일 때만 그 파일로 본다.
- `ab export`는 `board-data.js`를 실행하지 않고 값으로 읽는다. 함수 · 변수 · 빈 칸(`[a,,b]`) · `${}` 같은 식이 있으면 다르게 읽지 않고 멈춘다 — 그때는 `node export.mjs`를 쓴다. 엔진의 종류 표(MODEL)는 `ab`를 지을 때 넣으므로, 엔진에 새 종류가 생기면 `ab`도 새 판을 받는다.
- `ab inline`은 `--engine <이 스킬 폴더>/../../engine/v1`을 늘 함께 준다. 주지 않으면 `ab`를 지을 때 넣은 엔진으로 묶어, 플러그인의 엔진이 더 새것이면 옛 엔진이 들어간다. `lang` · `texts`를 값으로 읽을 수 없는 보드(식이 든 파일)면 1로 멈춘다 — 그때는 `node inline.mjs`를 쓴다. `ab unpack`은 html을 글자로만 자르므로 그런 멈춤이 없다.
- 훅의 차례: `~/.archi-board/bin/ab`가 있고 잘 돌면 그것(이 맥에서 9ms), 없거나 실패하면 `node board-hook.mjs`(117ms), Node도 없으면 조용히 끝. 어느 길이든 일을 막지 않고, 훅은 아무것도 내려받지 않는다.

### 윈도우

`get-ab.sh`는 맥 · 리눅스용이다. 윈도우는 손으로 받는다.

1. 저장소의 `skills/archi-board/scripts/ab-release.txt`에서 `version` 줄(예: `ab-v0.2.0`)과 `x86_64-pc-windows-msvc` 줄의 확인값을 본다.
2. `https://github.com/gamercross/archi-board/releases/download/<version>/ab-x86_64-pc-windows-msvc.exe`를 받는다.
3. PowerShell에서 `(Get-FileHash .\ab-x86_64-pc-windows-msvc.exe -Algorithm SHA256).Hash.ToLower()`가 2의 확인값과 **같을 때만** `%USERPROFILE%\.archi-board\bin\ab.exe`로 옮긴다. 다르면 지운다.
