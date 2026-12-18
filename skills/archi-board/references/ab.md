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
| `ab req <board-data.js> [번호] [--prd PRD.md]` | 요구 번호가 어디에 닿는지 볼 때 · PRD가 바뀐 뒤 | 번호 표 · 번호 하나가 닿는 곳 · PRD와 어긋난 곳 — 아래 "ab req" |
| `ab steps <board-data.js>` | 차례대로 보기(엔진 v2, `?engine=2`)에서 창이 어느 단계로 가는지 볼 때 · `step` 칸을 달기 전후 | 단계 순서 표(마크다운) — 모델마다 단계 · 이름 · 꼴 · 고른 까닭. `engine/v2/steps.js`와 바이트까지 같은 표 — 아래 "ab steps" |
| `ab blocks <블록 폴더> <나갈 폴더> [--title 이름] [--engine 주소] [--one 파일] [--check]` | 기능마다 파일 하나(블록)로 적어 둔 폴더를 보드로 볼 때 · 블록을 고친 뒤 | 처음 받는 요약 `board-data.js` + 덩어리마다 `chunk/<덩어리>.js` + `index.html`(없을 때만) — 아래 "ab blocks" |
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


### ab steps — 단계 순서 표

차례대로 보기(엔진 v2)는 보드를 일곱 단계(왜 → 누가 무엇을 → 차례 → 짜임 → 데이터 → 놓이는 곳 → 판단)로 읽힌다. 창 · 순서도 · 그림이 어느 단계로 가는지는 엔진이 보드 내용에서 고른다. `ab steps`는 그 결과를 표로 보여 준다. 보드를 고치지 않는다.

```sh
ab steps <board-data.js>     # 같은 폴더의 diagrams.js도 함께 읽는다
```

```
| 단계 | 모델 | 이름 | 꼴 | 고른 까닭 |
| 2 누가 무엇을 | `frame:big` | 메모 앱은 이렇게 돈다 | 한 장 그림 | 처음 여는 창 (start) |
| 3 차례 | `frame:trip` | 3초 안에 남기기 | 차례 사슬 | 상자 8개 중 차례 6 |
```

- 표를 보고 창이 엉뚱한 단계에 있으면 그 창에 `step` 칸을 단다([data-format.md "frames"](data-format.md)). 다시 돌리면 "고른 까닭"이 `step 칸`으로 바뀐다. 맨 위 줄의 `step 칸 n`이 그렇게 손으로 정한 수다.
- 고르는 규칙은 [engine/v2/README.md](../../../engine/v2/README.md)의 "How steps come out of board data"에 있다. 규칙은 `engine/v2/steps.js`와 `rust/src/steps.rs` 두 곳에 있고, CI(`rust/tests/steps.sh`)가 두 표를 글자까지 견준다.
- 값으로 읽을 수 없는 보드(다른 스크립트의 값을 받아 만드는 `board-data.js`)는 읽지 못하고 1로 끝난다 — 그때는 저장소의 `node tools/steps.mjs <board-data.js>`도 같은 까닭으로 멈춘다. 브라우저에서 `?engine=2`로 열어 본다.

### ab blocks — 블록 폴더에서 보드 뽑기

기능 하나를 파일 하나(블록)로 적어 둔 폴더를 읽어 보드 데이터를 뽑는다. 보드를 손으로 쓰지 않는다 — 블록 파일을 고치고 다시 뽑는다.
본보기: [`examples/blocks/`](../../../examples/blocks/README.md) (지어낸 메모 앱 블록 열넷).

```sh
ab blocks <블록 폴더> <나갈 폴더> --title '보드 이름'
ab blocks <블록 폴더> <나갈 폴더> --title '보드 이름' --check    # 쓰지 않고, 뽑아 둔 파일이 지금 블록과 같은지만 (다르면 1)
```

블록 폴더는 `덩어리/이름.md`다. 파일 하나에 칸 여덟(맨 위의 `---` 머리는 건너뛴다):

