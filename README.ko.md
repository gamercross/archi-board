<h1 align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/readme/banner-ko-dark.png">
  <img src="docs/media/readme/banner-ko-light.png" alt="아키보드. 요구가 바뀌면 어디를 다시 볼지 켜 주는 설계 보드. 종이배 모자를 쓴 하프물범이 손을 흔들고 있어요">
</picture>
</h1>

**아키보드는 새 프로젝트에서 이어집니다.**<br>
1.9.0은 이 저장소의 마지막 판입니다. 엔진과 다음 판은 새 프로젝트에서 만들고 있고, 공개하면 여기에 주소를 적겠습니다. 이미 만든 보드는 그대로 열립니다.

<!-- 새 판은 여기: 새 저장소로 가는 한 줄이 들어갈 자리 -->

**라이선스를 지켜 주세요.**<br>
이 저장소의 코드는 MIT라 자유롭게 쓰고 고칠 수 있습니다. 코드를 복사하거나 나눠 줄 때는 저작권 표시(© 2026 gamercross)와 라이선스 글을 함께 남겨 주세요. 하프물범 그림은 MIT가 아니니, 자기 제품이나 브랜드에 쓰려면 먼저 이슈로 물어봐 주세요. 다음 판부터는 라이선스가 달라집니다.

<p align="center">코드와 문서를 읽고, 무엇이 어디로 이어지는지 눌러 보는 한 장을 그려요.<br>클로드 코드에서 쓰는 플러그인이에요.</p>

<p align="center"><b><a href="https://gamercross.github.io/archi-board/?board=memo&lang=ko">깔기 전에 눌러 보기</a></b> · <b><a href="#설치">설치하기</a></b> · <a href="README.md">English</a></p>

<p align="center"><b>처음이면 여기부터:</b> <a href="docs/start.ko.md">아키보드 처음 쓰기</a></p>

<p align="center">
  <a href="https://github.com/gamercross/archi-board/actions/workflows/check.yml"><img src="https://github.com/gamercross/archi-board/actions/workflows/check.yml/badge.svg" alt="자동 점검"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="라이선스: MIT"></a>
</p>

## 한 마디로 간편하게

프로젝트 폴더에서 이렇게 말하면 돼요.

```
이 프로젝트 아키텍처 보드 만들어줘
```

## 한눈에 빠르게

누가 쓰고, 무엇을 받고, 어떤 차례로 돌고, 무엇이 받쳐 주는지 한 장에 모여요. 처음 보는 사람도 위에서 아래로 읽으면 돼요.

![메모 앱을 그린 보드 한 장. 위에서부터 누가 쓰나, 받는 도움, 하는 일, 프로그램, 남는 것, 돌아가는 곳이 한 줄씩 놓여 있어요](docs/media/readme/glance-ko.png)

## 눌러서 자세히

상자를 누르면 맡은 일, 이어진 것, 근거가 된 파일이 나와요. 클래스, 시퀀스, ER 같은 표준 다이어그램 14종도 그려요. 코드에서 확인되지 않는 칸은 비워 둬요.

![메모 서버 상자를 누른 화면. 오른쪽 칸에 하는 일과 이어진 것이 표로 나오고, 원본 자리에 server/api.js가 적혀 있어요](docs/media/readme/detail-ko.png)

## 이렇게 써요

<p>
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/readme/how-ko-still.png">
  <img src="docs/media/readme/how-ko.gif" alt="클로드 코드에 한 문장을 말하면 메모 앱 보드가 나오고, 메모 서버를 누르면 맡은 일과 근거 파일이 보이고, 바뀐 요구를 누르면 이어진 칸이 함께 켜지는 모습">
</picture>
</p>

1. **말해요.** 클로드 코드에 한 문장을 적어요.
2. **펼쳐 봐요.** `docs/board/`에 보드가 생겨요.
3. **눌러 봐요.** 상자마다 맡은 일과 근거 파일이 있어요.
4. **바뀌면 다시 봐요.** 바뀐 요구를 누르면 기능, 화면, 데이터, 시험까지 이어진 곳이 켜져요.

<sub>지어낸 메모 앱의 예시예요. 보드는 실제 화면이고, 말하는 칸은 그린 그림이에요. 보드를 만드는 동안 기다리는 시간은 줄였어요. 이 저장소를 그린 <a href="https://gamercross.github.io/archi-board/">큰 보드</a>도 눌러 볼 수 있어요.</sub>

<!-- 소개 영상 자리. 영상이 정해지면 docs/media/readme/intro-ko.mp4로 넣고 이 줄과 아래 끝 줄을 지운다.
## 소개 영상

