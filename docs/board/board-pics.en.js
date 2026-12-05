// 보드에 넣은 화면 사진의 영어판 — 영어로 볼 때만 받는다. 글 표(board-text.en.js)와 같은 꼴이고 그 다음에 불러온다. 사진은 models/src/shoot-en.mjs가 찍는다.
// ab text build는 한글이 든 글만 다뤄 파일 길은 board-text.en.js에 넣지 못한다 — 그래서 따로 둔다.
Object.assign(window.BOARD_TEXT.en, {
  "models/screen.webp": "models/screen.en.webp",
  "models/screen.dark.webp": "models/screen.dark.en.webp",
  "models/scr-front.webp": "models/scr-front.en.webp",
  "models/scr-front.dark.webp": "models/scr-front.dark.en.webp",
  "models/scr-impact.webp": "models/scr-impact.en.webp",
  "models/scr-impact.dark.webp": "models/scr-impact.dark.en.webp",
  "models/scr-doc.webp": "models/scr-doc.en.webp"
});
