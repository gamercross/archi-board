# 다이어그램 — 내용만 적으면 표준 표기로 그린다

`board-data.js`의 `diagrams`에 **무엇이 있고 무엇이 이어지나**만 적는다. 상자 모양 · 화살표 · 마름모 · 틀은 엔진(`engine/v1/diagram.js`)이 UML 2.5.1 · SysML · ER · DFD 표기로 그린다.
SVG나 사진을 손으로 만들지 않는다. 밝은 화면 · 어두운 화면 · 발표용 큰 글자는 저절로 바뀐다.
그리개를 직접 부를 때는 `ArchiDiagram.svg(그림, {board, lang: 'en'})`처럼 말을 넘긴다(안 넘기면 한국어). 그리개가 스스로 붙이는 글만 바뀐다. 이름과 말은 영어로 적은 보드를 넘긴다.

아래 예는 모두 메모 앱 보드(`examples/memo/board-data.js`)에 그대로 넣으면 그려진다(시험이 그려 본다).
그려진 모습은 [아키보드 보드](https://gamercross.github.io/archi-board/)의 "표준 그림" 창에 열다섯 종류가 한 장씩 있다.

## 부르면 이 차례로 한다

"클래스 다이어그램 그려줘", "시퀀스 다이어그램 그려줘", "이 기능을 액티비티로 그려줘", "이 프로젝트를 다이어그램으로 그려줘"일 때.

1. **보드가 있나 본다.** 없으면 [SKILL.md](../SKILL.md)의 "새로 만들 때"로 보드를 먼저 만든다. 다이어그램만 원해도 순서도(`usecases`)와 객체 지도(`objectMap`)는 적는다. 그림 대부분이 여기서 저절로 나온다.
2. **종류를 고른다.** 사용자가 이름을 말했으면 그것. 아니면 아래 "무엇을 보이고 싶은가"에서 고르고 무엇을 왜 골랐는지 한 줄로 말한다.
   넓게 부탁했으면("다이어그램 그려줘") 기본은 **전체 클래스 한 장 + 기능마다 시퀀스 한 장**이다.
3. **전체 클래스 한 장**(`cls_all`). 코드에서 이 프로그램이 다루는 것(모델 · 표 · 타입)을 찾아 클래스 열둘 안쪽으로 적는다. 이름 · 속성 · 관계 · 다중도는 코드에 있는 것만. 모르는 다중도는 비운다.
4. **기능마다 시퀀스 한 장**(`seq_<기능>`). 기능을 `usecases`에 한 칸씩 적고 `{type: 'sequence', of: '<유즈케이스 id>'}` 한 줄로 부른다. 차례를 두 번 적지 않는다.
   갈림길이 많은 기능은 같은 `of`로 액티비티도 한 장 낸다.
5. **보드에 잇는다.** 그 이야기를 하는 상자의 `rep`에 `dia: '<id>'`. 한 상자에 여럿이면 `dia: ['seq_save', 'act_save']` — 그림 위에 이름 줄이 생긴다.
   설계 지도가 있으면 정적 칸에 클래스, 동적 칸에 시퀀스를 넣는다. 설계 지도가 없으면 카드 창 하나(`layout: 'cards'`, `fit: true`)에 한 장씩 늘어놓는다.
6. **점검하고 눈으로 본다.** `check.mjs`가 없는 id · 모르는 선 · 틀린 다중도 · 겹친 자리 · 한도를 잡는다. 잘못과 경고를 0으로 만든 뒤 브라우저에서 열어 본다.

## 무엇을 보이고 싶은가

| 보이고 싶은 것 | 종류 | `type` | 저절로 나오는 곳(`of`) | 한도(마디 · 선) |
|---|---|---|---|---|
| 누가 무엇을 하러 오나 | 유스케이스 | `usecase` | 유즈케이스 id 목록 | 12 · 16 |
| 일이 어떤 차례로 흐르고 어디서 갈라지나 | 액티비티 | `activity` | 유즈케이스 id · 시퀀스 id | 16 · 20 |
| 자료가 어디서 나와 어디로 가나 | 자료 흐름도 | `dfd` | — | 10 · 14 |
| 무엇이 있고 서로 어떻게 이어지나 | 클래스 | `class` | 객체 id 목록 | 12 · 18 |
| 실제 값이 들어가면 어떤 모습인가 | 객체 | `object` | — | 8 · 10 |
| 폴더 · 모듈이 무엇에 기대나 | 패키지 | `package` | `'objects'`(객체 지도의 묶음) | 10 · 12 |
| 부품이 무엇을 내놓고 무엇을 쓰나 | 컴포넌트 | `component` | — | 10 · 12 |
| 무엇이 어느 컴퓨터 · 서버에 놓이나 | 배치 | `deployment` | — | 10 · 12 |
| 부품 하나의 속은 어떻게 생겼나 | 안쪽 구조 | `composite` | 객체 id(`parts` · `links` · `ports`) | 14 · 18 |
| 누가 누구에게 어떤 순서로 말하나 | 시퀀스 | `sequence` | 유즈케이스 id | 7 · 12 |
| 같은 말을, 누가 누구와 이어졌나로 | 커뮤니케이션 | `communication` | 유즈케이스 id · 시퀀스 id | 7 · 12 |
| 누가 언제 무엇을 하나, 누르면 무엇이 반응하나 | 타이밍 | `timing` | — | 4 · 12 |
| 누르거나 시간이 지나면 어떤 상태가 되나 | 상태 | `state` | — | 10 · 14 |
| 표와 표가 어떻게 이어지나 | ER | `er` | — | 8 · 10 |
| 요구를 어떻게 확인하고 무엇이 나왔나 | 요구 | `requirement` | 요구 상자 id | 8 · 10 |

- 한도를 넘으면 점검이 경고한다. 글자를 줄이지 말고 **그림을 둘로 나눈다**.
- 저절로 나오는 그림은 원천(순서도 · 객체 지도 · 요구 상자)을 고치면 따라 바뀐다. 되도록 이쪽을 쓴다.
- `timing`은 UML의 가로 시간 축과 달리 **시간이 위에서 아래로** 흐른다(휴대폰에서 읽히게). `press: true`인 일부터 다음 누름 앞까지가 "눌렀을 때의 반응"으로 묶인다.
- **아직 못 그리는 것: 인터랙션 개요 다이어그램.** 달라고 하면 없다고 말하고 액티비티로 대신할지 묻는다.

## 적는 꼴

```js
diagrams: {
  cls_two: {type: 'class', t: '그림 제목',
    nodes: [{id: 'user', n: '사용자', row: 0, col: 0}, {id: 'memo', n: '메모', row: 0, col: 1}],
    edges: [['user', 'memo', 'assoc', '쓴다', {a: '1', b: '0..*'}]],
    note: '그림 아래 한 줄'}
}
```

- 마디 `{id, n, k, l, row, col}`: `k`는 모양(안 적으면 그 종류의 첫 모양), `l`은 색(`mot` · `str` · `bus` · `app` · `tec` · `imp` · `pla`), `sub`는 이름 아래 작은 글(컴포넌트 · 패키지 · 배치), `st`는 «꼬리표».
- 선 `[보내는 id, 받는 id, 종류, 말, {…}]`: 종류를 안 적으면 그 종류의 첫 선. 마지막 칸에 다중도 `a` · `b`, 역할 `ra` · `rb`, 나가고 들어가는 쪽 `from` · `to`(`l` · `r` · `t` · `b`).
- 자리는 `row`(위에서) · `col`(왼쪽에서). 안 적으면 알아서 놓는다. 선이 엉키면 자리를 적는다.
- 묶음 `groups: [{id, n, ids: ['마디 id', …]}]`: 종류에 따라 시스템 경계 · 겹친 상태 · 폴더 · 입체 상자가 된다. 묶음의 `ids`에 다른 묶음 id를 넣을 수 있다.
- `todo: true`: 그림에 적으면 전체가, 마디에 적으면 그 마디만 점선 테두리(아직 없는 것)로 그려진다.
- `wide: {…}`: 발표 칸에 눕힐 때만 바꿀 것. `wide: {note: '', at: {user: [0, 0], memo: [0, 1]}}`.
- 저절로 나온 그림에 덧대기: `nodes` · `edges`는 더하거나 같은 id를 덮고, `drop: ['id']`는 빼고, `at: {id: [row, col]}`은 자리만 바꾼다.
- 같은 클래스를 두 번 적지 않기: 원본 하나(`model: true` — 그리지 않는다)에 모두 적고, 그림마다 `from: '<원본 id>', pick: ['id', …]`로 골라 쓴다. `detail: 'concept'`은 타입을 떼고, `'name'`은 이름만 남긴다.

상자에서 부르는 법(`dia` · `hl` · 여럿 · 표)은 [내용 파일 형식 · 보고서](data-format.md)에 있다. `{dia: '<id>', noPres: true}`는 발표할 때 그 그림을 감춘다.

## 종류마다 예 한 토막

### 기능 — 유스케이스 · 액티비티 · 자료 흐름도

```js
diagrams: {
  uc_memo: {type: 'usecase', system: '메모 앱',
    nodes: [{id: 'user', k: 'actor', n: '바쁜 사람'}, {id: 'write', n: '메모를 저장한다'}, {id: 'login', n: '로그인을 확인한다'}, {id: 'resend', n: '다시 보낸다'}],
    edges: [['user', 'write'], ['write', 'login', 'include'], ['resend', 'write', 'extend']]},

  act_find: {type: 'activity', of: 'find'},     // 순서도에서 저절로

  act_save: {type: 'activity', lanes: [{id: 'web', n: '웹 화면'}, {id: 'api', n: 'API 서버'}],
    nodes: [{id: 's', k: 'start', lane: 'web'}, {id: 'draft', n: '초안을 남긴다', lane: 'web'}, {id: 'ask', n: '메모를 보낸다', lane: 'web'}, {id: 'd', k: 'decision', lane: 'api'},
      {id: 'put', n: '한 줄 넣는다', lane: 'api'}, {id: 'keep', n: '다시 보내기 단추를 보인다', lane: 'web'}, {id: 'e', k: 'end', lane: 'api'}, {id: 'x', k: 'flowend', lane: 'web'}],
    edges: [['s', 'draft'], ['draft', 'ask'], ['ask', 'd'], ['d', 'put', 'flow', '[로그인했으면]'], ['d', 'keep', 'flow', '[아니면]'], ['put', 'e'], ['keep', 'x']]},

  dfd_save: {type: 'dfd',
    nodes: [{id: 'user', k: 'ext', n: '사용자', row: 0, col: 0}, {id: 'save', k: 'process', n: '메모 받기', row: 0, col: 1}, {id: 'notes', k: 'store', n: 'notes', row: 0, col: 2}],
    edges: [['user', 'save', 'dflow', '글'], ['save', 'notes', 'dflow', '쓴 사람 · 글 · 때']]}
}
```

### 정적 — 클래스 · 객체 · 패키지 · 컴포넌트 · 배치 · 안쪽 구조

```js
diagrams: {
  cls_memo: {type: 'class',
    nodes: [{id: 'user', n: '사용자', attrs: ['이름: String'], ops: ['저장을 누르기()'], row: 0, col: 0},
      {id: 'memo', n: '메모', attrs: ['글: String', '쓴 때: Date', '/ 글자 수: Integer'], row: 0, col: 1},
      {id: 'item', n: '적은 것', abstract: true, row: 1, col: 1}, {id: 'draft', n: '초안', ops: ['이어 쓰기(): 메모'], row: 1, col: 0}],
    edges: [['user', 'memo', 'assoc', '쓴다', {a: '1', b: '0..*'}], ['user', 'draft', 'comp', '가진다', {a: '1', b: '0..1'}], ['memo', 'item', 'gen'], ['draft', 'item', 'gen']]},

  cls_parts: {type: 'class', of: ['ac_web', 'ac_api']},     // 객체 지도의 부품을 클래스로: holds는 속성, api는 오퍼레이션, calls에 적힌 부품 이름은 의존 화살표

  obj_memo: {type: 'object',
    nodes: [{id: 'u', n: '나 : 사용자', slots: ['이름 = 김메모'], row: 0, col: 0}, {id: 'm', n: '장보기 : 메모', slots: ['글 = 우유 두 개'], row: 0, col: 1}],
    edges: [['u', 'm', 'link', '쓴다']]},

  pkg_memo: {type: 'package',
    nodes: [{id: 'web', n: 'web', sub: '화면', row: 0, col: 0}, {id: 'server', n: 'server', sub: '요청을 받는 곳', row: 0, col: 1}, {id: 'tests', n: 'tests', sub: '자동 시험', row: 1, col: 0}],
    edges: [['web', 'server', 'dep', '부른다'], ['tests', 'web', 'import']]},

  pkg_auto: {type: 'package', of: 'objects'},     // 객체 지도의 묶음에서 저절로

  cmp_memo: {type: 'component',
    nodes: [{id: 'web', n: '웹 화면', sub: 'web/app.js', row: 0, col: 0}, {id: 'note', k: 'iface', n: '메모 저장', row: 0, col: 1}, {id: 'api', n: 'API 서버', sub: 'server/api.js', row: 0, col: 2}, {id: 'db', n: '데이터베이스', l: 'tec', row: 0, col: 3}],
    edges: [['api', 'note', 'provide'], ['web', 'note', 'require'], ['api', 'db', 'dep', '쓴다']]},

  dep_memo: {type: 'deployment',
    nodes: [{id: 'app', n: 'app.js', row: 0, col: 0}, {id: 'api', n: 'api.js', row: 0, col: 1}, {id: 'db', k: 'node', n: '데이터베이스', row: 0, col: 2}, {id: 'push', n: '알림 보내기', todo: true, row: 1, col: 1}],
    groups: [{id: 'phone', n: '내 휴대폰', st: 'device', ids: ['app']}, {id: 'srv', n: '서버', ids: ['api', 'push']}],
    edges: [['app', 'api', 'comm', 'HTTPS'], ['api', 'db', 'comm', 'SQL']]},

  in_api: {type: 'composite', of: 'ac_api'}     // 객체의 parts · links · ports에서 저절로
}
```

### 동적 — 시퀀스 · 커뮤니케이션 · 상태

```js
diagrams: {
  seq_memo: {type: 'sequence', of: 'save'},     // 순서도에서 저절로. steps의 loop · alt가 되풀이 · 조건 틀이 된다

  seq_hand: {type: 'sequence',
    lifelines: [{id: 'user', k: 'actor', n: '사용자'}, {id: 'web', n: '웹 화면'}, {id: 'api', n: 'API 서버'}],
    msgs: [['user', 'web', '저장을 누른다'], ['web', 'web', '초안을 남긴다'], ['web', 'api', '메모를 보낸다'], ['api', 'web', '저장됨', {r: true}], ['web', 'user', '다시 보내기 단추']],
    frames: [{k: 'alt', from: 3, to: 4, guard: '로그인했으면', else: [{at: 4, guard: '아니면'}]}]},     // from · to · at은 msgs의 차례(0부터)

  com_memo: {type: 'communication', of: 'save'},     // 시퀀스와 같은 원천. 말은 두 참여자를 잇는 선 하나에 번호로 모인다

  tm_save: {type: 'timing',
    lanes: [{id: 'user', n: '사용자'}, {id: 'web', n: '웹 화면'}, {id: 'api', n: 'API 서버', l: 'tec'}],
    events: [['0초', 'user', '저장을 누른다', {press: true}],     // [언제, lane id, 무엇, {press: true}]. 언제가 앞 줄과 같으면 한 번만 적힌다
      ['0초', 'web', '단추를 잠근다'], ['0.3초', 'api', '메모를 적는다'], ['0.5초', 'web', '저장됨을 띄운다']]},

  st_memo: {type: 'state',
    nodes: [{id: 's', k: 'start'}, {id: 'draft', n: '초안', acts: ['do / 적는 동안 남긴다']}, {id: 'sent', n: '보내는 중'}, {id: 'saved', n: '저장됨'}, {id: 'e', k: 'end'}],
    edges: [['s', 'draft', 'tr', '글을 적는다'], ['draft', 'sent', 'tr', '저장을 누름'], ['sent', 'draft', 'tr', {ev: '답이 옴', guard: '안 받으면'}], ['sent', 'saved', 'tr', {ev: '답이 옴', guard: '받으면', act: '초안을 지운다'}], ['saved', 'e']]}
}
```

### 데이터 · 요구 — ER · 요구

```js
diagrams: {
  er_memo: {type: 'er',
    nodes: [{id: 'user', n: 'users', attrs: ['PK id', 'name'], row: 0, col: 0}, {id: 'write', k: 'rel', n: '쓴다', row: 0, col: 1}, {id: 'notes', n: 'notes', attrs: ['PK id', 'FK owner', 'text', 'at'], row: 0, col: 2}],
    edges: [['user', 'write', 'rel', '', {a: '1'}], ['write', 'notes', 'rel', '', {b: 'N'}]]},

  req_keep: {type: 'requirement', of: 'rq_keep'}     // 요구 상자의 번호 · 글 · 인수 기준 · 확인 방법 · 시험과, 채우는 상자에서 저절로
}
```

## 표기 표

| 종류 | 마디 모양(`k`) | 선(`edges`의 셋째 칸) |
|---|---|---|
| `usecase` | `uc` 타원 · `actor` 사람. `system`을 적으면 경계 네모 | `assoc` 실선 · `include` · `extend` 점선 화살표 «» · `gen` 빈 삼각 · `dir` 화살표 |
| `activity` | `action` 둥근 네모 · `start` · `end` · `flowend` · `decision` · `merge` 마름모 · `fork` · `join` 막대 · `object` 네모. `lanes`는 맡은 이마다 한 칸 | `flow` 흐름(조건은 `[대괄호]`) · `oflow` 객체 흐름 |
| `dfd` | `process` 동그라미 · `store` 위아래 줄 · `ext` 네모 | `dflow` |
| `class` | `class` 세 칸(이름 · 속성 · 오퍼레이션). `/ 이름`은 파생 속성, `abstract: true`는 기울인 이름, `st: 'interface'` | `assoc` 연관 · `dir` 방향 · `gen` 일반화(빈 삼각) · `real` 실현(점선 빈 삼각) · `agg` 집합(빈 마름모) · `comp` 합성(찬 마름모) · `dep` 의존(점선 화살표). 마름모는 보내는 쪽(전체)에 붙는다 |
| `object` | `obj` — `이름 : 클래스`에 밑줄, `slots: ['칸 = 값']` | `link` |
| `package` | `pkg` 폴더. 묶음(`groups`)도 폴더 | `dep` · `import` · `access` · `merge` 점선 화살표 |
| `component` | `comp` 컴포넌트 · `iface` 공 | `provide` 내놓는다(공까지 실선) · `require` 쓴다(반원) · `dep` · `assoc` |
| `deployment` | `art` 산출물(종이 표시) · `node` 입체 상자 · `comp`. 묶음은 입체 상자 | `comm` 통신 길 · `deploy` · `manifest` · `dep` 점선 화살표 · `flow` 화살표 |
| `composite` | `part` 부품 · `port` 테두리의 작은 네모 | `flow` · `link` |
| `sequence` | `lifelines`의 `k: 'actor'`면 사람 | `msgs`: 실선 요청 · `{r: true}` 점선 응답 · `{async: true}` 기다리지 않는 요청 · 자기에게 보내면 고리. `frames`: `loop` · `alt` · `opt` · `par` · `break` · `ref` |
| `timing` | `lanes`(누가, 셋까지가 읽기 좋다) · `events`(한 일에 한 줄) | 선은 적지 않는다 — 누름 묶음 안에서 차례대로 저절로 잇는다 |
| `communication` | `life` — `: 이름` 네모 | 짝마다 실선 하나, 말은 `번호: 말`. `*`는 되풀이, `[ ]`는 조건, 화살표는 말이 가는 쪽 |
| `state` | `state` 둥근 네모(`acts: ['entry / …']`) · `start` · `end` · `history` · `choice`. 묶음은 겹친 상태 | `tr` — `'사건 [조건] / 하는 일'` 또는 `{ev, guard, act}` |
| `er` | `entity`(`PK` 밑줄 · `FK`) · `rel` 마름모 | `rel` — `{a: '1', b: 'N'}` |
| `requirement` | `req` 요구 · `uc` 유스케이스 · `tb` 꼬리표 네모 · `box` | `refine` · `satisfy` · `verify` · `derive` · `trace` 점선 화살표 «» |

## 지키는 것

- 코드에서 확인한 것만 그린다. 모르는 다중도 · 타입은 비우고, 아직 없는 것은 `todo: true`.
- 그림의 말과 상자의 표 · 글이 같아야 한다. 클래스 · 상태 · 순서 표는 그림에서 저절로 나오니 두 번 적지 않는다.
- 한 그림은 한 질문에만 답한다. 전체 클래스는 이름 위주로, 타입까지 적는 것은 기능별 그림으로.
- 사람 이름 · 키 · 서버 주소는 쓰지 않는다.
