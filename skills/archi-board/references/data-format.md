# board-data.js 형식 (format 1)

보드는 두 파일이다. `index.html`이 **엔진**(`engine/v1/board.js` · `board.css`)과 **데이터**(`board-data.js`)를 불러온다.
데이터 파일은 `window.BOARD = { … }` 하나만 둔다. 엔진은 고치지 않는다 — 보드를 바꾸려면 이 파일만 고친다.

완성된 예시: [`examples/memo/board-data.js`](../../../examples/memo/board-data.js). 쓰고 나면 `scripts/check.mjs`로 점검한다.

## 맨 위 칸

| 칸 | 필수 | 뜻 |
|---|---|---|
| `format` | 예 | `1` — 엔진 `engine/v1/`과 짝 |
| `title` · `sub` | 예 · 아니오 | 위 띠의 이름과 한 줄 설명 |
| `start` | 아니오 | 처음 열 때 보여 줄 창 id. 없으면 처음 보는 사람 쪽에서는 첫 `view` 창, 만드는 사람 쪽에서는 객체 지도 → `main` 창 → 전체 |
| `frames` | 예 | 창 목록 |
| `elements` | 예 | 창 안의 ArchiMate 상자 |
| `relations` | 아니오 | 상자 사이 선 |
| `flows` | 아니오 | 창 사이의 굵은 흐름 |
| `tour` | 아니오 | "흐름 따라가기" 차례 |
| `lanes` · `usecases` | 아니오 | 창 아래 순서도(유즈케이스). 각 항목에 `story`를 더하면 이야기로 따라간다(엔진 1.3) |
| `objectMap` | 아니오 | 객체 지도 (layout `objects` 창이 있어야 한다) |
| `dataMap` | 아니오 | 데이터 지도 (layout `datamap` 창이 있어야 한다) |
| `insights` | 아니오 | 판단 · 차트 — 사람이나 AI가 매긴 값 (열지도 · 막대 · 흐름도). 엔진 1.1 이상 |
| `screens` · `images` | 아니오 | 화면 사진 카드 (layout `screens` 창). `images`는 패널 안 사진에도 쓴다 — 아래 "패널 안 사진" |
| `panelBudget` | 아니오 | 패널에서 먼저 보이는 글자 수(기본 600, 300~3000). 넘으면 뒤쪽 설명을 "더 보기"로 접는다. 단추 · 그림 · 표는 접지 않는다 |
| `cards` | 아니오 | 장면 · 단계 카드 (layout `cards` 창, 여러 개 가능) |
| `legend` | 아니오 | "읽는 법"에 더할 문단. `**굵게**`만 된다 |
| `matrixRows` · `rowNames` | 아니오 | 앱 × 유즈케이스 표 (layout `matrix` 창) |
| `arrange` | 아니오 | 창을 놓는 자리 |

## frames — 창

```js
{id: 'loop', kicker: '메인 흐름', title: '메모 한 바퀴', weight: 5, w: 1040, layout: 'ring', main: true,
 ring: ['bp_write', 'bp_save'], center: ['ba_user'],
 sub: '한 줄', desc: '창을 누르면 옆 칸에 나오는 설명', why: '이 크기인 까닭', recent: [['10/23', '최근 한 일']]}
```

- `weight` 1~5: 글자 크기와 중요도. `w`: 너비(px). 높이는 내용에 맞춰 엔진이 정한다.
- `layout`: `rows`(기본 — 층별 줄) · `ring`(가운데 고리, `ring`과 `center`에 상자 id) · `time`(이행 계획 · 간트 — 아래 "time — 간트" 절) · `objects` · `datamap` · `matrix` · `screens` · `cards` · `view`(처음 보는 사람용 한 장 — 아래). `insight`(엔진 1.4 — 보드 위에 판단 차트를 그린다. 아래 insights 절).
- `aud`: `'view'` 처음 보는 사람 · `'build'` 만드는 사람. 없으면 `view` 레이아웃은 `'view'`, 나머지는 `'build'`. `view` 창이 하나라도 있으면 위 띠에 전환이 생기고, 처음 보는 사람 쪽에서는 `'view'` 창 · 그 창들끼리의 흐름 · 그 창만 비추는 따라가기만 보인다(엔진 1.2).
  `objects` · `datamap` · `matrix` · `ring` · `screens`는 보드에 **하나씩만**.
- `main: true`인 창이 파란 테두리 메인 흐름이다(하나만 권함).
- `button: '이름'`을 주면 위 띠에 그 창으로 가는 단추가 생긴다.

## view — 처음 보는 사람용 한 장 (엔진 1.2)

그림 한 장 = 질문 하나. 위에서 아래로 띠가 있고 띠 안에 상자를 열로 놓는다. 쓰는 법과 쉬운 말 규칙은 [audience.md](audience.md).

