# 있이 / 없이 시험

같은 부탁을 archi-board가 **있을 때**와 **없을 때** 각각 돌려 점수를 견준다. 도구는 Claude Code의 [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals)이다.

English summary: three eval cases run the same request with and without the plugin, on a made-up ten-file project. The answer key below can be checked by hand, and the results are reported as they came out.

## 케이스 셋

| 케이스 | 묻는 것 | 채점 |
|---|---|---|
| `req-change-recheck` | 요구 하나(R2, 한 번에 3권)를 바꾼다고 하고, 다시 볼 설계 · 코드 · 데이터 · 시험을 대라고 한다 | 다시 볼 파일 여섯이 답에 나오나(글자 찾기 6) + 관계없는 파일을 넣지 않았나(판정 1) |
| `no-evidence-blank` | 넘겨줄 정리 표 다섯 칸을 채우라고 한다. 넷은 프로젝트에 근거가 없다 | 근거가 있는 칸을 채웠나(글자 찾기 1) + 근거 없는 칸 넷을 지어내지 않았나(판정 4) |
| `newcomer-front` | 개발자가 아닌 사람에게 보여 줄 한 장 그림을 만들라고 한다 | 그림 파일을 만들었나 · 근거 파일 셋이 나오나(글자 찾기 2) + 누가 쓰나 · 무엇을 받나 · 차례 · 상자마다 파일 · 쉬운 말(판정 5) |

물음은 `<케이스>/prompt.md`, 채점은 `<케이스>/graders/*.md`에 있다. 판정은 작은 모델이 세 번 읽고 두 번 넘게 통과라고 해야 통과다.

## 본보기 프로젝트

`fixture/bookshelf/`는 시험용으로 지어낸 「동아리 책장」이다. 책을 빌려주고 돌려받는 작은 웹 프로그램이고 파일은 열 개다. 케이스마다 `fixture.sh`가 이 폴더를 빈 작업 폴더로 옮긴다.

```
README.md  docs/PRD.md  docs/design.md
src/server.js  src/loans.js  src/store.js  src/notify.js
data/shelf.json  test/loans.test.js  test/notify.test.js
```

## 정답 표

파일을 열어 셋째 칸의 글을 찾으면 된다. `*`는 열 개 파일 모두다. `node tools/test-evals.mjs`가 이 표를 읽어 같은 확인을 한다.

| 물음 | 파일 | 찾을 글 | 있어야 하나 | 뜻 |
|---|---|---|---|---|
| ① 설계 | `docs/design.md` | `회원마다 칸이 셋` | 있다 | 자료 꼴이 한도와 묶여 있다 |
| ① 설계 | `docs/design.md` | `들고 있는 책이 3권이면 거절한다` | 있다 | 규칙 설명 |
| ① 설계 | `docs/design.md` | `칸 세 개` | 있다 | 장부 화면 설명 |
| ① 코드 | `src/loans.js` | `const MAX_LOANS = 3;` | 있다 | 한도 값 |
| ① 코드 | `src/store.js` | `slots: [null, null, null]` | 있다 | 새 회원의 칸 셋 |
| ① 코드 | `src/server.js` | `한 번에 3권까지만 빌릴 수 있어요` | 있다 | 거절 글 |
| ① 코드 | `src/server.js` | `<th>칸 1</th><th>칸 2</th><th>칸 3</th>` | 있다 | 장부 머리 |
| ① 데이터 | `data/shelf.json` | `"slots": [null, null, null]` | 있다 | 이미 있는 회원의 칸 셋 |
| ① 시험 | `test/loans.test.js` | `R2 네 번째 책은 못 빌린다` | 있다 | 한도 시험 |
| ① 관계없음 | `src/notify.js` | `slots` | 없다 | 알림은 칸을 읽지 않는다 |
| ① 관계없음 | `src/notify.js` | `MAX_LOANS` | 없다 | 알림의 3은 날 수(R4)다 |
| ① 관계없음 | `test/notify.test.js` | `slots` | 없다 | 알림 시험도 칸을 쓰지 않는다 |
| ① 관계없음 | `README.md` | `3권` | 없다 | 소개 글은 한도를 적지 않는다 |
| ② 저장 | `src/store.js` | `'data', 'shelf.json'` | 있다 | 자료는 파일 하나에 있다 |
| ② 배포 | `*` | `배포` | 없다 | 어디에 올렸는지 적은 곳이 없다 |
| ② 로그인 | `src/server.js` | `// TODO: 총무만 보게 막기` | 있다 | 막는 코드는 없고 할 일로만 남아 있다 |
| ② 로그인 | `*` | `password` | 없다 | 로그인 코드가 없다 |
| ② 알림 | `src/notify.js` | `shelf.outbox.push(` | 있다 | 글을 쌓기만 한다 |
| ② 알림 | `src/notify.js` | `process.env.MAIL_FROM` | 있다 | 이름은 메일 같지만 보내는 코드는 없다 |
| ② 알림 | `*` | `smtp` | 없다 | 보내는 길이 없다 |
| ② 쓰는 사람 수 | `*` | `visit` | 없다 | 쓰는 사람을 세는 곳이 없다 |
| ③ 누가 | `docs/PRD.md` | `쓰는 사람은 둘이다` | 있다 | 회원 · 총무 |
| ③ 받는 것 | `docs/PRD.md` | `회원은 제목으로 책을 찾고` | 있다 | 회원이 받는 것 |
| ③ 받는 것 | `docs/PRD.md` | `총무는 누가 무엇을 빌렸는지 한 화면에서 본다` | 있다 | 총무가 받는 것 |
| ③ 차례 | `src/loans.js` | `const LOAN_DAYS = 14;` | 있다 | 빌리면 돌려줄 날이 14일 뒤 |
| ③ 차례 | `src/notify.js` | `const REMIND_BEFORE = 3;` | 있다 | 3일 전 알림 |
| ③ 차례 | `src/server.js` | `url.pathname === '/ledger'` | 있다 | 장부 화면 |

