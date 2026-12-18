// ab blocks — 덩어리 「쓰기」. 블록 파일에서 뽑았다, 손으로 고치지 않는다.
(window.BOARD_CHUNK = window.BOARD_CHUNK || {})["k_b0aafce4f5"] = {
  frame: {w: 1130, cols: 3, rows: {0: "먼저", 1: "다음", 2: "그다음"}},
  elements: [
    {f: "k_b0aafce4f5", id: "b_4680fa9ebd", t: "capability", n: "빠른 메모", sub: "세 초 안에 한 줄을 남긴다", s: "done", row: 0, rep: {k: "블록 · 있음", p: "세 초 안에 한 줄을 남긴다", dia: [{dia: "d_4680fa9ebd_1", n: "무엇을 하러 오나", cap: "쓰는 사람이 한 줄을 남기면 저절로 저장되고, 꼬리표를 달 수 있다.", why: "이 블록은 「누가 와서 무엇을 하나」에 답하니 유스케이스.", at: ["memo-app:web/write.js:5-40"], jump: {"save": "b_b4c349dfb3", "tag": "b_304bc57c59"}}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-01 화면에서 한 줄을 쓰고 목록에 뜨는 것을 봄"], ["채울 것", "없음"], ["자리", ["memo-app:web/write.js"]], ["블록 파일", "쓰기/빠른_메모.md"]]}},
    {f: "k_b0aafce4f5", id: "b_304bc57c59", t: "capability", n: "꼬리표", sub: "메모에 낱말 꼬리표를 단다", s: "done", row: 1, rep: {k: "블록 · 있음", p: "메모에 낱말 꼬리표를 단다", table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-01 꼬리표 둘을 달고 새로 고친 뒤에도 남는 것을 봄"], ["채울 것", "없음"], ["자리", ["memo-app:web/tags.js"]], ["블록 파일", "쓰기/꼬리표.md"]]}},
    {f: "k_b0aafce4f5", id: "b_b1c8f39806", t: "capability", n: "사진 붙이기", sub: "메모에 사진을 붙인다", s: "todo", row: 1, rep: {k: "블록 · 없음", p: "메모에 사진을 붙인다", later: ["deployment", "사진을 어디에 둘지 정해지면 놓이는 곳을 그린다"], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-03 설계 글만 있고 코드는 없음"], ["채울 것", ["사진을 어디에 둘지 정하기"]], ["자리", ["memo-app:docs/사진_설계.md"]], ["블록 파일", "쓰기/사진_붙이기.md"]]}},
    {f: "k_b0aafce4f5", id: "b_b4c349dfb3", t: "capability", n: "자동 저장", sub: "쓰는 동안 저절로 저장한다", s: "part", row: 1, rep: {k: "블록 · 채울 것", p: "쓰는 동안 저절로 저장한다", dia: [{dia: "d_b4c349dfb3_1", n: "글이 저장되는 차례", cap: "글을 적으면 초안이 되고, 보내서 답을 받으면 저장됨이 된다. 답이 안 오면 초안으로 돌아간다.", why: "이 블록이 답하는 물음은 「쓴 글이 지금 어떤 상태인가」라서 상태 그림.", at: ["memo-app:web/save.js:12-48", "memo-app:server/api.js:20-31"]}, {dia: "d_b4c349dfb3_2", n: "누가 누구에게 보내나", cap: "빠른 메모가 글을 넘기면 저장 칸이 서버에 보내고, 저장된 글은 되돌리기와 기기 사이 맞추기가 받아 쓴다.", why: "주고받는 차례를 보이는 것은 시퀀스.", at: ["memo-app:web/save.js:50-71", "memo-app:server/api.js:20-44"], jump: {"write": "b_4680fa9ebd", "trash": "b_729bffb780", "sync": "b_80be105579"}}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-02 저장 시험 넷 통과, 인터넷이 끊겼을 때는 못 봄"], ["채울 것", ["끊겼다 이어지면 못 보낸 글을 다시 보내기", "저장 중 · 저장됨 글자를 화면에 보이기"]], ["자리", ["memo-app:web/save.js", "memo-app:server/api.js"]], ["블록 파일", "쓰기/자동_저장.md"]]}},
    {f: "k_b0aafce4f5", id: "b_729bffb780", t: "capability", n: "되돌리기", sub: "지운 메모를 서른 날 안에 살린다", s: "part", row: 2, rep: {k: "블록 · 채울 것", p: "지운 메모를 서른 날 안에 살린다", dia: [{dia: "d_729bffb780_1", n: "지운 메모의 한살이", cap: "지운 메모는 휴지통에 서른 날 남았다가 사라진다. 살리는 길은 아직 없다(점선).", why: "지운 뒤에 메모가 어디에 있는지를 묻는 블록이라서 상태 그림.", at: ["memo-app:server/trash.js:8-36"]}], table: "check", std: "블록 파일에 적힌 그대로다", rows: [["확인한 것", "2026-12-03 지운 메모가 휴지통 표에 남는 것을 봄, 살리는 단추는 없음"], ["채울 것", ["휴지통 화면과 살리기 단추"]], ["자리", ["memo-app:server/trash.js"]], ["블록 파일", "쓰기/되돌리기.md"]]}}
  ],
  links: [
    ["b_4680fa9ebd", "b_304bc57c59"],
    ["b_304bc57c59", "b_67e031aeb8"],
    ["b_b4c349dfb3", "b_729bffb780"],
    ["b_4680fa9ebd", "b_b4c349dfb3"],
    ["b_4680fa9ebd", "b_5878750a38"],
    ["b_4680fa9ebd", "b_b1c8f39806", "", 2],
    ["b_b4c349dfb3", "b_80be105579"]
  ],
  // 블록의 그림 — engine/v1/diagram.js가 그린다. 상자의 rep.dia가 가리킨다
  diagrams: {
    "d_4680fa9ebd_1": {"type":"usecase","system":"메모 앱","nodes":[{"id":"user","k":"actor","n":"쓰는 사람"},{"id":"write","n":"한 줄을 남긴다"},{"id":"save","n":"저절로 저장한다"},{"id":"tag","n":"꼬리표를 단다"}],"edges":[["user","write"],["write","save","include"],["tag","write","extend"]]},
    "d_b4c349dfb3_1": {"type":"state","nodes":[{"id":"s","k":"start"},{"id":"draft","n":"초안","acts":["do / 적는 동안 남긴다"]},{"id":"sent","n":"보내는 중"},{"id":"saved","n":"저장됨"},{"id":"e","k":"end"}],"edges":[["s","draft","tr","글을 적는다"],["draft","sent","tr","두 초 동안 손을 멈춤"],["sent","draft","tr",{"ev":"답이 옴","guard":"안 받으면"}],["sent","saved","tr",{"ev":"답이 옴","guard":"받으면","act":"초안을 지운다"}],["saved","draft","tr","다시 적는다"],["saved","e","tr","메모를 닫는다"]]},
    "d_b4c349dfb3_2": {"type":"sequence","lifelines":[{"id":"write","n":"빠른 메모"},{"id":"save","n":"자동 저장"},{"id":"api","n":"API 서버"},{"id":"trash","n":"되돌리기"},{"id":"sync","n":"기기 사이 맞추기"}],"msgs":[["write","save","적은 글"],["save","save","초안을 남긴다"],["save","api","글을 보낸다"],["api","save","저장됨",{"r":true}],["api","trash","지운 글은 휴지통 표로"],["api","sync","바뀐 글을 알린다"]]},
    "d_729bffb780_1": {"type":"state","nodes":[{"id":"s","k":"start"},{"id":"live","n":"목록에 있음"},{"id":"bin","n":"휴지통","acts":["entry / 지운 날을 적는다"]},{"id":"back","n":"살림","todo":true},{"id":"e","k":"end"}],"edges":[["s","live","tr","메모를 쓴다"],["live","bin","tr","지운다"],["bin","back","tr","살리기를 누름"],["bin","e","tr","서른 날이 지남"]]}
  }
};