```js
frames: [{id: 'big', kicker: '처음 보는 사람에게', title: '메모 앱은 이렇게 돈다', layout: 'view', w: 1700, cols: 4,
          rows: {3: '쓰는 차례'},          // 띠 이름 바꾸기(없으면 아래 기본 이름)
          sub: '그림이 답하는 질문', desc: '어떻게 읽나'}],
elements: [
  {f: 'big', id: 'v_user', t: 'bactor', n: '바쁜 사람', sub: '이름 아래 한 줄'},              // 자리가 없으면 띠 가운데로
  {f: 'big', id: 'v_idea', t: 'bevent', n: '생각이 떠오름', col: 0},                          // 시작 사건 — 갈매기 모양
  {f: 'big', id: 'v_flow', t: 'bprocess', n: '메모 남기기', col: 1, span: 3, kids: ['v_w', 'v_s']},   // 틀: 안의 단계를 차례로 저절로 잇는다
  {f: 'big', id: 'v_w', t: 'bprocess', n: '쓴다'}, {f: 'big', id: 'v_s', t: 'bprocess', n: '저장한다'},
  {f: 'big', id: 'v_api', t: 'acomp', n: '메모 서버', col: 2, see: 'ac_api'}                  // see: 만드는 사람 쪽 자세히(객체 · 창 · 상자 id)
]
```

| 칸 | 뜻 |
|---|---|
| `row` | 위에서 몇째 띠(소수 가능). 없으면 종류로: 동기 0 · 전략(능력 · 자원) 0.5 · 행위자 · 역할 1(누가 쓰나) · 업무 서비스 2(받는 도움) · 프로세스 · 사건 3(하는 일) · 프로그램 서비스 4 · 구성요소 · 접점 5(프로그램) · 데이터 · 업무 객체 6(남는 것) · 기술 서비스 · 산출물 7(바탕 기술) · 노드 · 시스템 소프트웨어 8(돌아가는 곳) · 이행 9(만드는 순서) |
| `col` · `span` | 열 자리(0부터, 소수 가능)와 차지하는 열 수. 없으면 그 띠의 가운데에 차례로 — 한 띠 안에서는 모두 주거나 모두 비운다. 틀(`kids`)은 `span`이 없으면 남은 폭을 채운다. 창의 `cols`(없으면 4 이상)로 열 수를 정한다 |
| `kids` | 이 상자를 틀로 만들고 안에 단계를 가로로 놓는다. `chain: false`면 단계 사이 선을 그리지 않는다. 단계는 같은 창의 상자여야 한다 |
| `sub` · `see` | 이름 아래 한 줄 · 옆 칸의 "만드는 사람 쪽에서 자세히 보기" |

- 선은 같은 창 안이면 **늘 보이는 꺾은선**으로 그린다. 틀과 그 안의 단계 사이에는 선을 그리지 않는다.
- 상태는 `done`이면 표시가 없고, 나머지만 귀퉁이에 쉬운 말(일부 · 아직 · 후보 · 뺌)로 보인다. 처음 보는 사람 쪽 옆 칸에는 코드 위치(`c`)가 나오지 않는다.

## time — 간트 (엔진 1.5)

시기와 일을 간트처럼 그린다. 시기(`plateau`)는 위쪽 가로축에 `col` 순서로 왼쪽 → 오른쪽, 일(`wp`)은 같은 `col` 시기 칸 아래 막대다.

```js
frames: [{id: 'road', title: '만드는 순서', layout: 'time', w: 2000}],
elements: [
  {f: 'road', id: 'pl_now', t: 'plateau', n: '11~12월', col: 0, s: 'part'},     // part = 지금인 시기 — 칸 전체가 강조된다
  {f: 'road', id: 'pl_next', t: 'plateau', n: '1~2월', col: 1, s: 'todo'},
  {f: 'road', id: 'wp_a', t: 'wp', n: '권리 합의', col: 0, span: 2, when: '11~2월', who: '나와 팀', s: 'part'}   // span: 몇 시기에 걸치나(기본 1)
]
```

- `who`가 있으면 `who`마다 가로 띠 한 줄로 묶고 띠 이름을 왼쪽에 쓴다. 한 띠 안에서 겹치지 않는 막대는 같은 줄을 쓴다.
- 상태는 때의 말로 보인다 — 일: `done` 끝 · `part` 하는 중 · `todo` 할 일, 시기: `done` 지남 · `part` 지금 · `todo` 앞으로. 창 머리의 셈은 일만 센다.
- 막대에는 이름(두 줄까지)과 `when`이 보인다. 띠가 없으면 `who`도 함께.

## elements — 상자

```js
{f: 'parts', id: 'ac_api', t: 'acomp', n: 'API 서버', d: '설명', s: 'done', c: 'server/api.js'}
```

| 칸 | 뜻 |
|---|---|
| `f` | 들어갈 창 id |
| `id` | 보드 전체에서 하나뿐인 id. 접두어 권장: `st_` `g_` `pr_` `ba_` `bp_` `ac_` `as_` `do_` `node_` `ts_` `wp_` `pl_` |
| `t` | 종류 — 아래 표 |
| `n` · `d` | 이름(두 줄까지 보임) · 설명 |
| `s` | 상태: `done` 있음 · `part` 일부 · `todo` 없음(점선) · `cand` 후보(점선) · `gone` 뺌. 상태가 없는 목표 · 원칙은 비워 둔다 |
| `c` | 코드 위치(파일 · 함수) |
| `ch` | (1.6) 바뀐 날 · 무엇 — 상자에 '바뀜' 표시가 붙는다. 아래 "요구 · 바뀐 상자" |
| `no` · `kind` · `accept` · `verify` · `tests` | (1.6) 요구(`requirement`) 상자의 칸 — 아래 "요구 · 바뀐 상자" |
| `rep` | (1.7) 보고서 — 상자를 누르면 옆 칸이 넓어지며 글 → 그림 → 표 → 원본이 나온다. 아래 "보고서" |
| `col` · `span` · `when` · `who` | `time` 창에서만: 시기 열 번호, (일) 몇 시기에 걸치나, 때와 사람 — 아래 "time — 간트" 절 |