```
블록: 쓰기/자동 저장          ← 덩어리/이름. 덩어리는 폴더 이름과 같아야 한다
한줄: 쓰는 동안 저절로 저장한다
상태: 채울 것                 ← 있음 · 채울 것 · 없음
자리: memo-app:web/save.js    ← 고치는 파일. 쉼표로 여럿
받는것: 쓰기/빠른 메모         ← 이 블록이 받는 블록. 쉼표로 여럿, 없으면 없음
주는것: 쓰기/되돌리기
확인: 2026-12-02 저장 시험 넷 통과
채울것:
- 끊겼다 이어지면 못 보낸 글을 다시 보내기
```

| 블록 폴더 | 보드 |
|---|---|
| 덩어리(폴더) | 창 하나. 차례는 `00_목차.md`의 `## 이름` 차례, 그 글이 없으면 이름 차례 |
| 블록(파일) | 상자 하나. 누르면 확인한 것 · 채울 것 · 자리 · 블록 파일이 나온다 |
| 받는것 · 주는것 | 선 하나 — 주는 블록에서 받는 블록으로. 두 블록이 같은 선을 적어도 한 번만 그린다 |
| 상태 | 있음 `done` · 채울 것 `part`(귀퉁이 「일부」) · 없음 `todo`(귀퉁이 「아직」 · 점선) |
| 덩어리 사이 선 | 묶어서 수로 — 창 사이의 굵은 선 하나에 「3줄」 |

- **나눠 싣는다.** `board-data.js`는 처음 받는 요약이다: 덩어리마다 셈 상자(있음 2 · 채울 것 2 · 없음 1)와 덩어리 사이 선의 수만 있고 블록은 없다. 블록은 `chunk/<덩어리>.js`에 있고, 보는 사람이 그 덩어리를 펼 때 [`engine/v2/chunks.js`](../../../engine/v2/README.md)가 받는다. 요약이 150KB를 넘으면 1로 끝난다(본보기 4.5KB · 덩어리 60 블록 3,000에서 54KB).
- **블록 하나를 고치면 그 덩어리 파일만 바뀐다.** 셈이 달라지면(상태를 바꾸거나 블록을 더하고 빼면) 요약도 바뀐다. 다른 덩어리 파일은 바뀌지 않는다 — 덩어리를 건너는 선은 그 선을 적은 블록의 덩어리 파일에 있다. 다시 뽑으면 바뀐 파일만 쓰고 그 이름을 알려 준다.
- id는 이름에서 나온다(`b_…` · `k_…`). 블록의 차례나 수가 바뀌어도 같은 이름은 같은 id다. 이름을 바꾸면 id도 바뀐다.
- `--one <파일>`: 덩어리를 모두 편 보드 한 파일도 쓴다. `ab check` · `check.mjs` · `ab inline`에는 이 파일을 넣는다(요약만 넣으면 셈 상자만 본다).
- `--engine <주소>`: `index.html`이 부를 엔진 주소(기본은 공용 주소). `index.html`은 없을 때만 쓴다.
- 멈추는 때(1, 아무것도 쓰지 않는다): `블록` 칸이 없거나 덩어리 이름으로 시작하지 않을 때 · 상태가 셋이 아닐 때 · 이름이 겹칠 때 · 받는것 · 주는것이 없는 블록을 가리킬 때. 모르는 줄은 건너뛰고 경고로 알린다. 자기 자신을 받거나 준다고 적힌 선은 그리지 않고 경고로 알린다. 파일 맨 앞의 BOM과 CRLF 줄 끝은 걷어 내고 읽는다. 자리의 파일이 있는지 · 블록 크기는 보지 않는다.
- 블록 폴더에서 덩어리를 없애도 뽑아 둔 그 덩어리 파일은 지우지 않고 알리기만 한다.
- 맥에서 풀어 쓴 꼴로 저장된 한글 폴더 · 파일 이름도 같은 이름으로 읽는다.

### ab req — 요구 번호 따라가기

요구 번호(`FR-1` 같은 것)가 보드의 어디에 닿는지 보고, PRD의 번호와 보드의 번호를 대 본다. 보드를 고치지 않는다. 번호 칸 `reqs`는 [data-format.md "reqs"](data-format.md)에 있다.

