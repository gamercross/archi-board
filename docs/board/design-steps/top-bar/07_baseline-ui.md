# 7 · baseline-ui

부른 것: 스킬 `baseline-ui`. Tailwind · React 쪽 규칙은 이 엔진(맨 CSS · JS)에 맞지 않아 뺐다.

| 규칙 | 본 것 | 한 것 |
|---|---|---|
| 맞춤 곡선을 넣지 않는다 | 5단계에서 넣은 `cubic-bezier` | `ease-out`으로 |
| 누름 반응은 200ms 아래 | 0.12초 · 0.16초 | 그대로 |
| 그라디언트를 쓰지 않는다 | 안 2 지도의 점 바탕(radial-gradient) | 뺌. 민 바탕 `--board` |
| `h-screen` 말고 `dvh` | 판 높이 | `100dvh` · `88dvh` |
| 고정된 것은 안전 영역을 지킨다 | 폰의 화면 가득한 판 머리 · 목록 끝 | `env(safe-area-inset-top / bottom)` 더함 |
| 제목은 `text-balance` | 카드의 두 줄 제목 | `text-wrap: balance` |
| 자료 숫자는 `tabular-nums` | 창 수 · 번호 | 있음 |
| 그림만 있는 단추에는 이름 | 닫기 · 폰의 로고 | `aria-label` |
| 강조색은 한 화면에 한 곳 | 채운 단추 하나 | 지킴 |
| 시키지 않은 움직임을 더하지 않는다 | 판이 열릴 때 0.16초 흐림 | 남김: 어디서 열렸는지 알려 주는 한 번짜리이고, 줄이기를 켠 사람에게는 없다 |
| z-index는 정해진 눈금 | 대신 길(`.nopop`)의 40 | 엔진의 있던 눈금(3 · 4 · 5 · 10 · 30) 위 한 칸. 진짜 popover는 맨 위 층이라 z-index가 없다 |