배열로 써도 된다: `['parts', 'ac_api', 'acomp', 'API 서버', '설명', 'done', 'server/api.js', {추가 칸}]`.

**종류(t)** — ArchiMate 3 층

| 층 | 종류 |
|---|---|
| 동기 | `stakeholder` `driver` `assessment` `goal` `outcome` `principle` `constraint` `requirement`(1.6) |
| 전략 | `capability` `resource` `course` |
| 업무 | `bactor` `brole` `bprocess` `bservice` `bevent`(1.2) `bobject` `product` |
| 프로그램 | `acomp` `aiface` `aservice` `dobject` |
| 기술 | `node` `syssw` `tservice` `artifact` |
| 이행 | `plateau` `wp` |

## relations — 선

`['보내는 상자', '받는 상자', '관계']` — 관계: `realization` 실현 · `serving` 지원 · `assignment` 맡음 · `access` 읽고 씀 ·
`flow` 넘겨줌 · `triggering` 이어짐 · `influence` 영향 · `composition` 이룸 · `aggregation` 묶음 · `association` 관련.
창이 다른 상자끼리 이으면 평소에는 숨고, 상자를 누를 때 나타난다.

## 요구 · 바뀐 상자 (엔진 1.6)

요구(`t: 'requirement'`)는 동기 층 상자다. PRD의 요구 한 줄을 상자 하나로 둔다. 칸은 모두 고를 수 있다.

```js
{f: 'why', id: 'rq_keep', t: 'requirement', n: '끊겨도 쓴 글이 남는다', s: 'done',
 no: 'FR-1', kind: 'func', accept: '비행기 모드에서 쓴 메모가 다시 연결되면 서버에 올라가 있다.', verify: 'test', tests: ['tests/draft.test.js']}
```

| 칸 | 뜻 |
|---|---|
| `no` | 요구 번호(FR-1 · NFR-2). 상자 머리에 보인다. PRD · 작업 목록과 같은 번호를 쓴다 |
| `kind` | `func` 기능 · `nonfunc` 비기능(성능 · 보안 · 쓰기 쉬움) |
| `accept` | 인수 기준 — 다 됐는지 판정하는 한 문장(120자 안) |
| `verify` | 확인 방법 — `test` 시험 · `inspection` 검사 · `analysis` 분석 · `demonstration` 시연 (SysML · Mermaid requirementDiagram과 같은 넷) |
| `tests` | 이 요구를 확인하는 시험 파일. `verify: 'test'`면 비우지 않는다 |

- **채우는 상자 → 요구는 `realization` 선**이다(SysML · Mermaid의 *satisfies*). 시험은 `tests` 칸에 적는다(*verifies*). 요구가 목표 · 원칙을 이루면 요구 → 목표 · 원칙도 `realization`.
- 상태가 `done` · `part`인데 채우는 상자가 없으면 점검이 경고한다. 아직 아무것도 채우지 않는 요구는 `s: 'todo'`.
- ArchiMate 4는 제약(Constraint)을 따로 두지 않고 요구로 그린다. 새 보드는 `requirement`를 쓴다(`constraint`도 계속 읽힌다).

**바뀐 상자 — `ch`.** 어느 상자에든 `ch: '11/18 · 2초에서 3초로'`(바뀐 날 · 무엇)를 달면 상자에 '바뀜' 표시가 붙고, 상자 옆 칸과 창 옆 칸에 바뀐 상자 목록과 "바뀐 곳 모두 비추기"가 나온다. "보드 업데이트해줘"로 칸을 고칠 때 바뀐 상자에 단다. 다음 업데이트 때 지난 `ch`는 지우거나 새 날짜로 바꾼다.

**바뀌면 다시 볼 곳.** 선이 이어진 상자를 누르면 "이것이 바뀌면 — 다시 볼 곳 비추기"(요구면 "이 요구가 바뀌면")가 나온다. 엔진이 모으는 차례:
바로 이어진 상자 → 그 상자에서 한 번 더(동기 층으로는 올라가지 않는다) → 같은 id의 객체 → 그 객체가 쓰고 읽는 데이터 → 그 상자 · 객체가 나오는 순서도 → 시험(`tests`) · 코드(`c` · `files`).
보드에서 그 자리만 밝게 남고, 옆 칸에 목록이 나온다. 터미널에서는 `ab impact <board-data.js> <id>`가 같은 규칙으로 센다.

## 보고서 — `rep` (엔진 1.7)

상자에 `rep`를 달면 옆 칸이 보고서로 열린다: **이름 · 단계 → 설명글 → 그림 → 표 → 원본 → 이어진 것**(지금 있던 단추는 여기에 접혀 있다). `rep`가 없는 상자는 전과 똑같다.

