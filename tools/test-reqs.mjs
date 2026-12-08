#!/usr/bin/env node
// 요구 번호(reqs) 점검 시험 — 일부러 틀린 보드를 node check.mjs와 ab check에 넣어,
//   ① 둘 다 기대한 줄을 내는지  ② 요구 번호 줄(reqs · 요구 번호)이 글자 · 차례까지 같은지  ③ 잘못이면 둘 다 1로 끝나는지 본다.
// 두 본보기 보드(examples/memo · docs/board)는 요구 번호 줄이 0이고 둘 다 0으로 끝나야 한다.
// 쓰는 법: node tools/test-reqs.mjs [ab 실행 파일]   (없으면 rust/target/release/ab — 먼저 cargo build --release)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AB = path.resolve(process.argv[2] || path.join(root, 'rust/target/release/ab'));
const CHECK = path.join(root, 'skills/archi-board/scripts/check.mjs');
if (!fs.existsSync(AB)) { console.error(`ab가 없다: ${AB} — cargo build --release --manifest-path rust/Cargo.toml`); process.exit(2); }
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-reqs-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));

const REQ = /reqs|요구 번호/;   // 요구 번호 규칙의 글은 모두 이 말을 품는다(rust/src/reqs.rs와 check.mjs의 같은 덩어리)
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { code: r.status, lines: (r.stdout || '').split('\n').filter(l => REQ.test(l)) }; };
let pass = 0, fail = 0;
const bad = (name, why, a, b) => { fail++; console.log(`다름 · ${name} — ${why}`); if (a) console.log('  node:', a.join('\n        ') || '(없음)'); if (b) console.log('  ab  :', b.join('\n        ') || '(없음)'); };

// 보드 한 장 — 창 하나 · 요구 셋 · 채우는 상자 하나. more로 칸을 더하거나 바꾼다
const board = more => `window.BOARD = {format: 1, title: '시험',
  frames: [{id: 'w', title: '시험 창', layout: 'view', desc: '시험'}, {id: 'road', title: '길', layout: 'time'}],
  elements: [
    {f: 'w', id: 'rq_keep', t: 'requirement', n: '남는다', s: 'done', no: 'FR-1'},
    {f: 'w', id: 'rq_find', t: 'requirement', n: '찾는다', s: 'todo', no: 'FR-2'},
    {f: 'w', id: 'rq_old', t: 'requirement', n: '뺐다', s: 'gone', no: 'FR-3'},
    {f: 'w', id: 'ac_web', t: 'acomp', n: '화면'},
    {f: 'road', id: 'wp_a', t: 'wp', n: '일', col: 0${more.wp || ''}}${more.els || ''}
  ],
  relations: [['ac_web', 'rq_keep', 'realization']${more.rels || ''}],
  lanes: {u: ['사람', 'ac_web']},
  usecases: [{id: 'save', f: 'w', lanes: ['u'], steps: [['u', 'u', '저장']]${more.uc || ''}}],
  diagrams: {seq_save: {type: 'sequence', of: 'save'${more.dia || ''}}}
};`;