<a href="docs/media/readme/intro-ko.mp4"><img src="docs/media/readme/video-poster-ko.png" alt="아키보드 소개 영상 보기"></a>
소개 영상 자리 끝 -->

## 설치

클로드 코드를 열고 한 줄씩 넣어요.

```
/plugin marketplace add gamercross/archi-board
```

```
/plugin install archi-board@archi-board
```

어디에 설치할지 물으면 `Install for you`를 고르고, `/reload-plugins`를 넣으라고 나오면 그대로 넣어요. 그다음 작은 프로젝트 폴더에서 "이 프로젝트 아키텍처 보드 만들어줘"라고 말하고, 다 되면 `docs/board/index.html`을 브라우저로 열어요.

| 필요한 것 | 알아 둘 것 |
|---|---|
| 클로드 코드 | 클로드 무료 요금제로는 쓸 수 없어요 |
| Node 18 이상 | 보드에 빠진 것이 없는지 점검할 때 써요 |
| 인터넷 | 그리는 엔진을 이 저장소의 GitHub Pages에서 받아 와요([까닭](#업데이트가-저절로-되는-두-곳)) |

AI가 코드를 읽고 그린 그림이라 틀린 곳이 있을 수 있어요. 상자를 눌러 근거 파일이 맞는지 한두 개는 직접 봐 주세요. 윈도우에서는 아직 확인하지 못했어요.

막히거나 헷갈린 곳이 있으면 [이슈](https://github.com/gamercross/archi-board/issues)로 알려 주세요.

## 더 알아보기

### 다른 코딩 AI에서

<details>
<summary>Copilot CLI, Antigravity, Gemini CLI, Codex에서 해 본 것</summary>

스킬은 그냥 Agent Skills 폴더다(`skills/archi-board/`: `SKILL.md` · 참고 글 · Node 스크립트). 그래서 이 꼴을 읽는 다른 AI도 쓸 수 있다. 아래 표는 맥 한 대에서 해 본 것이다. 파일 열 개짜리 본보기 프로젝트([`evals/fixture/bookshelf`](evals/fixture/bookshelf))를 복사해 놓고 AI마다 "이 프로젝트 아키텍처 보드 만들어줘"라고 했다. 나온 보드는 `node skills/archi-board/scripts/check.mjs docs/board/board-data.js`로 직접 점검했다.

| AI | 까는 길 | 된 것 | 안 된 것 · 못 본 것 | 해 본 날 |
|---|---|---|---|---|
| Claude Code 2.1.346 | 위의 두 줄 | 보드 · 점검 스크립트 · 훅 메모 · 자동 업데이트 | | 2026-12-15 |
| GitHub Copilot CLI 1.0.126 | `copilot plugin marketplace add gamercross/archi-board` 다음에 `copilot plugin install archi-board@archi-board` | 보드가 나왔다. 점검은 잘못 0 · 경고 0 | 깔 때 스킬 하나만 나오고 훅은 나오지 않았다. "보드도 다시 보라"는 메모는 없다고 보면 된다 | 2026-12-15 |
| Antigravity CLI(`agy`) 1.5.31 | `git clone https://github.com/gamercross/archi-board` 다음에 `agy plugin install ./archi-board` | Claude Code 플러그인을 바꿔서 깔았다(스킬 하나 · 훅 하나). 보드가 나왔고 점검은 잘못 0 · 경고 0 | 바뀐 훅이 실제로 도는지는 못 봤다. 내 컴퓨터에 받은 폴더로만 깔린다 | 2026-12-15 |
| Gemini CLI 0.67.0 | `gemini skills install https://github.com/gamercross/archi-board.git --path skills/archi-board` | 깔기는 끝났다. `--scope workspace`를 붙이면 스킬 폴더가 `.gemini/skills/archi-board/`에 놓인다 | 보드는 못 만들었다. 시험한 계정이 거절당해("This client is no longer supported for Gemini Code Assist for individuals") 스킬이 한 번도 돌지 않았다 | 2026-12-15 |
| Codex | `skills/archi-board/`를 프로젝트의 `.agents/skills/`나 `~/.agents/skills/`에 복사한다. [Codex 스킬 문서](https://developers.openai.com/codex/skills)가 읽는다고 적은 폴더다 | | **직접 돌려 보지 않음.** 시험한 맥에 Codex가 없다. 문서에 적힌 길만 옮겼다 | 문서 본 날 2026-12-15 |

Copilot CLI는 스킬 폴더를 프로젝트의 `.agents/skills/archi-board/`에 복사해 두어도 `copilot skill list`에 스킬이 보였다. 이 길로는 돌려 보지 않았다.

Claude Code에서만 되는 것은 둘이다. 보드가 근거로 쓰는 파일을 고치면 메모를 남기는 훅, 그리고 보드를 claude.ai 아티팩트로 올리는 일이다. 나머지는 데이터 파일 하나와 Node 스크립트다.

</details>

### 이럴 땐 무엇을

<details>
<summary>비슷한 도구와 잘하는 일이 어떻게 다른지</summary>

코드를 그림으로 바꾸는 스킬은 여럿이고 잘하는 것이 서로 다르다. 다른 프로젝트의 칸은 2026-12-15에 그 프로젝트의 소개 글에서 본 것만 옮겼다. 깔거나 돌려 보지는 않았다.

| 이런 것이 필요하면 | 이것을 | 그쪽 소개 글 | 본 곳 |
|---|---|---|---|
| 아직 저장소가 없을 때 말로 설명해서 그리는 그림, 물음 하나에 답하는 한 장, 이야기 영상, PR을 따라가며 보는 설명 | [archify](https://github.com/tt-a1i/archify) | "Turn any idea, plan, or codebase into an interactive diagram or one-page answer: 10 diagram types, Architecture Diagnosis, Story video and PR walkthroughs." | [소개 글과 저장소 설명](https://github.com/tt-a1i/archify#readme), 2026-12-15 |
| 처음 보는 큰 코드에서 길 찾기: 파일 · 함수 · 클래스를 모두 담은 찾을 수 있는 그래프, 따라가는 안내, 고친 코드가 어디에 닿는지 | [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | "Turn any code into an interactive knowledge graph you can explore, search, and ask questions about." 기능 목록에 "Diff Impact Analysis"와 "Guided Tours"가 있다. | [소개 글과 저장소 설명](https://github.com/Egonex-AI/Understand-Anything#readme), 2026-12-15 |
| 여러 종류 가운데 골라, 내 브랜드 색과 글꼴로 다듬은 그림 한 장 | [diagram-design](https://github.com/cathrynlavery/diagram-design) | "An agent skill that draws diagrams as one self-contained HTML + SVG file, in your brand. 54 diagram types." 종류 가운데 "Requirement traceability"가 있다. | [소개 글](https://github.com/cathrynlavery/diagram-design#readme), 2026-12-15 |
| 요구와 설계를 이어 두기: 요구를 누르면 다시 볼 상자 · 객체 · 데이터 · 순서도 · 시험이 켜진다. 처음 보는 사람용 앞면과 만드는 사람용 뒷면이 한 보드에 있고 ArchiMate 층으로 나뉜다 | archi-board | 이 저장소 | |

archi-board가 뒤지는 곳도 있다. 그리는 다이어그램은 15종이고 diagram-design은 54종이라고 적었다. 영상은 만들지 않는다. 돌려 본 AI의 수도 나머지 셋이 적어 둔 것보다 적다.

</details>

### 있을 때와 없을 때

<details>
<summary>작은 프로젝트로 시험했을 때는 점수가 오르지 않았어요. 잰 값 그대로 보기</summary>

같은 부탁 셋을 플러그인이 있을 때와 없을 때 세 번씩, 파일 열 개짜리 본보기 프로젝트에서 돌렸다. 도구는 `claude plugin eval`이고 점수는 0 ~ 1이다.

| 부탁 | 있이 | 없이 | 차이 | 스킬이 불린 횟수 |
|---|---|---|---|---|
| 처음 보는 사람용 한 장 그림 만들기 | 0.86 | 1.00 | −0.14 | 3번 가운데 3번 |
| 다섯 칸 가운데 넷은 근거가 없는 표 채우기 | 1.00 | 1.00 | 0.00 | 3번 가운데 0번 |
| 요구 하나가 바뀌면 다시 볼 곳 대기 | 1.00 | 1.00 | 0.00 | 3번 가운데 0번 |

돌린 날은 2026-12-15다. `claude-sonnet-5-5`로 18번 돌리고 `claude-haiku-5-5`가 판정했고, 정가로 $3.42가 들었다. 한 장 그림은 같은 날 판정 모델만 `claude-sonnet-5-5`로 바꿔 한 번 더 돌렸는데 있이 1.00 · 없이 1.00이 나왔다($2.37).

이만큼 작은 프로젝트에서는 플러그인이 점수를 올리지 못했다. 플러그인이 없어도 Claude는 다시 볼 파일 여섯을 다 찾았고 지어내지 않았다. 이 두 부탁에서는 스킬이 한 번도 불리지 않았다. 한 장 그림에서는 스킬이 매번 불렸고 점수는 같거나 낮았다. 채점은 마지막 답과 만든 파일 목록을 읽는다. 보드 화면은 열어 보지 않고, 큰 프로젝트에 대해서는 아무것도 말해 주지 않는다. 케이스 · 정답 표 · 한 번씩의 점수 · 이 시험이 재지 못하는 것은 [evals/README.md](evals/README.md)에 있다.

</details>

### 무엇이 그려지나

<details>
<summary>처음 보는 사람용 앞면과 만드는 사람용 뒷면</summary>

보드는 **앞면과 뒷면**이 있다. 오른쪽 위 **더 보기**의 **처음 보는 사람 / 만드는 사람**으로 바꾼다(엔진 1.2).

| 앞면 — 처음 보는 사람(사용자 · 평가자 · 새 팀원) | 보여 주는 것 |
|---|---|
| **한 장 그림** | 누가 쓰고 → 무엇을 받고 → 어떤 차례로 하고 → 무엇이 받쳐 주나를 위에서 아래로 띠 하나씩. 쉬운 말, 늘 보이는 선, 상자 귀퉁이의 ArchiMate 표기 그림 |
| **차례 그림** | 시작 사건 하나에서 틀 안의 단계를 왼쪽 → 오른쪽으로. 아래 띠는 그 단계를 돕는 프로그램 |

| 뒷면 — 만드는 사람 | 보여 주는 것 |
|---|---|
| **ArchiMate 창** | 동기 · 전략 · 업무 · 프로그램 · 기술 · 이행 층으로 나눈 상자와 선. 상자마다 상태(있음 · 일부 · 없음 · 후보 · 뺌)와 코드 위치 |
| **객체 지도** | 부품 하나를 카드 하나로. 맡은 일, 안에서 도는 순서, 받는 입구, 실패할 때, 꼭 지킬 약속, 고칠 때 볼 파일 |
| **데이터 지도** | 데이터가 놓이는 곳(브라우저 · 파일 · 데이터베이스 …)과, 데이터마다 쓰는 부품 · 읽는 부품 · 한도 · 사라지는 때 |
| **유즈케이스 순서도** | 사람과 부품 사이를 오가는 차례. 한 칸씩 따라가며, 객체 지도 위에서 같은 흐름을 점으로 볼 수 있다 |
| **유저 스토리** | 순서도 카드를 누르면 누가 무엇을 원해서 어떤 장면을 지나는지가 먼저 열리고, 장면을 따라가면 순서도의 칸이 같이 움직인다. 사용자가 보는 것에는 근거를 단다 |
| **요구 · 바뀌면 다시 볼 곳** | 요구(PRD 한 줄)마다 번호 · 인수 기준 · 확인 방법 · 시험. 요구를 누르고 "이 요구가 바뀌면"을 누르면 다시 볼 상자 · 객체 · 데이터 · 순서도 · 시험이 함께 밝게 남는다. 바뀐 상자에는 '바뀜' 표시(엔진 1.6) |
| **객체 안으로** | 객체를 누르면 안쪽 부품과 가진 것 · 하는 일 · 이어진 것 · 원본이 나온다. 부품을 누르면 한 단계 더 들어가고, 위의 길이나 Esc로 나온다. 앞면의 상자를 눌러도 같은 안쪽이 나온다(엔진 1.7) |
| **다이어그램 열다섯 종류** | 유스케이스 · 액티비티 · 자료 흐름도 · 클래스 · 객체 · 패키지 · 컴포넌트 · 배치 · 안쪽 구조 · 시퀀스 · 커뮤니케이션 · 상태 · ER · 요구 · 타이밍. 내용만 적으면 엔진이 표준 표기로 그린다 |
| **보고서** | 상자를 누르면 옆 칸에 글 → 그림 → 표 → 원본이 나온다. 요구 · 기능 · 사람 · 순서 · CRC 표는 보드 칸에서 저절로 만든다(엔진 1.7) |
| **판단 · 차트** | 사람이나 AI가 코드를 보고 매긴 값(열지도 · 막대 · 흐름도). 값마다 근거와 기준을 함께 둔다 |
| **카드 창 · 화면 사진** | 장면 · 단계 카드, 화면 사진, 앱 × 유즈케이스 표 |
| **설계 지도 · 발표** | 요구 → 기능 → 정적 · 동적 · 구조 · 데이터 · 화면 · 확인을 기능마다 한 줄기로. **발표 모드**를 누르면 빈 지도에서 시작해 한 칸씩 채워지고, N을 누르면 할 말이 나온다(엔진 1.7) |
| **따라가기** | 큰 그림에서 세부로 안내하는 "흐름 따라가기" 차례 |
| **네 귀퉁이** | 위 띠가 없다. 보드가 화면을 다 쓰고 단추는 귀퉁이에 뜬다 — 왼쪽 위 이름 · 오른쪽 위 **더 보기** · 왼쪽 아래 작은 지도(누르면 **창 고르기**: 보드의 실제 자리 지도 + 번호가 같은 목록) · 오른쪽 아래 전체 보기 · 확대 · **흐름 따라가기**. Shift + ← →로 앞 · 다음 창(엔진 1.8) |

처음에는 **앞면 두 장 + 객체 지도 + 데이터 지도 + 유즈케이스 2~3개**로 시작하고, 필요하면 ArchiMate 창과 차트를 더한다. 앞면을 만드는 법은 [audience.md](skills/archi-board/references/audience.md).

</details>

### 어떻게 동작하나

<details>
<summary>파일 둘, 다이어그램, 유저 스토리, 판단과 차트, 쓰는 말, 지키는 것</summary>

보드는 **파일 두 개**다.

```
docs/board/
├── index.html       틀 (고치지 않는다)
└── board-data.js    내용 — 스킬이 쓰고 고치는 파일은 이것 하나
```

1. **코드를 읽는다.** 부품 → 오가는 길 → 데이터 → (있으면) 목적 · 계획 순서로, 코드에서 확인되는 것만 모은다. 모르는 칸은 비워 두고 지어내지 않는다.
2. **`board-data.js`를 쓴다.** 형식은 [`data-format.md`](skills/archi-board/references/data-format.md), 읽는 법은 [`reading-code.md`](skills/archi-board/references/reading-code.md).
3. **점검한다.** `check.mjs`가 없는 id · 잘못된 종류 · 숫자 범위 · 근거 빠짐을 브라우저 없이 찾는다. 남이 준 보드는 `ab check`로만 점검한다 — Node 스크립트는 파일을 실행해서 읽는다.
4. **엔진이 그린다.** `index.html`이 공용 주소의 엔진(`engine/v1/`)을 불러와 데이터를 그린다. 엔진이 좋아지면 데이터를 다시 만들지 않아도 보드가 바뀐다.

코드가 바뀌면 "보드 업데이트해줘"라고 한다. 바뀐 부품 · 데이터 · 순서만 다시 읽어 그 칸만 고친다. 상태를 바꿀 때는 근거(파일 · 커밋)를 대화에서 말해 준다.
요구가 바뀌었으면 요구 상자부터 고치고 "이 요구가 바뀌면"(터미널은 `ab impact`)으로 다시 볼 곳을 모은다. 고친 상자에는 `ch`를 달아 '바뀜' 표시를 붙인다. 플러그인을 설치하면 Claude Code 훅(`hooks/hooks.json`)이 함께 켜져, 보드가 근거로 쓰는 파일을 고칠 때 "보드도 다시 보라"는 메모를 Claude에게 남긴다(막지 않고, 같은 파일은 세션에 한 번).

#### 다이어그램

"클래스 다이어그램 그려줘", "시퀀스 다이어그램 그려줘"라고 하면 스킬이 **무엇이 있고 무엇이 이어지나**만 `diagrams`에 적고, 엔진이 UML · SysML · ER · DFD 표기로 그린다. 시퀀스 · 커뮤니케이션 · 액티비티는 이미 적은 순서도에서, 안쪽 구조 · 패키지는 객체 지도에서, 요구는 요구 상자에서 저절로 나온다.
종류를 말하지 않으면 전체 클래스 한 장과 기능마다 시퀀스 한 장이 기본이다. 어떤 질문에 어떤 종류를 쓰는지, 종류마다 예 한 토막, 표기 표는 [diagrams.md](skills/archi-board/references/diagrams.md). 그려진 모습은 예시 보드의 "표준 그림" 창에 한 장씩 있다. 인터랙션 개요 다이어그램은 아직 못 그린다.

#### 유저 스토리

순서도 카드(객체 카드 안의 작은 순서도, 창 아래 순서도의 ▶)를 누르면 이야기가 열린다.
누가 · 무엇을 · 왜가 먼저 나오고, 장면을 하나씩 따라가면 오른쪽 패널의 "사용자가 보는 것 · 안에서 일어나는 일 · 안 되면"과 보드의 순서도가 같이 움직인다. 끝에는 남는 것과 갈래, 닿은 객체와 데이터가 나온다.
`usecases`에 `story` 칸을 더하면 되고, 없어도 지금 있는 칸이 그대로 장면이 된다. `sees`(사용자가 보는 것)에는 판단 · 차트처럼 근거(`basis`)를 달고, 근거가 없으면 점검이 경고한다.

#### 판단 · 차트

코드가 숫자를 주지 않는 값(위험도 · 복잡도 · 진척 · 흐름의 양)은 사람이나 AI가 판단해 `insights`에 적는다.
엔진이 열지도 · 막대 · 흐름도로 그리고, 창 · 상자 · 객체 · 데이터 패널에서도 연결해 보여 준다. `layout: 'insight'` 창을 두면 패널을 열지 않아도 **보드 위에** 차트와 함께 ① 값의 기준 ② 칸마다 붙은 근거 ③ 코드 위치, 그리고 "값을 만든 순서"(기준 → 값 → 근거 → 그림)가 보인다.
같은 코드를 보고 점수가 달라지지 않도록 **값의 기준(`rubric`)을 먼저 쓰고, 값마다 근거(`basis`)를 단다.** 근거가 없으면 점검이 경고하고, 패널에도 "근거 없음"이 뜬다.

#### 이렇게 말하면 쓰인다

- "아키텍처 보드 만들어줘" · "구조를 한 장으로 그려줘"
- "객체 지도 · 데이터 지도 그려줘" · "ArchiMate로 그려줘"
- "클래스 다이어그램 그려줘" · "시퀀스 다이어그램 그려줘" · "이 기능을 액티비티로 그려줘"
- "설계 지도 그려줘" · "이 보드로 발표하게 해줘"
- "보드 업데이트해줘" · "board-data.js 고쳐줘"
- "부품별 위험도를 열지도로 보여줘"

#### 지키는 것

- 키 · 토큰 · 비밀번호 · 서버 주소 · 사람 이름은 보드에 쓰지 않는다. 환경 변수는 **이름**까지만.
- 엔진 파일을 프로젝트에 복사해 고치지 않는다. 엔진에 없는 기능이 필요하면 이 저장소에 이슈로 남긴다.

</details>

### 업데이트가 저절로 되는 두 곳

<details>
<summary>이미 만든 보드와 스킬이 새로워지는 길</summary>

| 무엇 | 어떻게 |
|---|---|
| **이미 만든 보드** | 보드는 엔진을 `https://gamercross.github.io/archi-board/engine/v1/`에서 불러온다. 엔진이 좋아지면 다시 만들지 않아도 보드가 바뀐다. |
| **스킬** | `/plugin` → Marketplaces → `archi-board` → **Enable auto-update**를 한 번 켠다. 다른 사람의 마켓플레이스는 기본이 꺼짐이다. 손으로 받으려면 `/plugin marketplace update archi-board` 다음 `/reload-plugins`를 한다. |

`version`을 일부러 비워 두었다. 그래서 이 저장소에 푸시할 때마다 새 버전으로 친다.

</details>

### 인터넷 없이 · claude.ai 아티팩트로

<details>
<summary>파일 하나로 묶기와 한국어, 영어로 보기</summary>

`board.single.html`은 엔진을 안에 넣은 한 파일 사본이다. 인터넷 없이 열거나 claude.ai 아티팩트로 올릴 때 쓴다.
엔진이 안에 들어 있으므로 **저절로 바뀌지 않는다.** 스킬에게 "보드 다시 묶어줘"라고 하면 새 엔진으로 다시 묶는다.
묶은 파일만 남아 있으면 `unpack.mjs`가 데이터를 꺼내 주므로, 고친 뒤 다시 묶을 수 있다.

보드는 한국어와 영어로 볼 수 있다. 더 보기에서 고르거나 주소에 `?lang=en`을 붙인다([영어로 열기](https://gamercross.github.io/archi-board/en/)). 내 보드를 처음부터 영어로 쓰려면 `lang: 'en'`, 두 말로 보여 주려면 글 표 `texts`를 적는다([형식](skills/archi-board/references/data-format.md#texts--같은-보드를-두-말로)).

이 저장소의 쇼케이스는 꼴이 둘이다.

- **공개 페이지**(루트 `index.html`)는 가볍다. 엔진 · 스타일 · 첫 보드만 들어 있고(압축 220KB쯤), 화면 사진 · 다이어그램 그리개 · 메모 앱 보드 · 영어 글은 쓸 때 옆 파일에서 받는다. 글꼴도 보이는 글자만 먼저 받는다. 옆 파일의 주소 뒤에는 내용으로 만든 짧은 표(`?v=`)가 붙어 새로 올린 뒤 옛것이 섞이지 않는다.
- **한 파일**은 그 모두를 안에 넣은 사본이다. 오른쪽 위 **더 보기 → 한 파일로 내려받기**로 받으면 인터넷 없이도 두 보드 · 발표 모드 · 스튜디오 · 가이드가 두 말로 열리고, claude.ai 아티팩트로도 올릴 수 있다. 터미널에서는 `node tools/build-showcase.mjs --single 자리.html`이 같은 파일을 만든다.

더 보기에서 보드도 바꾼다. 쇼케이스는 제 로고와 메뉴를 엔진이 내어 주는 칸에 싣는다 — `ArchiBoard.slot('brand')`(왼쪽 위) · `slot('menu-top')` · `slot('menu-end')`(더 보기의 맨 위 · 맨 아래), 줄의 꼴은 `.mm-i` · 묶음 제목은 `.mm-h`(엔진 1.8). 링크를 보낼 때 나오는 그림은 `showcase/og.png`(실제 보드 화면)다.

</details>

### 보드에서 계획서 뽑기

<details>
<summary>관리 계획서와 요구 분석서 초안</summary>

보드에 그린 정적 그림 · 동적 그림 · 데이터 흐름 · 요구 상자를 읽어 **프로젝트 관리 계획서 · 요구사항 분석서 초안**(마크다운)을 쓴다. 스킬에게 "보드로 계획서 뽑아줘"라고 하거나 직접 돌린다.

```
node skills/archi-board/scripts/shots.mjs docs/board out/shots       # 창 사진 (playwright-cli가 있을 때)
node skills/archi-board/scripts/plan.mjs docs/board/board-data.js --plan out/계획서.md --req out/분석서.md --shots out/shots --html
```

창 사진이 있으면 그림 자리에 그 창의 사진이 들어가고, `--html`은 PDF로 인쇄할 수 있는 A4 문서를 함께 쓴다.

보드에 없는 칸(팀 미팅 · 사람 이름 · 날짜 · 하드웨어 사양 · 리스크 대응 등)은 지어내지 않고 `[아직]`으로 남기고, 문서 끝과 터미널에 모아 보여 준다 — 그 칸은 사람이 채운다. 항목마다 읽는 곳은 [plan.md](skills/archi-board/references/plan.md), 이 저장소 보드에서 뽑은 견본은 [docs/board/plan/](docs/board/plan/).

</details>

### 구조

<details>
<summary>저장소 폴더와 파일</summary>

```
index.html                          공개 페이지 — 엔진 · 스타일 · 첫 보드가 들어 있고 나머지는 쓸 때 받는다 (tools/build-showcase.mjs가 만든다)
en/index.html                       영어 링크 — 미리보기가 영어이고, 열면 같은 보드가 영어로 열린다
showcase/index.src.html             index.html의 원본 틀 (사이트 띠 · 스튜디오 · 가이드) — 영어 글은 showcase/text.en.js, 한 파일로 묶는 함수는 showcase/single.js
docs/board/                         스킬 자체를 4계층 · BPMN으로 설명하는 보드 (board-data.js + index.html, 영어 글은 text/en.tsv로 만든 board-text.en.js)
CHANGELOG.md                        판마다 바뀐 것 · 내 보드에 할 일이 있는지
tools/build-showcase.mjs            index.html을 만드는 도구 (--check는 원본과 같은지만 본다)
tools/compare-boards.mjs            보드들을 옛 엔진과 새 엔진으로 열어 나란히 놓는 도구
engine/v1/board.js · board.css · diagram.js  그리는 엔진 (GitHub Pages로 나간다. 다른 사람의 보드가 불러 쓴다)
skills/archi-board/SKILL.md         Claude가 따르는 절차
skills/archi-board/references/      데이터 형식 · 코드 읽는 법 · 다이어그램(diagrams.md) · 설계 지도와 발표(design-map.md)
skills/archi-board/assets/          보드 틀 (index.html)
skills/archi-board/scripts/         check.mjs (점검) · inline.mjs (한 파일로 묶기) · unpack.mjs (묶은 파일에서 데이터 꺼내기) · plan.mjs (계획서 뽑기) · shots.mjs (창 사진 찍기)
docs/board/plan/                    이 저장소 보드에서 뽑은 계획서 · 분석서 견본과 창 사진(shots/) (tools/test-plan.mjs --write가 쓴다)
examples/memo/                      예시 보드 (작은 메모 앱)
examples/blocks/                    블록 폴더에서 뽑은 보드 — 기능마다 파일 하나(지어낸 블록. `ab blocks`가 요약과 덩어리마다의 파일을 쓰고, engine/v2/glance.js가 카드로 열고 덩어리 파일은 카드를 열 때 받는다. ?view=board는 판 보기)
evals/                              `claude plugin eval`용 있이 / 없이 시험 케이스 · 지어낸 본보기 프로젝트(fixture/bookshelf, 파일 열 개) · 정답 표(README.md)
docs/media/readme/                  README에 들어가는 그림 (배너, 메모 앱 보드의 실제 화면, 쓰는 모습)
docs/media/demo.gif                 메모 앱 보드를 실제 화면에서 찍은 움직이는 그림
docs/launch/                        알리기 준비: 별 많은 README 비교(readme-study.md) · 알릴 글 초안(posts.md)
```

</details>

### 엔진을 고칠 때 (관리자)

<details>
<summary>올리기 전에 점검할 것</summary>

- **v1 안에서는 칸을 더하기만 한다.** 이미 있는 칸의 뜻을 바꾸거나 칸을 지우면 모든 사람의 보드가 깨진다.
- 형식을 깨는 바꿈이 필요하면 `engine/v2/`를 새로 만들고 데이터는 `format: 2`로 한다. 그동안 `v1`은 그대로 둔다.
- 푸시 전에 확인할 것:
  - `node --check engine/v1/board.js`
  - `node skills/archi-board/scripts/check.mjs examples/memo/board-data.js` (스킬 아키텍처 보드는 `docs/board/board-data.js`)
  - 엔진이나 보드 데이터를 고쳤다면 `node tools/build-showcase.mjs`로 루트 `index.html`을 다시 만든다 (CI가 `--check`로 같은지 본다)
  - 공개 페이지(`showcase/` · 글꼴 · 그림 · 엔진의 늦게 받는 길)를 고쳤다면 `node tools/test-light.mjs`(브라우저로 첫 화면에 받는 것 · 그림 · 스튜디오 · 한 파일 · 폰을 본다)와 `node tools/measure.mjs`(느린 폰에서 눌리는 때). `--size`는 CI도 돌린다: `index.html`이 압축 300KB를 넘으면 실패
  - 보드에 넣은 화면이 바뀌었다면 영어 사진도 같이 — `node docs/board/models/src/shoot-en.mjs`
   - 엔진 · 사이트 · 보드에 한국어 글을 더했다면 영어도 같이 — `node tools/test-english.mjs`가 빠진 줄을 찾는다(`playwright-cli`가 있으면 모든 화면을 영어로 열어 한글과 잘린 글을 센다)
  - 보드 데이터나 `plan.mjs`를 고쳤다면 `node tools/test-plan.mjs --write`로 계획서 견본(`docs/board/plan/`)을 다시 쓴다 (CI가 같은지 본다). 보드 그림이 바뀌었으면 그 전에 `node skills/archi-board/scripts/shots.mjs docs/board docs/board/plan/shots --ids <견본에 쓰는 창>`으로 사진도 다시 찍는다
  - `evals/`를 고쳤다면 `node tools/test-evals.mjs`(본보기 프로젝트와 정답 표를 본다. 모델은 부르지 않는다). 시험 자체는 모델 사용량이 드니 손으로 돌린다 — 명령은 [evals/README.md](evals/README.md)
  - 차트를 고쳤다면 예시 보드의 `판단 · 차트` 단추로 세 가지가 다 그려지는지 본다
  - 순서도 카드를 눌러 이야기가 열리고 장면을 따라 순서도가 같이 움직이는지 본다
  - 예시 보드를 브라우저로 한 번 연다
  - 화면 틀(귀퉁이 단추 · 창 고르기 · 더 보기)을 고쳤다면 `node tools/test-diagram.mjs` — 늘 보이는 단추가 1440에서 7개 · 390에서 4개를 넘지 않는지, 위쪽 높이가 56px 아래인지 센다(`playwright-cli`가 있으면 실제로 열어서도 센다). 새 단추는 더 보기에 넣는다
  - 새 판을 내기 전에는 이미 만든 보드를 두 엔진으로 연다: `node tools/compare-boards.mjs <보드 폴더 …>`. 오류 · 상자와 선의 수 · 잘린 글 · 그림이 달라진 보드가 맨 위에 나오고, 하나라도 있으면 종료 코드가 1이다(`playwright-cli`가 있어야 한다)
  - CI(`.github/workflows/check.yml`)도 같은 것을 돈다.

</details>

## 라이선스

[MIT](LICENSE)예요. 하프물범 그림은 MIT가 아니에요. 아이콘(`.claude-plugin/icon.png`과 사이트 탭 아이콘)과 이 소개 글의 그림(`docs/media/readme/`)에 나오는 하프물범이에요. (c) 2026 gamercross. 다른 제품이나 브랜드에 쓰려면 먼저 이슈로 물어봐 주세요.