```js
{f: 'map', id: 'fn_save', t: 'bservice', n: '메모를 저장한다',
 rep: {k: '기능적 모델 · 유스케이스',                 // 어느 단계인지 한 줄
       p: '쓴 글이 사라지지 않게 남기는 기능입니다.',     // 설명글 한 ~ 세 문장. 여러 문단이면 배열
       img: 'uc_save', cap: '유스케이스 다이어그램: 쓰는 사람이 저장한다',
       of: 'save',                                  // 표를 만들 곳: 순서도 · 객체 · 데이터 · 상자 id (여럿이면 배열)
       table: 'usecase',                            // 표 종류. 없으면 상자 종류와 of로 고른다
       rows: [['불편했던 것', '새로 고치면 글이 사라졌다']], // 저절로 안 나오는 줄만
       src: {t: '원문 한 줄', at: 'README · 저장', href: 'https://…'}}}   // 여럿이면 배열
```

| `table` | 쓰는 곳 | 저절로 나오는 곳 | 칸 |
|---|---|---|---|
| `req` | 요구 | 요구 칸(`no` · `kind` · `accept` · `verify` · `tests`) · `realization` 선 | 번호 · 종류 · 불편했던 것(손으로) · 인수 기준 · 확인 방법 · 나온 기능 · 채우는 상자 · 상태 |
| `usecase` | 기능 | `of` 순서도 · `story` · `usecaseNotes` | 이름 · 주 액터 · 시작 · 포함 관계(`must`) · 기본 흐름 · 갈래 · 끝나면 · 안 될 때 |
| `actor` | 사람 | 선 · 순서도 | 역할 · 하고 싶은 일 · 쓰는 기능 · 만나는 화면 · 나오는 순서 |
| `seq` | 동적 — 순서 | `of` 순서도의 `steps` | 차례 · 보내는 쪽 → 받는 쪽 · 하는 일 · 종류(요청 / 응답 / 스스로) · 조건(`loop` · `alt`). 줄을 누르면 순서도의 그 칸이 켜진다 |
| `state` | 동적 — 상태 | 손으로 쓴다 — 전이 하나가 한 줄 | 지금 상태 · 일어난 일 · 하는 일 · 다음 상태 |
| `class` | 정적 — 클래스 | 손으로 쓴다 — 클래스 하나가 한 줄 | 클래스 · 가진 것 · 하는 일 · 이어진 것(다중도) |
| `crc` | 정적 — 부품 하나 | `of` 객체 · 순서도 · 선 | 이름 · 설명 · 나오는 유스케이스 · 책임 · 협력 · 속성 · 관계 |
| `data` | 데이터 | `of` 데이터 | 무엇 · 필드 · 쓰는 곳 · 읽는 곳 · 한도 · 사라지는 때 |
| `layer` · `screen` · `check` | 구조 · 화면 · 확인 | 손으로 쓴다 | `rows`에 [이름, 값]. 열이 여럿이면 `cols: ['머리', …]`를 함께 |

- **그림과 표는 같은 내용이어야 한다.** 상태 표는 그림의 전이와 줄 수가, 클래스 표는 낱말과 다중도가 같다. 눌러 보거나 코드에서 확인한 것만 쓴다.
- 손으로 쓰는 칸은 배열이면 한 줄에 하나씩 보인다. 저절로 나온 줄과 이름이 같으면 저절로 나온 쪽을 쓴다.
- 줄이 여덟을 넘으면 일곱 줄만 먼저 보이고 "모두 보기"로 편다.
- 표 위의 표준 한 줄을 바꾸려면 `std`.
- 그림 대신 `dia: '<id>'`를 주면 보드의 `diagrams`에 있는 다이어그램을 그려 넣는다(카드도 같다). `img`를 함께 두면 그리개가 없을 때 그 사진을 쓴다.
- 그림은 `images`에 밝은 판 · 어두운 판을 함께 둘 수 있다: `images: {uc_save: {light: 'models/save.webp', dark: 'models/save.dark.webp'}}`.

## flows · tour

```js
flows: [['loop', 'parts', '부품이 일을 한다'], ['loop', 'why', '목표를 이룬다', 150]]   // 넷째 값: 위로 돌아가는 높이
tour:  [{t: '제목', f: ['loop'], ids: ['bp_write'], p: '설명 한두 문장'}]              // f: 비출 창, ids: 켤 상자
```

## lanes · usecases — 순서도

```js
lanes: {user: ['사용자', 'ba_user'], api: ['API 서버', 'ac_api']},     // 세로 줄 열쇠 → [이름, 상자 id]
usecases: [{id: 'save', f: 'parts', s: '저장', t: '메모를 저장한다', d: '한 줄', lanes: ['user', 'api'], steps: [
  ['user', 'api', '저장을 누른다', 'POST /api/notes'],          // [보내는 줄, 받는 줄, 하는 일, 코드]
  ['api', 'api', '길이를 본다'],                                  // 같은 줄이면 "안에서"
  ['api', 'user', '저장됨', '201', {r: true}],                    // r: 돌려주는 답(점선)
  ['api', 'user', '거절', '413', {r: true, alt: '너무 길면'}]      // alt: 그 경우에만 지나는 갈래 · loop: '다 될 때까지' 되풀이하는 칸마다(1.7, 보고서의 순서 표에 나온다)
]}]
```

- 순서도는 `f` 창의 아래쪽에 붙는다. `s`는 짧은 이름(카드 · 표에 쓰임), `t`는 긴 이름.
- `prop: true`인 유즈케이스는 아직 없는 기능 — 객체 지도의 선 · 따라가기에서 뺀다.

## story — 유저 스토리 (엔진 1.3 이상)

