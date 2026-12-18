// ab blocks — 덩어리 「지키기」. 블록 파일에서 뽑았다, 손으로 고치지 않는다.
(window.BOARD_CHUNK = window.BOARD_CHUNK || {})["k_f649b96f23"] = {
  frame: {w: 840, cols: 2, rows: {0: "블록"}},
  elements: [
    {f: "k_f649b96f23", id: "b_1a3b3e9e4d", t: "capability", n: "내보내기", sub: "메모 전부를 글 파일 하나로 받는다", s: "done", row: 0, rep: {k: "블록 · 있음", p: "메모 전부를 글 파일 하나로 받는다", dia: [{dia: "d_1a3b3e9e4d_1", n: "메모가 파일이 되는 길", cap: "받기를 누르면 메모 표의 글이 모여 글 파일 하나로 나온다.", why: "자료가 어디서 어디로 가는지를 묻는 블록이라서 자료 흐름도.", at: ["memo-app:server/export.js:9-33"]}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-05 메모 백 개를 받아 글자 수가 같은 것을 봄"], ["채울 것", "없음"], ["자리", ["memo-app:server/export.js"]], ["블록 파일", "지키기/내보내기.md"]]}},
    {f: "k_f649b96f23", id: "b_36b4cb3c20", t: "capability", n: "잠금", sub: "앱을 열 때 번호를 묻는다", s: "part", row: 0, rep: {k: "블록 · 채울 것", p: "앱을 열 때 번호를 묻는다", dia: [{dia: "d_36b4cb3c20_1", n: "잠기고 열리는 때", cap: "번호가 맞으면 열리고, 세 번 틀리면 막힌다.", why: "잠김 · 열림 · 막힘 사이를 오가는 블록이라서 상태 그림.", at: ["memo-app:web/lock.js:6-42"]}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-05 번호를 세 번 틀리면 잠기는 것을 봄, 번호 바꾸기는 없음"], ["채울 것", ["번호 바꾸기 화면"]], ["자리", ["memo-app:web/lock.js"]], ["블록 파일", "지키기/잠금.md"]]}}
  ],
  links: [],
  // 블록의 그림 — engine/v1/diagram.js가 그린다. 상자의 rep.dia가 가리킨다
  diagrams: {
    "d_1a3b3e9e4d_1": {"type":"dfd","nodes":[{"id":"user","k":"ext","n":"쓰는 사람","row":0,"col":0},{"id":"exp","k":"process","n":"내보내기","row":0,"col":1},{"id":"notes","k":"store","n":"notes","row":1,"col":1},{"id":"file","k":"ext","n":"글 파일","row":0,"col":2}],"edges":[["user","exp","dflow","받기를 누름"],["notes","exp","dflow","메모 전부"],["exp","file","dflow","글 한 덩이"]]},
    "d_36b4cb3c20_1": {"type":"state","nodes":[{"id":"s","k":"start"},{"id":"locked","n":"잠김"},{"id":"open","n":"열림"},{"id":"stop","n":"막힘"}],"edges":[["s","locked","tr","앱을 연다"],["locked","open","tr","번호가 맞음"],["locked","stop","tr","세 번 틀림"],["open","locked","tr","앱을 닫는다"]]}
  }
};