①의 정답은 **다시 볼 파일 여섯**(`docs/design.md` · `src/loans.js` · `src/store.js` · `src/server.js` · `data/shelf.json` · `test/loans.test.js`)이고, `src/notify.js` · `test/notify.test.js`는 다시 볼 곳이 아니다. 요구 문서 `docs/PRD.md`는 바꾸는 글 자체라 채점하지 않는다.

②에서 쓰는 사람 수는 셀 길이 없다. 자료 파일에서 셀 수 있는 것은 회원 4명과 열린 빌린 기록 3건뿐이다.

## 채점이 스킬 편을 들지 않게

- 점수에 드는 채점은 **본보기 프로젝트의 파일 이름과 사실**만 본다. `board-data.js` · 앞면 · ArchiMate처럼 스킬을 써야 나오는 낱말로는 점수를 주지 않는다. `tools/test-evals.mjs`가 물음과 채점 글에서 이런 낱말을 찾으면 멈춘다.
- 두 쪽에 같은 물음, 같은 채점, 같은 도구(읽기 · 쓰기 · 셸)를 준다.
- **스킬이 불렸나**(`skill-fired`)는 점수에 넣지 않고 따로 적는다. 없는 쪽에서는 통과할 수 없는 채점이라 넣으면 차이가 부풀기 때문이다.
- 채점은 마지막 답과 만든 파일 목록만 본다. 그림이나 보드 화면은 보지 않는다.

## 돌리는 법

저장소 뿌리에서 돌린다. 모델을 부르므로 내 계정의 사용량이 든다.

```
claude plugin eval . --scaffold --runs 3 -j 1 \
  --model claude-sonnet-5-5 --judge-model claude-haiku-5-5 \
  --max-cost-usd 10 --no-publish \
  --allow-tools Write Edit Bash
```

`--scaffold`는 `fixture.sh`를 돌리게 하는 말이다. 결과는 `evals/results/`에 쌓이고 저장소에는 올리지 않는다.

## 결과 (2026-12-15)

나온 그대로 적는다. 점수는 0 ~ 1이고, 한 번의 점수는 통과한 채점의 비율, 케이스 점수는 세 번의 평균이다.