순서도 카드(객체 카드 안의 작은 순서도 · 창 아래 순서도의 ▶)를 누르면 **누가 무엇을 원해서 어떤 장면을 지나는지**가 먼저 열리고, 장면을 따라가면 순서도의 해당 칸이 같이 움직인다(지난 칸은 실선, 지금 칸은 굵게, 뒤는 흐리게).
`usecases`의 각 항목에 `story` 칸 하나를 더한다. **없어도 열린다** — 없으면 칸 하나가 장면 하나가 되고(제목 = 하는 일, 안에서 = 줄 이름 · 코드) 지금 보드가 그대로 이야기로 열린다.

```js
{id: 'save', t: '메모를 저장한다', steps: [ … ],
 story: {
   who: 'st_user', goal: 'g_fast', why: '적을 곳을 찾다가 잊는다',     // 누가 · 무엇을 · 왜
   summary: '한 줄 요약',                                               // 끝 장면에 나온다
   scenes: [
     {steps: [0], title: '글을 적고 저장을 누른다', sees: '입력칸에 글, 저장 단추', basis: ['web/app.js — 입력칸']},
     {steps: [3, 4], title: '데이터베이스에 한 줄 넣고 id를 받는다'}   // 여러 칸을 한 장면으로 묶어도 된다
   ],
   branches: [{at: 2, when: '로그인이 없으면', then: '401', end: '초안이 남는다'}]   // 장면 번호(0부터)에서 갈라지는 길
 }}
```

| 칸 | 뜻 |
|---|---|
| `who` · `goal` | 동기 창의 이해관계자 · 목표 상자 id(없으면 아무 상자나 된다). 그 상자의 이름과 설명을 가져와 "누가 · 무엇을"로 보인다 |
| `want` · `why` | `goal` 대신(또는 더해서) 직접 쓰는 "무엇을 · 왜". `why`를 비우면 `who`의 설명을 쓴다 |
| `scenes[].steps` | 이 장면이 맡는 칸 번호(0부터). 장면은 칸 순서대로, 한 칸은 한 장면에만 |
| `scenes[].title` | 장면 이름 — 사용자 말로. 비우면 칸의 "하는 일" |
| `scenes[].sees` | **사용자 눈에 보이는 것.** 화면에 안 보이면 비운다(그 칸은 "안에서 일어나는 일"만 나온다) |
| `scenes[].basis` | `sees`의 근거(화면 코드 · 화면 사진 위치). `sees`가 있는데 `basis`가 없으면 점검이 경고한다 |
| `branches` | `at` 장면에서 `when`이면 `then`(결과)로 갈라진다. 그 장면에는 "안 되면"으로, 끝 장면에는 "갈래"로 나온다 |

- 끝 장면은 `usecaseNotes`의 `end` · `fail`, 갈래, 이 이야기가 닿은 객체와 데이터, 다음 이야기로 이어진다.
- 값을 지어내지 않는다: 화면에서 확인하지 못한 `sees`는 쓰지 않는다. 문장은 짧게 — 장면 `title` 24자 · `sees` 30자 · `want` · `why` 30자 안팎(넘으면 경고, 두 배 넘으면 오류). `check.mjs`는 없는 칸 번호 · 겹치거나 뒤집힌 장면 · 없는 `who` · `goal`을 막는다.

## objectMap — 객체 지도

```js
objectMap: {
  packages: [{id: 'p_back', row: 1, l: 'app', n: '서버', d: '한 줄', ids: ['ac_api']}],   // row: 위에서 몇째 줄, l: app · bus · tec(색)
  objects: {
    ac_api: {name: 'API 서버', kind: '서버', one: '한 줄로 맡은 일', what: '무엇인가', why: '왜 따로 있나',
      how: ['안에서 도는 순서'], holds: ['가진 것 · 기억하는 것'], api: ['받는 입구 — 설명'], calls: ['부르는 것'],
      fails: ['실패하거나 막을 때'], rules: ['꼭 지키는 약속'], change: ['고칠 때 볼 것'], files: ['server/api.js'],
      parts: [/* 안에 든 부품 — 아래 "객체 안" */]}
  },
  laneMap: {conn: 'ac_connect'},     // 세로 줄이 상자와 다른 객체를 가리킬 때만
  extra: [['ac_api', 'node_db', '밤마다 백업']],   // 순서도에는 없지만 코드에서 이어지는 길(점선)
  usecaseNotes: {save: {when: '언제 시작', end: '끝나면 남는 것', fail: '안 될 때'}},
  journey: ['save', 'find']           // "전체 여정 따라가기" 차례
}
```

- 객체 id는 보통 상자 id와 같게 둔다 — 순서도의 세로 줄이 그 객체로 이어진다.
- 객체 사이 선은 엔진이 순서도의 화살표(답 제외)를 세어 그린다. 굵을수록 자주 오간다.

### 객체 안 — `parts` · `links` · `ports` (엔진 1.7)

객체를 누르면 오른쪽 칸에 글 → 안쪽 그림 → 표 셋(가진 것 · 하는 일 · 이어진 것) → 원본이 나온다. 그림 속 부품을 누르면 한 단계 더 들어가고, 위의 길이나 Esc로 나온다.
커피 자판기로 적으면 이렇다.

