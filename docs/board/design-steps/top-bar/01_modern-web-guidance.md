# 1 · modern-web-guidance — 메뉴 · 펼침 · 초점의 요즘 방법

부른 것: 스킬 `modern-web-guidance` → `npx modern-web-guidance search` 네 번(light dismiss popover menu · navigation menu disclosure · anchor positioned popover · mobile bottom sheet) → `retrieve` 넷(`navbar` · `menu` · `content-first-noise-reduction` · `animate-to-from-top-layer`). 스킬 글이 한 판 낡았다는 알림이 떴다(2026_11_16 → 2026_11_26). 읽은 안내는 그대로 썼다.

| 안내의 말 | 쓴 곳 |
|---|---|
| 위에 붙는 띠는 한 줄, 화면 높이의 12% 아래. 띠를 여럿 쌓지 않는다 | 세 줄(133px) → 한 줄(52px, 900 높이의 5.8%) |
| 덜 쓰는 것은 `popover`에 넣고 `popovertarget`으로 연다. 바깥 누름 · Esc는 브라우저가 한다 | 창 고르기 · 더 보기 둘 다 `popover="auto"` + `popovertarget` |
| Popover는 새로 널리 쓰이게 된 기능이라 없는 브라우저의 길이 있어야 한다 | 폴리필을 받지 않고(엔진은 인터넷 없이도 돌아야 한다) `'popover' in HTMLElement.prototype`으로 보고 `hidden` + 바깥 누름 + Esc로 같은 일을 하게 했다 |
| `anchor()` 자리 잡기는 더 새 기능이라 앞에 보통 값을 둔다 | `anchor()`를 쓰지 않았다. 띠의 아랫변을 열 때 한 번 재서 `--tb-b`에 적고 `position: fixed`로 놓는다 |
| 들어오는 움직임은 `@starting-style`, 움직임 줄이기를 켠 사람에게는 옮김 없이 | `@media (prefers-reduced-motion: no-preference)` 안에만 0.16초 흐림 + 6px |
| 나가는 움직임은 `overlay` · `allow-discrete`가 필요하고 브라우저마다 다르다 | 나갈 때는 움직이지 않는다 |
| 사이트 내비게이션은 `role="menu"`가 아니다. 링크는 Tab 차례에 둔다 | 화살표 키 메뉴를 만들지 않았다. 판은 `role="dialog"`(막지 않는 판) + 이름 |

하지 않은 것: 스크롤하면 띠가 숨는 방법(보드는 끌어서 움직이는 판이라 쪽 스크롤이 없다), `legacy-scan`(이 일의 범위가 아니다).