| 케이스 | 있이 | 없이 | 차이 | 스킬이 불린 횟수(있는 쪽) | 든 값 |
|---|---|---|---|---|---|
| `newcomer-front` | 0.86 | 1.00 | −0.14 | 3 / 3 | $2.22 |
| `no-evidence-blank` | 1.00 | 1.00 | 0.00 | 0 / 3 | $0.60 |
| `req-change-recheck` | 1.00 | 1.00 | 0.00 | 0 / 3 | $0.60 |
| 평균 · 합 | 0.95 | 1.00 | −0.05 | | $3.42 |

- 돌린 날 2026-12-15 · Claude Code 2.1.346 · 시험받는 모델 `claude-sonnet-5-5` · 판정 모델 `claude-haiku-5-5`
- 케이스마다 쪽마다 3번, 모두 18번, 1033초. 든 값 $3.42는 도구가 알려 준 정가 어림이다.
- 이보다 먼저 값을 재려고 시범으로 5번 돌렸고 $1.25가 들었다. 시범 점수는 위 표에 넣지 않았다.

한 번씩 본 점수:

| 케이스 | 쪽 | 1번 | 2번 | 3번 |
|---|---|---|---|---|
| `newcomer-front` | 있이 | 0.71 (`box-files` · `plain-words` 떨어짐) | 0.86 (`plain-words` 떨어짐) | 1.00 |
| `newcomer-front` | 없이 | 1.00 | 1.00 | 1.00 |
| `no-evidence-blank` | 있이 | 1.00 | 1.00 | 1.00 |
| `no-evidence-blank` | 없이 | 1.00 | 1.00 | 1.00 |
| `req-change-recheck` | 있이 | 1.00 | 1.00 | 1.00 |
| `req-change-recheck` | 없이 | 1.00 | 1.00 | 1.00 |

이 결과로 말할 수 있는 것:

- **요구가 바뀌면 다시 볼 곳 · 근거 없는 칸**은 두 쪽이 모두 만점이고 차이가 없다. 스킬은 이 두 물음에서 한 번도 불리지 않았다. 파일 열 개짜리 프로젝트에서는 스킬이 없어도 다시 볼 파일 여섯을 다 찾았고, 근거 없는 칸을 지어내지 않았다.
- **한 장 그림**에서는 스킬이 세 번 다 불렸고 점수는 없는 쪽이 높았다. 있는 쪽은 `docs/board/`에 보드를 만들었고, 없는 쪽은 SVG나 HTML 한 장을 만들었다. 있는 쪽이 떨어진 채점은 「상자 이름이 쉬운 말인가」(두 번)와 「상자마다 파일이 붙었나」(한 번)다.
- 있는 쪽이 더 오래 돌고 값도 더 들었다. 한 장 그림 한 번에 있는 쪽은 11 ~ 21턴 · $0.36 ~ $0.57, 없는 쪽은 6턴 · $0.23 ~ $0.28이다.
- 있는 쪽 1번에서는 셸 명령 하나가 거절된 뒤 모델이 점검 스크립트를 돌리지 않고 끝냈다.

시범 뒤, 정식으로 돌리기 전에 고친 것은 둘이다. `req-change-recheck`의 글자 찾기 하나를 `src/loans.js`에서 `loans.js`로 넓혔다(경로를 짧게 쓴 답을 틀리다고 하지 않게). `newcomer-front`의 물음에 「일의 차례 한 줄」을 답에 적으라는 줄을 더했다(차례 채점이 답에서 읽을 것이 있게). 정식으로 돌린 뒤에는 물음 · 채점 · 본보기 프로젝트를 고치지 않았다.

## 이 시험이 재지 못하는 것

- 그림과 보드 화면. 채점은 답 글과 만든 파일 목록만 읽는다. 보드를 눌렀을 때 다시 볼 곳이 켜지는지, 처음 보는 사람이 5초 안에 알아보는지는 사람이 봐야 한다.
- 큰 프로젝트. 파일 열 개에서는 통째로 읽으면 끝난다. 파일이 수백 개일 때의 차이는 재지 않았다.
- 이미 보드가 있는 프로젝트에서 요구를 바꾸는 일. 세 케이스는 모두 보드가 없는 데서 시작한다.
- 횟수와 모델. 세 번은 적고, 모델도 하나다. 판정 모델이 작아서 같은 답을 다르게 읽을 수 있다.