```js
objectMap: {
  repo: 'https://github.com/이름/저장소/blob/main/',          // 있으면 파일마다 "원본 열기"가 붙는다
  objects: {
    vending: {name: '커피 자판기', one: '돈을 받고 커피를 내준다',
      holds: ['남은 컵: 몇 개인지'],                           // 가진 것 — '이름: 무엇'
      api: ['커피 뽑기(돈, 고른 것): 커피 한 잔'],              // 하는 일 — '이름(받는 것): 주는 것'
      parts: [
        {id: 'coin', n: '돈 세기', d: '넣은 돈이 얼마인지 센다', has: ['넣은 돈: 원'], does: ['세기(동전): 넣은 돈'], fn: 'countCoin()', file: 'src/coin.js'},
        {id: 'brew', n: '커피 내리기', d: '고른 커피를 컵에 담는다', fn: 'brew()', file: 'src/brew.js',
         parts: [/* 한 단계 더 — 선택. 더 깊이는 안 들어간다 */], links: [/* 그 안의 선 */]}
      ],
      ports: [{id: 'in', n: '돈 넣는 곳', to: 'customer'}, {id: 'out', n: '컵 나오는 곳', to: 'customer'}],   // 밖과 이어진 자리. to: 객체 · 데이터 · 상자 id
      links: [['@in', 'coin', '동전'], ['coin', 'brew', '돈이 맞다는 말'], ['brew', '@out', '커피']]},          // [보내는 쪽, 받는 쪽, 오가는 것]. @는 포트
    customer: {name: '손님', one: '커피를 산다', table: 'actor'}   // 사람은 안쪽 대신 하고 싶은 일 · 쓰는 기능 · 만나는 화면
  }
}
```

- 부품은 **셋 ~ 여덟**. 이름은 하는 일로 짓는다("자리 계산", "선 긋기"). 함수 이름은 `fn`에만 쓴다.
- 코드에서 확인한 것만 적는다. 모르는 칸은 비운다. 줄 수 · 버전처럼 금방 틀리는 말은 쓰지 않는다.
- 선이 열셋을 넘으면 그림이 엉킨다. 부품을 묶거나 한 단계 안으로 옮긴다.
- `id`가 없는 예전 꼴 `parts: [{n, d, fn}]`도 그대로 된다(글 목록으로 나온다).

### 상자를 누르면 나오는 것

1. 상자에 `rep`가 있으면 그 보고서
2. 같은 id의 객체가 있거나 `see`가 객체 · 데이터를 가리키면 그것의 글 · 그림 · 표. 제목은 누른 상자의 이름이다 — 같은 것을 가리키는 상자에는 모두 같은 `see`를 단다
3. `see`가 다른 상자를 가리키면 그 상자의 것
4. 아무것도 없으면 저절로 만든 표: 요구는 명세, 사람은 액터, 순서도에 나오는 상자는 그 칸이 밝은 순서 표, 나머지는 이어진 것
5. 이어진 것도 없으면 설명(`d`)만

## dataMap — 데이터 지도

```js
dataMap: {
  stores: [{id: 'br', n: '브라우저', l: 'app', life: '이 브라우저에만', d: '설명'}],       // 데이터가 놓이는 곳 (l: app · tec)
  data: [{id: 'd_draft', st: 'br', n: '초안', k: "localStorage 'memo:draft'", one: '한 줄',
          shape: ['칸 — 뜻'], w: [['ac_web', '어떻게 쓰나']], r: [['ac_web', '어떻게 읽나']], v: [['ac_mask', '거치며 하는 일']],
          lim: '한도', life: '언제 사라지나', never: '남기지 않는 것', change: '바꿀 때 같이 고칠 곳', tests: ['tests/draft.test.js']}],
  flow: [{o: 'ac_web', t: '칸 이름', d: '한 줄', dm: ['d_draft']}],     // 맨 위 "한 줄 흐름"
  flowNote: '메모 하나가 저장되기까지'                                  // 그 옆의 한마디(선택)
}
```

- `w` · `r` · `v`의 첫 값은 객체 지도의 객체 id. 사람이 직접 하면 `null`.
- 모르는 칸은 비우거나 `'—'`. 지어내지 않는다.

## insights — 판단 · 차트 (엔진 1.1 이상)

코드에서 바로 읽히지 않고 **사람이나 AI가 판단해 매긴 값**(위험도 · 복잡도 · 진척 · 흐름의 양)을 그린다.
위 띠의 "판단 · 차트" 단추, 창 · 상자 · 객체 · 데이터 패널의 "판단 · 차트" 칸에서 열린다. 그리는 자리는 옆 패널이라 창 배치는 바뀌지 않는다.

```js
insights: [
  {id: 'risk', f: 'parts', type: 'heatmap', t: '부품별 걱정되는 정도', d: '한 줄',
   rows: ['ac_web', 'ac_api'], cols: ['보안', '시험', '결합'],
   values: [[1, 2, 2], [3, 1, null]],                       // 줄 × 칸. 모르면 null
   scale: {min: 1, max: 3, labels: ['낮음', '보통', '높음'], high: 'bad'},
   rubric: ['1 — …', '2 — …', '3 — …'],                    // 값의 기준
   notes: [['ac_api', '보안', '칸 하나의 근거']],
   basis: ['server/api.js — 근거 한 줄']},
  {id: 'status', type: 'bar', t: '상태', unit: '개', items: [['done', 9], ['part', 1], ['todo', 3]], basis: ['…']},
  {id: 'paths', type: 'sankey', t: '길', unit: '칸', links: [['ac_web', 'ac_api', 2]], basis: ['…']}
]
```

