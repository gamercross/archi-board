# 8 · fixing-accessibility

부른 것: 스킬 `fixing-accessibility` + chrome-devtools `lighthouse_audit`(12단계).

| 찾은 것 | 자리 | 고친 것 |
|---|---|---|
| 보이는 글과 읽히는 이름이 다름(`aria-label`이 덮어씀) | 창 고르기 단추 "순서도 13" | `aria-label`을 빼고 안 보이는 앞말("창 고르기, 지금 보는 창: ")을 글로 넣음 → Lighthouse `label-content-name-mismatch` 사라짐 |
| 지도의 작은 창은 이름 글이 숨어 이름이 없어짐 | `.wp-m` | `aria-label="번호. 이름"` |
| 판에 역할이 없어 이름이 무시됨 | 더 보기 | `role="dialog"` + 이름. 여는 단추에 `aria-haspopup="dialog"` · `aria-expanded` · `aria-controls` |
| 열어도 초점이 판 밖 | 두 판 | 열리면 지금 보는 창(없으면 첫 줄)으로. 감춰진 줄은 건너뜀 |
| 창을 고른 뒤 초점이 사라짐 | 창 고르기 | 닫고 나서 여는 단추로 돌려줌. Esc · 바깥 누름은 브라우저가 돌려줌 |
| 제목 단계가 건너뜀(h1 → h3) | 묶음 제목 | h2로 |
| Esc가 판도 닫고 보드의 옆 칸도 닫음 | 키 처리 | 판이 열려 있으면 먼저 받아 보드까지 가지 않게 |
| 닫기 그림에 이름 | 판 머리 | `aria-label` + 그림은 `aria-hidden` |
| 언어 단추가 그 말로 읽혀야 | 한국어 / English | `lang="ko"` · `lang="en"`, 고른 쪽 `aria-pressed` |

글자 대비(셈): 채운 단추 밝게 약 6:1 · 어둡게 약 7:1, 옅은 글(`--mute`) 약 6:1 — 모두 4.5 위. Lighthouse 대비 검사도 통과.
못 한 것: 화면 읽개로 듣기, 키보드만으로 끝까지 가 보기(Tab 차례는 코드로만 봄), 글자 200% 키우기.
