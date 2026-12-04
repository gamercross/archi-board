# 30 · baseline-ui — 영어 화면 (엔진 1.8)

볼 것: 새로 그린 화면은 없다. 더 보기 안의 언어 자리(`#abLang`), 사이트 띠의 언어 자리(`.more-l`), 영어에서만 켜지는 CSS(`.app[lang="en"]`).

| 잣대 | 본 것 | 한 것 |
|---|---|---|
| 있는 부품을 먼저 쓴다 | 언어 단추는 "누구를 위한 보기"와 같은 `.aud`, 사이트 쪽은 스튜디오의 `.st-btn` | 새 부품 없음 |
| 새 색 없음 | 고른 말은 `--acc-soft` · `--acc-ink` | 새 토큰 0 |
| 움직임 | 없음 | 더하지 않음 |
| 제목은 balance | 영어 발표 띠의 제목이 한 줄에 안 들어가 말줄임 | 줄을 나누고 `text-wrap: balance` |
| 빽빽한 곳은 줄인다 | 상자 이름 · 한 줄 설명 · 지도의 이름 · 표의 칸에서 영어가 길어 잘림 | 아래 |

## 영어가 길어 고친 곳

- **번역을 줄인 것 8줄**(`docs/board/text/en.tsv`): Write and check · Is it clear in 5 seconds? · Front side first · Map parts and data · 5-second test, fix · Always current · works offline · Clear in 5 seconds · previous · next frame(direction): next in order. 메모 앱은 새로 옮기면서 1줄을 줄였다.
- **엔진이 맞추는 것 10곳**(모두 영어일 때만): 발표 때 상자 글 크기를 평소 크기까지 줄여 본다 · 상자의 두 귀퉁이 표를 더해서 잰다 · 설계 지도의 줄 이름(Requirement · Verification)이 끊기지 않는 크기 · 발표 띠 제목의 두 줄 · 721 ~ 1100px에서 발표 띠를 화면 아래 한 줄로 · 폰에서 발표 옆 칸의 폭 · 할 말 글자 · 지도에 안 들어가는 이름은 번호만 · 이름표의 폭 · 표는 낱말을 자르지 않고 옆으로 민다.
- 센 값: 처음 잰 영어 화면에서 걸린 곳 99(두 보드 × 크기 다섯) → 0. 낱말이 줄 가운데서 끊긴 곳은 그 뒤에 시험에 더해 65 → 0.