| 칸 | 필수 | 뜻 |
|---|---|---|
| `id` · `type` | 예 | 하나뿐인 id · `heatmap` `bar` `sankey` |
| `t` · `d` | 아니오 · 아니오 | 제목 · 한 줄 설명 |
| `f` | 아니오 | 이 판단이 속한 창 id. 그 창의 패널에도 나타나고, 열면 그 창으로 간다 |
| `basis` | **권함** | 근거 — 문자열이나 목록. 코드 위치나 까닭. 없으면 점검이 경고하고 패널에 "근거 없음"이 뜬다 |
| `of` | 아니오 | 더 걸고 싶은 상자 · 객체 · 데이터 id (아래 id는 자동으로 걸린다) |

- **heatmap**: `rows`(상자 · 객체 · 데이터 id나 글) × `cols`(글). `values`는 `rows` 수 × `cols` 수의 숫자, 모르면 `null`.
  `scale.high`가 `bad`(기본)면 큰 값이 붉고 `good`이면 큰 값이 옅다. `count`(엔진 1.7)는 좋고 나쁨이 아니라 많고 적음이라 파랑 한 색으로 칠한다. `labels`가 둘이면 양 끝 칸에만 붙는다. 색에만 기대지 않도록 칸에 숫자가 함께 보인다.
  `rubric`에 점수마다 무슨 뜻인지 적는다 — 같은 코드를 보고 사람마다 점수가 달라지지 않게.
- **bar**: `items`는 `[이름, 숫자]`. 이름이 `done · part · todo · cand · gone`이면 상태 색으로 그린다. `max`로 눈금 끝을 정한다.
- **sankey**: `links`는 `[보내는 쪽, 받는 쪽, 양]`. 한 방향이어야 한다(돌고 도는 길은 점검이 막는다). `unit`은 양의 단위.
- `rows` · `items` · `links`의 이름이 상자 · 객체 · 데이터 id이면 이름으로 바뀌고 눌러서 그 카드로 갈 수 있다.
- **저절로 세기 — `count`**(엔진 1.7): 보드에서 셀 수 있는 값은 손으로 적지 않는다. 보드를 고치면 숫자가 바로 어긋난다. `count`를 쓰면 `values` · `items` · `links` · `scale`은 적지 않는다.
  - heatmap: `count: ['links', 'steps']` — `cols`와 같은 수. `links`는 그 상자에 닿는 선, `steps`는 그 부품이 보내거나 받는 순서도 칸.
  - bar: `count: 'state'` — 상자를 상태(`s`)마다 센다. 없는 상태는 빠진다.
  - sankey: `count: 'calls'` — 순서도의 요청(답은 뺀다)을 부품끼리 센다. 객체 지도의 위 → 아래, 왼쪽 → 오른쪽으로 가는 것만 세므로 돌고 도는 길이 생기지 않는다.
- 값을 지어내지 않는다. 근거를 댈 수 없는 칸은 `null`로 두고 `basis`에 "확인 못 함"이라고 쓴다.
- 글은 짧게: 제목 24자 · 설명 50자 · `rubric` 한 줄 45자 · `notes` 45자 · `basis` 한 줄 55자 안팎. 넘으면 `check.mjs`가 경고하고 두 배를 넘으면 오류로 막는다. 상자 이름(`n`)은 22자, 설명(`d`)은 60자 안팎. 보드 위 차트 창은 목록을 3개까지만 보이고 나머지는 "패널에서 크게 보기"에서 보여 준다.

### 보드 위에 그리기 — layout 'insight' (엔진 1.4 이상)

패널을 열지 않아도 차트가 보드 위에 보이게 하려면 창 하나를 `layout: 'insight'`로 만든다. 첫 화면(처음 보는 사람)에 두려면 `aud: 'view'`를 함께 쓴다.

```js
{id: 'v_insight', kicker: '처음 보는 사람에게 · 판단 값', title: '판단은 이렇게 만든다', weight: 4, w: 1840,
 layout: 'insight', aud: 'view', cols: 2,             // cols: 차트를 몇 열로 놓을지(1~3, 기본 1)
 insights: ['ins_ux_gap', 'ins_flow', 'ins_status'],   // 그릴 차트 id — 비우면 insights 전부
 sub: '…', desc: '…', why: '…'}
```

- 차트마다 한 덩이로 나온다: 차트 · **① 값의 기준**(`rubric`) · **② 칸마다 붙은 근거**(`notes`) · **③ 근거 · 코드 위치**(`basis`) · 그 아래 **"이 값을 만든 순서"**.
- "만든 순서"는 **기준을 먼저 쓴다 → 값을 매긴다 → 근거를 단다 → 그린다** 네 칸이다. 엔진이 데이터를 읽어 갖춰졌는지(✓) · 모자란지(!) · 해당 없는지(–)를 보여 준다. 값의 범위 · 칸 수 · 근거 유무만 보고, `check.mjs` 점검을 대신하지는 않는다.
- 근거가 없으면 ③ 칸에 경고가 뜨고 "근거를 단다"가 !로 나온다. 열지도에 `rubric`이 없어도 !다(막대 · 흐름도는 기준이 필수가 아니라 –).
- 차트가 길면 멀리서 볼 때 요약 카드로만 보이므로 `cols`로 줄이거나 차트 수를 줄인다.
- 눌러서 크게 보려면 차트 머리의 "패널에서 크게 보기"를 누른다. 창 머리를 누르면 패널에 차트 목록이 열린다.
- `check.mjs`는 `insights`에 없는 차트 id를 잘못으로 막는다.