const CASES = [
  { name: '없는 번호(그림)', more: { dia: ", reqs: ['FR-9']" }, want: ['잘못 · 그림 seq_save: reqs의 FR-9는 요구 상자에 없다 — 번호를 고치거나 요구 상자를 더한다'], code: 1 },
  { name: '없는 번호(순서도 · wp 상자)', more: { uc: ", reqs: ['FR-1', 'NFR-7']", wp: ", reqs: ['FR-8']" }, want: ['잘못 · 상자 wp_a: reqs의 FR-8는 요구 상자에 없다', '잘못 · 순서도 save: reqs의 NFR-7는 요구 상자에 없다'], code: 1 },
  { name: '끊김 — 있음인데 선 · reqs · tests가 없다', more: { els: ",\n    {f: 'w', id: 'rq_lone', t: 'requirement', n: '홀로', s: 'part', no: 'NFR-1'}" }, want: ['경고 · 요구 rq_lone: 상태가 part인데 어디에도 이어지지 않았다'], code: 0 },
  { name: '끊김이 아니다 — reqs가 번호를 쓴다', more: { els: ",\n    {f: 'w', id: 'rq_lone', t: 'requirement', n: '홀로', s: 'part', no: 'NFR-1'}", dia: ", reqs: ['NFR-1']" }, want: [], code: 0 },
  { name: '겹친 번호', more: { els: ",\n    {f: 'w', id: 'rq_twin', t: 'requirement', n: '쌍둥이', s: 'todo', no: 'FR-2'}" }, want: ['잘못 · 요구 번호 FR-2가 겹친다: rq_find · rq_twin — 한 번호는 요구 하나에만 쓴다'], code: 1 },
  { name: '틀린 꼴 · 두 번 · 뺀 요구', more: { uc: ", reqs: ['fr1', 'FR 1', '기능-1', 'FR-3', 'FR-1', 'FR-1']" }, want: ['경고 · 순서도 save: reqs의 fr1는 번호 꼴이 아니다', '경고 · 순서도 save: reqs의 FR 1는 번호 꼴이 아니다', '경고 · 순서도 save: reqs의 기능-1는 번호 꼴이 아니다', '경고 · 순서도 save: reqs의 FR-3는 뺀 요구(gone)다', '경고 · 순서도 save: reqs에 FR-1가 두 번 있다'], code: 0 },
  { name: '배열이 아니다', more: { dia: ", reqs: 'FR-1'", uc: ', reqs: [1]' }, want: ["잘못 · 순서도 save: reqs는 번호 글의 배열이다 — reqs: ['FR-1']", "잘못 · 그림 seq_save: reqs는 번호 글의 배열이다 — reqs: ['FR-1']"], code: 1 },
  { name: 'wp가 아닌 상자의 reqs', more: { els: ",\n    {f: 'w', id: 'ac_api', t: 'acomp', n: '서버', reqs: ['FR-1']}" }, want: ['경고 · 상자 ac_api: reqs는 일 묶음(wp) 상자에만 둔다'], code: 0 },
  { name: '마디 · 객체 · 놓이는 곳 · 데이터 · 카드', more: { els: '', dia: '' }, extra: `
B.diagrams.cls = {type: 'class', nodes: [{id: 'memo', n: '메모', reqs: ['FR-5']}]};
B.objectMap = {packages: [{id: 'p', ids: ['ac_web']}], objects: {ac_web: {name: '화면', one: '보인다', reqs: ['FR-6']}}};
B.frames.push({id: 'objects', title: '객체', layout: 'objects'}, {id: 'dm', title: '데이터', layout: 'datamap'}, {id: 'cs', title: '카드', layout: 'cards'});
B.dataMap = {stores: [{id: 'br', n: '브라우저', reqs: ['FR-7']}], data: [{id: 'd1', st: 'br', n: '초안', w: [['ac_web', '쓴다']], r: [['ac_web', '읽는다']], reqs: ['FR-8']}]};
B.cards = [{f: 'cs', id: 'c1', n: '카드', reqs: ['FR-4']}];`,
    want: ['잘못 · 카드 c1: reqs의 FR-4는 요구 상자에 없다', '잘못 · 객체 ac_web: reqs의 FR-6는 요구 상자에 없다', '잘못 · 놓이는 곳 br: reqs의 FR-7는 요구 상자에 없다', '잘못 · 데이터 d1: reqs의 FR-8는 요구 상자에 없다', '잘못 · 그림 cls 마디 memo: reqs의 FR-5는 요구 상자에 없다'], code: 1 },
  { name: '옆 파일 diagrams.js의 그림', more: {}, side: `// 그림을 따로 둔 보드
(function (B) {
  B.diagrams = Object.assign(B.diagrams || {}, {
    act_save: {type: 'activity', reqs: ['FR-1'], nodes: [{id: 'a', n: '쓴다', reqs: ['UC-1']}]}
  });
})(window.BOARD = window.BOARD || {});`, want: ['잘못 · 그림 act_save 마디 a: reqs의 UC-1는 요구 상자에 없다'], code: 1 },
  { name: '순서도 번호(UC)는 가리킬 수 있다', more: { uc: ", no: 'UC-1'" }, side: `(function (B) {
  B.diagrams = Object.assign(B.diagrams || {}, {act_save: {type: 'activity', nodes: [{id: 'a', n: '쓴다', reqs: ['UC-1']}]}});
})(window.BOARD = window.BOARD || {});`, want: [], code: 0 }
];

CASES.forEach((c, i) => {
  const dir = path.join(T, String(i));
  fs.mkdirSync(dir);
  const file = path.join(dir, 'board-data.js');
  fs.writeFileSync(file, board(c.more) + (c.extra ? `\n(function (B) {${c.extra}\n})(window.BOARD);` : ''));
  if (c.side) fs.writeFileSync(path.join(dir, 'diagrams.js'), c.side);
  // ab는 JS를 돌리지 않으니 extra(코드로 더한 칸)는 값으로 풀어 다시 쓴 판을 읽힌다
  let abFile = file;
  if (c.extra) {
    const win = {}; new Function('window', fs.readFileSync(file, 'utf8'))(win);
    const B = { ...win.BOARD }; const side = fs.existsSync(path.join(dir, 'diagrams.js'));
    abFile = path.join(dir, 'ab', 'board-data.js'); fs.mkdirSync(path.dirname(abFile)); if (side) fs.copyFileSync(path.join(dir, 'diagrams.js'), path.join(dir, 'ab', 'diagrams.js'));
    fs.writeFileSync(abFile, 'window.BOARD = ' + JSON.stringify(B, null, 1) + ';\n');
  }
  const n = run('node', [CHECK, file]), a = run(AB, ['check', abFile]);
  const miss = c.want.filter(w => !n.lines.some(l => l.startsWith(w)) || !a.lines.some(l => l.startsWith(w)));
  if (miss.length) return bad(c.name, `기대한 줄이 없다: ${miss.join(' / ')}`, n.lines, a.lines);
  if (!c.want.length && (n.lines.length || a.lines.length)) return bad(c.name, '요구 번호 줄이 없어야 한다', n.lines, a.lines);
  if (n.lines.join('\n') !== a.lines.join('\n')) return bad(c.name, '두 점검의 요구 번호 줄이 다르다', n.lines, a.lines);
  if (n.lines.length !== c.want.length) return bad(c.name, `줄 수 ${n.lines.length} — 기대 ${c.want.length}`, n.lines, a.lines);
  if (a.code !== c.code || (c.code === 1 && n.code !== 1)) return bad(c.name, `끝 번호 node ${n.code} · ab ${a.code} — 기대 ${c.code}`);
  pass++;
});

// 본보기 보드 둘 — 새 점검을 지나야 한다(요구 번호 줄 0 · 둘 다 0으로 끝)
for (const b of ['examples/memo', 'docs/board']) {
  const f = path.join(root, b, 'board-data.js'), n = run('node', [CHECK, f]), a = run(AB, ['check', f]);
  if (n.code !== 0 || a.code !== 0 || n.lines.length || a.lines.length) bad(`본보기 ${b}`, `끝 번호 node ${n.code} · ab ${a.code}, 요구 번호 줄 ${n.lines.length} · ${a.lines.length}`, n.lines, a.lines);
  else pass++;
}

console.log(`요구 번호 점검 — 맞음 ${pass} · 다름 ${fail}`);
process.exit(fail ? 1 : 0);
