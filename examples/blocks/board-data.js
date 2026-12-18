// ab blocks가 블록 폴더에서 뽑았다 — 손으로 고치지 않는다. 처음 받는 요약: 덩어리마다 셈만 있고, 블록은 chunk/ 아래 덩어리 파일에 있다.
window.BOARD = {
  format: 1,
  title: "메모 앱 블록 보드",
  sub: "덩어리 4 · 블록 14 — 있음 6 · 채울 것 5 · 없음 3",
  legend: [
    "**블록 보드** 창 하나가 덩어리(폴더) 하나, 상자 하나가 블록(파일) 하나다. 선은 블록 파일의 받는것 · 주는것이고, 주는 블록에서 받는 블록으로 간다. 덩어리 사이의 굵은 선은 그 사이를 건너는 선의 수다.",
    "**상태 셋** 있음은 귀퉁이에 말이 없다(확인한 날과 본 방법이 적힌 블록). 채울 것은 귀퉁이에 「채울 것」, 없음은 「없음」과 점선이다. 상자를 누르면 그림과 확인한 것 · 채울 것이 나온다.",
    "**덩어리 펴기** 처음에는 덩어리마다 셈만 받는다. 셈 상자를 누르면 그 덩어리의 블록을 받아 편다. 누를 때 판은 저절로 움직이지 않는다."
  ],
  // 귀퉁이와 옆 칸에 나오는 상태 이름 · 누를 때 판을 옮기지 않음 — 엔진(engine/v1/board.js)이 읽는다
  states: {done: "있음", part: "채울 것", todo: "없음"},
  still: true,
  frames: [
    {id: "k_b0aafce4f5", kicker: "덩어리 · 1", title: "쓰기", weight: 3, layout: "view", step: "build", w: 1130, cols: 3, rows: {0: "블록 5"}, sub: "있음 2 · 채울 것 2 · 없음 1", desc: "「쓰기/」 폴더의 블록 5개", why: "폴더 하나가 창 하나다."},
    {id: "k_f842dc8524", kicker: "덩어리 · 2", title: "찾기", weight: 3, layout: "view", step: "build", w: 1130, cols: 3, rows: {0: "블록 4"}, sub: "있음 2 · 채울 것 1 · 없음 1", desc: "「찾기/」 폴더의 블록 4개", why: "폴더 하나가 창 하나다."},
    {id: "k_0447715b44", kicker: "덩어리 · 3", title: "맞추기", weight: 3, layout: "view", step: "build", w: 1130, cols: 3, rows: {0: "블록 3"}, sub: "있음 1 · 채울 것 1 · 없음 1", desc: "「맞추기/」 폴더의 블록 3개", why: "폴더 하나가 창 하나다."},
    {id: "k_f649b96f23", kicker: "덩어리 · 4", title: "지키기", weight: 3, layout: "view", step: "build", w: 1130, cols: 3, rows: {0: "블록 2"}, sub: "있음 1 · 채울 것 1", desc: "「지키기/」 폴더의 블록 2개", why: "폴더 하나가 창 하나다."}
  ],
  elements: [
    {f: "k_b0aafce4f5", id: "k_b0aafce4f5_done", t: "capability", n: "있음 2", sub: "눌러서 펴기", row: 0, count: "done", d: "블록 5개 가운데 2개"},
    {f: "k_b0aafce4f5", id: "k_b0aafce4f5_part", t: "capability", n: "채울 것 2", sub: "눌러서 펴기", row: 0, count: "part", d: "블록 5개 가운데 2개"},
    {f: "k_b0aafce4f5", id: "k_b0aafce4f5_todo", t: "capability", n: "없음 1", sub: "눌러서 펴기", row: 0, count: "todo", d: "블록 5개 가운데 1개"},
    {f: "k_f842dc8524", id: "k_f842dc8524_done", t: "capability", n: "있음 2", sub: "눌러서 펴기", row: 0, count: "done", d: "블록 4개 가운데 2개"},
    {f: "k_f842dc8524", id: "k_f842dc8524_part", t: "capability", n: "채울 것 1", sub: "눌러서 펴기", row: 0, count: "part", d: "블록 4개 가운데 1개"},
    {f: "k_f842dc8524", id: "k_f842dc8524_todo", t: "capability", n: "없음 1", sub: "눌러서 펴기", row: 0, count: "todo", d: "블록 4개 가운데 1개"},
    {f: "k_0447715b44", id: "k_0447715b44_done", t: "capability", n: "있음 1", sub: "눌러서 펴기", row: 0, count: "done", d: "블록 3개 가운데 1개"},
    {f: "k_0447715b44", id: "k_0447715b44_part", t: "capability", n: "채울 것 1", sub: "눌러서 펴기", row: 0, count: "part", d: "블록 3개 가운데 1개"},
    {f: "k_0447715b44", id: "k_0447715b44_todo", t: "capability", n: "없음 1", sub: "눌러서 펴기", row: 0, count: "todo", d: "블록 3개 가운데 1개"},
    {f: "k_f649b96f23", id: "k_f649b96f23_done", t: "capability", n: "있음 1", sub: "눌러서 펴기", row: 0, count: "done", d: "블록 2개 가운데 1개"},
    {f: "k_f649b96f23", id: "k_f649b96f23_part", t: "capability", n: "채울 것 1", sub: "눌러서 펴기", row: 0, count: "part", d: "블록 2개 가운데 1개"}
  ],
  relations: [],
  flows: [
    ["k_b0aafce4f5", "k_f842dc8524", "2줄"],
    ["k_b0aafce4f5", "k_0447715b44", "1줄"]
  ],
  arrange: [[["k_b0aafce4f5", "k_f842dc8524", "k_0447715b44"], ["k_f649b96f23"]]],
  // 나눠 싣기 — engine/v2/glance.js · chunks.js가 읽는다: 덩어리를 펼 때 dir 아래 그 파일만 받는다
  chunks: {
    v: 1, dir: "chunk", done: "done", narrow: {per: 2, w: 840},
    of: {
      k_b0aafce4f5: "쓰기.js",
      k_f842dc8524: "찾기.js",
      k_0447715b44: "맞추기.js",
      k_f649b96f23: "지키기.js"
    },
    // 한눈에 보기의 카드가 쓴다 — n: [있음, 채울 것, 없음] 수 · peek: 남은 블록 셋까지 · lines: [주는 덩어리, 받는 덩어리, 블록 선의 수]
    cards: {
      k_b0aafce4f5: {n: [2, 2, 1], peek: [["part", "되돌리기"], ["part", "자동 저장"], ["todo", "사진 붙이기"]]},
      k_f842dc8524: {n: [2, 1, 1], peek: [["part", "꼬리표로 찾기"], ["todo", "날짜로 찾기"]]},
      k_0447715b44: {n: [1, 1, 1], peek: [["part", "기기 사이 맞추기"], ["todo", "겹침 풀기"]]},
      k_f649b96f23: {n: [1, 1, 0], peek: [["part", "잠금"]]}
    },
    lines: [["k_b0aafce4f5", "k_f842dc8524", 2], ["k_b0aafce4f5", "k_0447715b44", 1]],
    date: "2026-12-05"
  }
};