## 패널 안 사진 (선택)

옆 패널(상자 · 객체 · 판단 · 이야기 장면)에 **작은 사진 한 장**을 넣을 수 있다. 칸은 높이가 정해져 있어 사진이 늦게 떠도 글이 밀리지 않고, 누르면 큰 그림 창으로 열린다.

```js
images: {save: 'shots/save.webp'},                                  // 열쇠 → 경로 · 주소 · data: URI (경로는 board-data.js 기준). {light, dark}면 화면 밝기에 맞는 쪽(1.7)
usecases: [{ …, story: {scenes: [{steps: [0], title: '…', img: 'save'}]}}],   // 장면 사진 = 사용자가 보는 화면
insights: [{id: 'risk', …, img: 'risk'}],                           // 판단 · 차트 옆에 근거 사진
objectMap: {objects: {ac_web: {name: '웹 화면', img: 'save', …}}}   // 객체 카드 패널
```

- 사진은 **화면에서 직접 찍은 것**만 쓴다(지어낸 그림 금지). 가로 1600px 안팎 · webp 권장.
- `inline.mjs`로 한 파일로 묶으면 폴더 안 사진 경로가 `data:` 주소로 들어간다(6MB를 넘으면 경고). 외부 주소(`https:`)는 오프라인에서 깨지니 파일로 둔다.
- `check.mjs`는 `images`에도 없고 경로도 아닌 `img`를 잘못으로 막는다.

## screens · matrix (선택)

```js
screens: [{img: 'setup', t: '처음 켜면', url: 'index.html#setup', uc: 'boot', k: 0, els: ['ac_web'],
           mv: '움직이면 보이는 것', fe: ['프론트 쪽'], be: ['백엔드 쪽']}],
images: {setup: 'shots/setup.webp'},        // 경로 · 주소 · data: URI. img에 바로 주소를 써도 된다
matrixRows: ['ba_user', 'ac_web', 'ac_api'], rowNames: {ba_user: '사용자'}
```

## cards — 카드 창

장면 · 단계 · 스토리보드처럼 **같은 모양의 카드를 격자로** 늘어놓는 창. 창 하나에 카드 여럿, 이런 창을 여러 개 둘 수 있다.

```js
frames: [{id: 'onboard', title: '처음 쓰는 길', layout: 'cards', w: 3000, cols: 4, button: '온보딩',
          ch: 660,                     // 카드 높이(없으면 사진 있으면 사진+360, 없으면 660)
          imgRatio: 0.625,              // 사진 높이 / 너비
          links: [{t: '그림판 열기', href: 'storyboard.html'}],             // 옆 칸 맨 위 단추
          notes: {collection: 'onboard_notes', key: 'card', title: '더할 것', placeholder: '한 줄로'}}],
cards: [{f: 'onboard', id: 's1', no: '1', k: '장면 1 · 0:00', n: '켜짐과 인사', tag: '시작', s: 'done',
         img: 'shot1',                  // images 열쇠 또는 주소. 있으면 칸이 한 줄로
         lead: '굵게 보일 한 줄',
         sections: [{h: '보는 것', p: '글'}, {h: '하는 말', say: '말풍선'}, {h: '더할 것', list: ['…']}, {h: '만드는 법', code: [['무엇', 'file.js']]}],
         refs: ['FR-3'], els: ['ac_web'],  // 요구 번호 표 · 상자로 가는 단추
         to: ['s2'],                      // 이어지는 카드 (받는 카드에는 ← 표가 저절로 붙는다)
         links: [{t: '열어 보기', href: 'demo.html#s1'}], alt: false, sl: ''}]   // alt: 갈래 색, sl: 상태 표 글자 바꾸기
```

- `sections`의 칸마다 `p` · `say` · `list` · `code` 중 하나, `full: true`면 두 줄을 다 쓴다. `box: true`는 점선 상자(제안 · 후보), `badge`는 제목 옆 표. `list` 항목은 `'글'` 또는 `['글', '출처']`.
- 창의 `more: [{h: '제목', list: ['**굵게** 글'], ol: true}]`는 창을 눌렀을 때 옆 칸 위쪽에 보이는 목록이다.
- `notes`는 **claude.ai 아티팩트로 올렸을 때만** 적힌다(db 기능). 문서 `{[key]: 카드 id, text, done, at}`. 다른 곳에서는 안내 문구만 보인다.

## arrange — 자리

`[열, 열, …]`, 열은 `[줄, 줄, …]`, 줄은 `[창 id, …]`. 열은 왼쪽부터, 줄은 위부터 놓인다.
빠진 창은 첫 열 아래에 셋씩 붙는다. 예: `[[['objects'], ['data']], [['why'], ['road']], [['loop', 'parts']]]`.

## 버전

- 엔진 주소의 `v1`은 형식 1이다. v1 안에서는 칸을 **더하기만** 하고 뜻을 바꾸지 않는다 — 그래서 v1 엔진이 고쳐지면 모든 보드가 그대로 좋아진다.
- 형식을 깨는 바꿈은 `engine/v2/`와 `format: 2`로 따로 낸다.
