// ab blocks — 덩어리 「찾기」. 블록 파일에서 뽑았다, 손으로 고치지 않는다.
(window.BOARD_CHUNK = window.BOARD_CHUNK || {})["k_f842dc8524"] = {
  frame: {w: 840, cols: 2, rows: {0: "먼저", 1: "다음", 2: "따로"}},
  elements: [
    {f: "k_f842dc8524", id: "b_5878750a38", t: "capability", n: "낱말 찾기", sub: "낱말을 치면 그 낱말이 든 메모가 나온다", s: "done", row: 0, rep: {k: "블록 · 있음", p: "낱말을 치면 그 낱말이 든 메모가 나온다", dia: [{dia: "d_5878750a38_1", n: "낱말을 찾는 차례", cap: "낱말을 받으면 메모를 훑고, 찾은 것이 있으면 목록과 찾은 자리를 넘긴다.", why: "갈림이 있는 일의 차례라서 액티비티.", at: ["memo-app:server/search.js:10-52"]}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-02 메모 백 개에서 낱말 셋을 찾아 맞는 것을 봄"], ["채울 것", "없음"], ["자리", ["memo-app:server/search.js"]], ["블록 파일", "찾기/낱말_찾기.md"]]}},
    {f: "k_f842dc8524", id: "b_13bce46ea4", t: "capability", n: "찾은 곳 비추기", sub: "찾은 낱말에 색을 입혀 보여 준다", s: "done", row: 1, rep: {k: "블록 · 있음", p: "찾은 낱말에 색을 입혀 보여 준다", table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-02 찾은 낱말마다 색이 입혀진 것을 봄"], ["채울 것", "없음"], ["자리", ["memo-app:web/mark.js"]], ["블록 파일", "찾기/찾은_곳_비추기.md"]]}},
    {f: "k_f842dc8524", id: "b_67e031aeb8", t: "capability", n: "꼬리표로 찾기", sub: "꼬리표를 누르면 그 꼬리표의 메모만 나온다", s: "part", row: 2, rep: {k: "블록 · 채울 것", p: "꼬리표를 누르면 그 꼬리표의 메모만 나온다", table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-03 꼬리표 하나로는 걸러지고, 둘을 함께 고르는 것은 없음"], ["채울 것", ["꼬리표 둘을 함께 골라 거르기"]], ["자리", ["memo-app:web/tags.js", "memo-app:server/search.js"]], ["블록 파일", "찾기/꼬리표로_찾기.md"]]}},
    {f: "k_f842dc8524", id: "b_80f1950de0", t: "capability", n: "날짜로 찾기", sub: "쓴 날로 메모를 찾는다", s: "todo", row: 2, rep: {k: "블록 · 없음", p: "쓴 날로 메모를 찾는다", later: ["activity", "달력에서 날을 골라 찾는 차례가 정해지면 그린다"], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-03 설계 글에 한 줄만 있음"], ["채울 것", ["달력에서 날을 고르는 화면"]], ["자리", ["memo-app:docs/찾기_설계.md"]], ["블록 파일", "찾기/날짜로_찾기.md"]]}}
  ],
  links: [
    ["b_304bc57c59", "b_67e031aeb8"],
    ["b_4680fa9ebd", "b_5878750a38"],
    ["b_5878750a38", "b_13bce46ea4"]
  ],
  // 블록의 그림 — engine/v1/diagram.js가 그린다. 상자의 rep.dia가 가리킨다
  diagrams: {
    "d_5878750a38_1": {"type":"activity","nodes":[{"id":"s","k":"start"},{"id":"take","n":"낱말을 받는다"},{"id":"scan","n":"메모를 훑는다"},{"id":"d","k":"decision"},{"id":"list","n":"찾은 메모와 자리를 넘긴다"},{"id":"none","n":"없다고 알린다"},{"id":"e","k":"end"}],"edges":[["s","take"],["take","scan"],["scan","d"],["d","list","flow","[찾았으면]"],["d","none","flow","[없으면]"],["list","e"],["none","e"]]}
  }
};