```sh
ab req <board-data.js>                  # 번호 표 — 번호마다 이름 · 상태 · 채우는 상자 · 그림 · 순서도 · 객체 · 데이터 · 일 · 시험 (마크다운 표)
ab req <board-data.js> FR-1             # 번호 하나 — 그 번호를 바꾸면 따라 볼 곳 + 계획서 줄 + ab impact의 "바뀌면 다시 볼 곳"
ab req <board-data.js> --prd docs/PRD.md # PRD 대 보기 (보드에 reqSource가 있으면 --prd만 줘도 된다)
ab req <board-data.js> --md out.md      # 번호 표를 파일로도
ab req <board-data.js> --strict         # 경고도 1로 끝낸다 (CI용)
```

**손으로 적지 않아도 번호가 붙는 곳(이어받기).** 그래서 `reqs`는 몇 곳에만 적어도 된다.

| 어디 | 번호 |
|---|---|
| 순서도 | 적은 `reqs` + 그 순서도를 보이는 상자(`rep.of`)가 `realization`으로 채우는 요구 |
| 객체 | 적은 `reqs` + 같은 id 상자가 `realization`으로 채우는 요구 |
| 그림 | 적은 `reqs` + 마디의 `reqs` + `of`가 가리키는 순서도 · 요구 · 객체 · 데이터 · 그림 · 상자의 번호 |
| 데이터 · 놓이는 곳 · 일 묶음(`wp`) · 카드 | 적은 `reqs`만 |

보드 맨 위에 `reqSource`가 있으면 `ab req <board-data.js>`(번호 표) 뒤에 PRD 대 보기가 저절로 붙는다.

번호 하나 보기에서 이어받은 것은 `seq_save ← 순서도 save`처럼 어디서 왔는지 붙는다. "계획서" 줄은 지금 `plan.mjs`가 그 번호(또는 그 순서도)를 적는 절이다.

**PRD에서 번호를 찾는 규칙.** 마크다운 표의 첫 칸, 또는 줄 머리(`- FR-1 …` · `### FR-1 …` · `1. FR-1 …`)에 있는 번호만 요구로 센다. 본문 속 번호는 "언급"으로만 센다. ` ``` ` 덩어리 안은 보지 않는다. 같은 번호를 표 한 줄과 "자세히" 제목에 다시 적은 것은 같은 요구로 본다(제목이 같거나 한쪽이 다른 쪽의 앞부분).

| 알림 | 세기 |
|---|---|
| PRD에는 있는데 보드에 없다 | 경고 |
| 보드에는 있는데 PRD에 없다(뺀 요구 `gone`은 빼고) | 경고 |
| PRD에서 한 번호가 다른 제목의 요구 둘 이상에 붙었다 | 경고 |
| PRD에 있는데 보드에서는 뺐다(`gone`) | 경고 |
| 번호 표: 요구 상자에 없는 번호를 가리킨다 · 같은 번호의 요구 상자가 둘 | 잘못 (1로 끝남) |
| 번호 표: 요구가 어디에도 이어지지 않았다 | 경고 |
| 번호 표: 카드 `refs`에만 있는 번호 | 알림 (세지 않음) |

- 끝 번호: 0 됨 · 1 잘못(번호 표) 또는 `--strict`에서 경고 · 없는 번호 · 읽지 못함 · 2 쓰는 법이 틀림.
- 견본: 메모 앱 보드와 [견본 PRD](../../../rust/tests/req/memo-prd.md) — 세 명령의 글이 `rust/tests/req/`의 견본과 바이트까지 같은지 `cargo test`와 `sh rust/tests/req.sh`가 본다.
- 카드의 `refs`는 따라가지 않는다(보이는 표일 뿐이다). 번호 표 끝에 "알림"으로 알리니, 따라가려면 `reqs`에도 적는다.

### 윈도우

`get-ab.sh`는 맥 · 리눅스용이다. 윈도우는 손으로 받는다.

1. 저장소의 `skills/archi-board/scripts/ab-release.txt`에서 `version` 줄(예: `ab-v0.2.0`)과 `x86_64-pc-windows-msvc` 줄의 확인값을 본다.
2. `https://github.com/gamercross/archi-board/releases/download/<version>/ab-x86_64-pc-windows-msvc.exe`를 받는다.
3. PowerShell에서 `(Get-FileHash .\ab-x86_64-pc-windows-msvc.exe -Algorithm SHA256).Hash.ToLower()`가 2의 확인값과 **같을 때만** `%USERPROFILE%\.archi-board\bin\ab.exe`로 옮긴다. 다르면 지운다.
