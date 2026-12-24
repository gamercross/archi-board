#!/usr/bin/env node
// `ab check`가 node check.mjs와 같은지 — 일부러 틀린 보드를 둘 다에 넣어 표준 출력 전체와 끝 번호를 견준다.
//   ① 손으로 쓴 틀린 보드들  ② check.mjs에 적힌 잘못 · 경고 글이 ①에서 하나도 빠짐없이 나왔는지
//   ③ 본보기 보드를 여러 군데 망가뜨린 판(씨앗이 같으면 늘 같은 판)  ④ node가 없을 때
// 쓰는 법: node tools/test-check.mjs [ab 실행 파일] [망가뜨린 판 수]   (ab는 없으면 rust/target/release/ab)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AB = path.resolve(process.argv[2] || path.join(root, 'rust/target/release/ab'));
const MUTANTS = Number(process.argv[3] ?? 200);
const CHECK = path.join(root, 'skills/archi-board/scripts/check.mjs');
if (!fs.existsSync(AB)) { console.error(`ab가 없다: ${AB} — cargo build --release --manifest-path rust/Cargo.toml`); process.exit(2); }
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-check-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));

let pass = 0, fail = 0, skipped = 0;
const bad = (name, why) => { fail++; console.log(`다름 · ${name} — ${why}`); };
const run = (cmd, args, env) => spawnSync(cmd, args, { encoding: 'utf8', env, maxBuffer: 1 << 26 });
const seen = new Set();   // ①에서 나온 줄

function compare(name, board, { side, files, collect } = {}) {
  const dir = fs.mkdtempSync(path.join(T, 'b-'));
  const file = path.join(dir, 'board-data.js');
  fs.writeFileSync(file, typeof board === 'string' ? board : 'window.BOARD = ' + JSON.stringify(board, null, 1) + ';\n');
  if (side) fs.writeFileSync(path.join(dir, 'diagrams.js'), side);
  (files || []).forEach(f => fs.writeFileSync(path.join(dir, f), ''));
  const n = run('node', [CHECK, file]);
  // check.mjs가 스택을 내며 죽는 보드는 견줄 것이 없다
  if (/\n\s+at /.test(n.stderr || '')) {
    skipped++;
    // 그래도 ab는 죽지 않고 0이나 1로 끝나야 한다
    const s = run(AB, ['check', file]).status;
    if (s !== 0 && s !== 1) bad(name, `ab가 죽었다 (끝 번호 ${s})`);
    fs.rmSync(dir, { recursive: true, force: true });
    return;
  }
  const a = run(AB, ['check', file]);
  if (collect) n.stdout.split('\n').forEach(l => seen.add(l));
  if (n.stdout !== a.stdout || n.status !== a.status) {
    const x = n.stdout.split('\n'), y = a.stdout.split('\n');
    const i = x.findIndex((l, k) => l !== y[k]);
    bad(name, `끝 번호 node ${n.status} · ab ${a.status}\n  node ${i + 1}줄: ${x[i]}\n  ab   ${i + 1}줄: ${y[i]}${a.stderr ? '\n  ab 오류: ' + a.stderr.trim() : ''}`);
    if (process.env.KEEP) fs.cpSync(dir, path.join(process.env.KEEP, name.replace(/\W+/g, '_')), { recursive: true });
  } else pass++;
  fs.rmSync(dir, { recursive: true, force: true });
}

/* ───────── ① 손으로 쓴 틀린 보드 ───────── */
const L = n => '가'.repeat(n);
const el = (f, id, t, n, more = {}) => ({ f, id, t, n, ...more });
const clone = v => JSON.parse(JSON.stringify(v));
const base = () => ({
  format: 1, title: '시험',
  frames: [{ id: 'v', title: '그림', layout: 'view', desc: '읽는 법' }],
  elements: [el('v', 'a', 'acomp', '화면', { d: '보인다' })]
});
const with_ = f => { const b = base(); f(b); return b; };
const all = frames => frames.map(l => ({ id: l, title: l, layout: l }));
const cases = [];
const add = (name, board, o) => cases.push([name, board, o]);

add('깨끗한 보드', base());
add('종류 · 상태 · 창', with_(b => {
  b.format = 2;
  b.frames.push({ id: 'v', layout: 'grid', aud: 'x' }, { id: 't', title: 't', layout: 'time' }, ...all(['ring', 'objects']), { id: 'ring2', title: 'r', layout: 'ring', ring: ['zz'], center: ['a'] });
  b.elements.push(el('nope', 'a', 'nothing', '', { s: 'soon', ch: 3, no: 'x' }), el('t', 'p', 'plateau', '단계'), el('v', 'n', 'goal', '널 상태', { s: null }),
    ['v', 'arr', 'bactor', '배열 꼴', '설명', 'done', '', { ch: '오늘' }], ['v', 'short', 'bactor']);
}));
add('요구 상자의 칸', with_(b => {
  b.elements.push(el('v', 'r1', 'requirement', '요구', { kind: 'x', verify: 'y', tests: 'a', accept: L(121) }),
    el('v', 'r2', 'requirement', '요구 둘', { verify: 'test', kind: 'func' }));
}));
add('글 한도', with_(b => {
  b.elements.push(el('v', 'w1', 'acomp', L(23), { d: L(61) }), el('v', 'e1', 'acomp', L(45), { d: L(121) }),
    el('v', 'r26', 'requirement', L(26)), el('v', 'r27', 'requirement', L(27)), el('v', 'r53', 'requirement', L(53)), el('v', 'emoji', 'acomp', '😀'.repeat(22)));
}));
add('관계 · 흐름 · 따라가기 · 세로 줄 · 순서도', with_(b => {
  b.relations = [['a', 'zz', 'serving'], ['zz', 'a', 'likes'], { from: 'a', to: 'a' }];
  b.flows = [['v', 'zz'], { from: 'zz', to: 'v' }];
  b.tour = [{ f: ['zz'], ids: ['zz'] }, {}];
  b.lanes = { u: ['사람', 'a'], bad: ['x', 'zz'], worse: 'x' };
  b.usecases = [{ id: 'u', f: 'zz', lanes: ['u', 'no'], steps: [['u', 'x', ''], { a: 'u', b: 'u', t: '한다' }] }, { id: 'u', f: 'v' }];
}));
add('이야기', with_(b => {
  b.lanes = { u: ['사람', 'a'] };
  b.usecases = [{ id: 'u', f: 'v', lanes: ['u'], steps: [['u', 'u', '1'], ['u', 'u', '2'], ['u', 'u', '3'], ['u', 'u', '4'], ['u', 'u', '5']], story: {
    who: 'zz', goal: 'a', want: L(31), why: L(61),
    scenes: [{ steps: 2, title: L(25), sees: L(31), img: 'nope' }, { steps: [1, 1.5, 9, -1, '2', 2], title: L(49), sees: '보임', basis: [''] }, {}],
    branches: [{ at: 9 }, { at: 0, when: '늘' }, { at: 0.5, when: 'x' }] } }];
}));
add('처음 보는 사람용 그림', with_(b => {
  b.frames = [{ id: 'v', layout: 'view', title: 'v', cols: 2 }, { id: 'o', title: 'o', layout: 'rows' }];
  const names = ['/api/memo', '#12 고침', 'FR-1 처리', 'FR-1번', 'app.js 읽기', 'app.jsx', 'a.yml', 'user_id', 'User_id', 'a_', '_a', 'x_y_z', 'save()', 'a => b', '<보기>', 'ABCD-1', 'fr-1', '가user_id', 'e.g', '한글 이름'];
  names.forEach((n, i) => b.elements.push(el('v', 'n' + i, 'acomp', n)));
  b.elements.push(el('v', 'kid', 'acomp', '틀', { kids: ['zz', 'out', 'n0', 'n1', 'n2', 'n3', 'n4'], row: -1, col: 1, span: 2, see: 'zz' }),
    el('v', 'kid2', 'acomp', '틀 둘', { kids: ['n0'], row: '1', span: 0 }), el('o', 'out', 'acomp', '밖', { kids: ['a'] }));
  for (let i = 0; i < 12; i++) b.elements.push(el('v', 'm' + i, 'acomp', '상자'));
}));
add('보기 그림이 없다', with_(b => { b.frames = [{ id: 'v', title: 'v', layout: 'rows' }]; }));
add('설계 지도', with_(b => {
  b.frames = [{ id: 'v', title: '지도', map: true, layout: 'view', desc: 'd', rows: { 0: '요구', 1: '기능', 2: '설계', 3: '확인' } }, { id: 'w', title: '빈 지도', map: true, layout: 'rows' }];
  b.elements = [el('v', 'r', 'requirement', '요구', { row: 0, col: 0 }), el('v', 'r2', 'requirement', '요구 둘', { row: 0, col: 1 }),
    el('v', 'fn', 'acomp', '기능', { row: 1, col: 0 }), el('v', 'fn2', 'acomp', '딴 열 기능', { row: 1, col: 5 }), el('v', 'cell', 'acomp', '설계', { row: 2, col: 0 }),
    el('v', 'lone', 'acomp', '외톨이', { col: 9 }), el('w', 'x', 'acomp', '지도 상자')];
  b.relations = [['fn', 'r', 'realization'], ['fn2', 'r', 'realization']];
  for (let i = 0; i < 48; i++) b.elements.push(el('v', 'm' + i, 'acomp', '상자', { row: 1, col: 0, span: 2, rep: { p: '글' } }));
}));
add('보고서 · 발표', with_(b => {
  b.diagrams = { g: { type: 'class', nodes: [{ id: 'm', n: '메모' }] } };
  b.images = { ok: 'x.png' };
  b.elements.push(el('v', 'b', 'acomp', '상자', { rep: { img: 'no', of: 'zz', table: 'zz', cols: ['1'], rows: [['1', '2'], 'x'], dia: ['gone', { dia: 'g', hl: 'm', img: 'ok' }, { id: 'g', hl: ['m', 'q'] }] } }),
    el('v', 'c', 'acomp', '상자', { rep: { table: 'seq', of: ['a'] } }), el('v', 'd', 'acomp', '상자', { rep: { table: 'state', rows: [['1', '2', '3']] } }),
    el('v', 'e', 'acomp', '상자', { see: 'a' }), el('v', 'h', 'acomp', '상자', { rep: { img: 'dir/x' } }));
  b.pres = [{ show: ['a', 'zz'], f: 'zz', obj: 'zz', pic: 'none', say: '안녕 하세요 '.repeat(60) }, { show: 'a' }, {}, { open: 'qq' }];
  b.panelBudget = 100;
}));
add('객체 지도', with_(b => {
  b.frames.push(...all(['objects', 'datamap']), { id: 'o2', title: 'x', layout: 'objects' });
  b.lanes = { u: ['사람', 'a'] };
  b.objectMap = {
    repo: 'http://x', packages: [{ id: 'p', ids: ['o', 'ghost', 'deep'] }], laneMap: { u: 'ghost', nolane: 'o' }, extra: [['o', 'ghost']], journey: ['zz'], usecaseNotes: { zz: 'x' },
    objects: {
      o: { name: 'O', one: '한 줄', table: 'x', ports: [{ id: 'in', n: '문', to: 'zz' }, { id: 'in', n: '' }],
        links: [['one', '@in', 'x'], ['one', '@out', 'x'], ['zz', 'one', 'x'], 'x', ['one']],
        parts: [{ id: 'one', n: L(17), d: L(41), fn: 'f' }, { id: 'one', n: 'user_id' }, { n: '없음' }, { id: 'two', parts: [{ id: 'x', n: 'x', d: 'x', parts: [{ id: 'y', n: 'y', d: 'y', parts: [{ id: 'z' }] }] }] },
          ...Array.from({ length: 8 }, (_, i) => ({ id: 'p' + i, n: 'n', d: 'd' }))] },
      lone: { links: [['a', 'b']] },
      deep: { name: 'D', one: 'd', img: 'no' }
    }
  };
  b.dataMap = { stores: [{ id: 's' }, { id: 's' }], data: [{ id: 'd', st: 'zz', w: [['ghost']], r: [[null]] }, { id: 'd', st: 's' }], flow: [{ o: 'ghost', dm: ['zz'] }] };
}));
add('지도 창 없이 지도', with_(b => { b.objectMap = {}; b.dataMap = {}; }));
add('판단 · 차트', with_(b => {
  b.frames.push({ id: 'i', title: 'i', layout: 'insight', insights: ['zz'] });
  b.insights = [{ type: 'bar' }, { id: 'x', type: 'pie' },
    { id: 'h', type: 'heatmap', t: L(25), d: L(101), f: 'zz', of: ['zz', 'a', 'done'], rubric: [L(91)], notes: [['a', 'b', L(46)]], basis: L(56), rows: ['a', 'b'], cols: ['c'], values: [[9], [1, 2]], scale: { max: 3 } },
    { id: 'h2', type: 'heatmap', t: 't', basis: 'b', rows: [1], cols: ['c', 'd', 'e'], values: [['x', null, 0.5]], scale: { min: 3, max: 3 } },
    { id: 'h3', type: 'heatmap', t: 't', basis: 'b', values: [[1]] },
    { id: 'b', type: 'bar', t: 't', basis: 'b', items: [['a'], ['b', -1], 'x'], img: 'no' },
    { id: 'b2', type: 'bar', t: 't', basis: 'b' },
    { id: 's', type: 'sankey', t: 't', basis: 'b', links: [['a', 'a', 1], ['a', 'b', 0], ['b', 'c', 1], ['c', 'b', 1]] },
    { id: 's2', type: 'sankey', t: 't', basis: 'b' },
    { id: 's2', type: 'sankey', t: 't', basis: 'b', count: 'nope' },
    { id: 'c1', type: 'sankey', t: 't', basis: 'b', count: 'calls', links: [1] },
    { id: 'c2', type: 'bar', t: 't', basis: 'b', count: 'state' },
    { id: 'c3', type: 'heatmap', t: 't', basis: 'b', count: ['links'], rows: ['a'], cols: ['x'], rubric: ['1'] }];
}));
add('저절로 세는 흐름도 — 요청이 있다', with_(b => {
  b.frames.push({ id: 'objects', title: 'o', layout: 'objects' });
  b.lanes = { u: ['사람', 'a'], s: ['서버', 'o2'] };
  b.objectMap = { packages: [{ id: 'q', row: 1, ids: ['o2'] }, { id: 'p', ids: ['o1'] }], laneMap: { u: 'o1' }, objects: { o1: { name: '1', one: '1' }, o2: { name: '2', one: '2' } } };
  b.usecases = [{ id: 'u', f: 'v', lanes: ['u', 's'], steps: [['u', 's', '보낸다']] }];
  b.insights = [{ id: 'c', type: 'sankey', t: 't', basis: 'b', count: 'calls' }];
}));
add('그릴 판단이 없는 창', with_(b => { b.frames.push({ id: 'i', title: 'i', layout: 'insight' }); }));
add('화면 · 카드 · 그 밖', with_(b => {
  b.frames.push({ id: 'c', title: 'c', layout: 'cards' }, { id: 'n', title: 'n', layout: 'rows', notes: {} });
  b.screens = [{ els: ['zz'], uc: 'zz' }];
  b.cards = [{ f: 'c', id: '1', s: 'x', els: ['zz'], to: ['zz'], img: 'noimg', sections: [{}, { p: 'x' }] }, { f: 'v', id: '1', n: 'n', img: './x' }, { f: 'zz', id: 2, n: 'n', s: 'rule', img: 'x.PNG' }];
  b.matrixRows = ['zz'];
  b.arrange = [['v', 'zz', ['v', 'yy']]];
  b.start = 'zz';
  b.lang = 'fr';
  b.texts = 'x';
}));
add('글 표', with_(b => { b.lang = 'ko'; b.texts = { ko: 'a.js', fr: 'b.js', en: ['here.js', 'gone.js', 'https://x/y.js'] }; }), { files: ['here.js'] });
add('상태 이름', with_(b => { b.states = { done: '됨 <b>', todo: 3, soon: '곧', part: '일부' }; }));
add('상태 이름의 꼴', with_(b => { b.states = '있음'; }));
add('상태 이름이 비었다', with_(b => { b.states = null; }));
add('요구 번호', with_(b => {
  b.elements.push(el('v', 'alone', 'requirement', '홀로', { s: 'part' }));
  b.elements.push(el('v', 'r', 'requirement', '요구', { no: 'FR-1', s: 'done' }), el('v', 'r2', 'requirement', '둘', { no: 'FR-1', s: 'part' }),
    el('v', 'r3', 'requirement', '셋', { no: 'FR-3', s: 'gone' }), el('v', 'r4', 'requirement', '넷', { no: 'FR-4', s: 'done' }), el('v', 'w', 'wp', '일', { reqs: ['fr1', 'FR-9', 'FR-3', 'FR-1', 'FR-1'] }), el('v', 'x', 'acomp', 'x', { reqs: [] }));
  b.cards = []; b.relations = [['a', 'r4', 'serving']];
  b.diagrams = { g: { type: 'sequence', reqs: 'FR-1' } };
}));
add('옆 파일의 그림', with_(b => { b.elements.push(el('v', 'b', 'acomp', '상자', { rep: { dia: ['act', 'gone'] } })); }), {
  side: `(function (B) {\n  B.diagrams = Object.assign(B.diagrams || {}, { act: {type: 'activity', nodes: [{id: 'a', n: '쓴다', kind: 'nope'}]} });\n})(window.BOARD = window.BOARD || {});` });
add('그림 점검', with_(b => { b.diagrams = [{ id: 'k', type: 'class', nodes: [{ id: 'm', n: 'M' }], edges: [['m', 'zz', 'assoc']] }, { id: 'u', type: 'nope' }]; }));
add('값이 아닌 식이 뒤에 붙은 파일', `window.BOARD = ${JSON.stringify(base())};\n`.replace('"보인다"', "'보' + '인다'") + '// 끝\n');

cases.forEach(([name, board, o]) => compare(name, board, { ...o, collect: true }));

/* ───────── ② check.mjs의 글이 모두 나왔나 ───────── */
// err(`…`) · warn('…') 의 글을 꺼내 `${…}`를 아무 글로 바꾼 본을 만든다
function templates(src) {
  const out = [];
  for (const m of src.matchAll(/\b(err|warn)\(\s*([`'"])/g)) {
    const q = m[2]; let i = m.index + m[0].length, parts = [''], depth = 0;
    for (; i < src.length; i++) {
      const c = src[i];
      if (depth) { if (c === '{') depth++; else if (c === '}') depth--; continue; }
      if (c === '\\') { parts[parts.length - 1] += src[++i]; continue; }
      if (c === q) break;
      if (q === '`' && c === '$' && src[i + 1] === '{') { depth = 1; i++; parts.push(''); continue; }
      parts[parts.length - 1] += c;
    }
    out.push({ kind: m[1], re: new RegExp('^' + (m[1] === 'err' ? '잘못' : '경고') + ' · ' + parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*?') + '$'), at: src.slice(0, m.index).split('\n').length });
  }
  return out;
}
const lines = [...seen];
// 이 엔진에서는 나올 수 없는 것 — 판단을 모르는 · 저절로 못 세는 옛 엔진의 글
const UNREACHABLE = /이 엔진은|그리개/;   // 그리개 파일이 없을 때의 글 — ab는 그리개를 품고 있고, node가 없을 때의 글은 ④에서 본다
const tpl = templates(fs.readFileSync(CHECK, 'utf8'));
const missed = tpl.filter(t => !UNREACHABLE.test(t.re.source.replace(/\\/g, '')) && !lines.some(l => t.re.test(l)));
if (tpl.length < 100) bad('글 본', `check.mjs에서 ${tpl.length}개밖에 못 꺼냈다`);
else if (missed.length) bad('빠진 규칙', `check.mjs의 글 가운데 시험에 안 나온 것: ${missed.map(t => `${t.at}줄`).join(' · ')}`);
else pass++;

/* ───────── ③ 본보기 보드를 망가뜨린 판 ───────── */
function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }
function mutate(B, r) {
  const spots = [];
  (function walk(v) { if (v && typeof v === 'object') for (const k of Object.keys(v)) { spots.push([v, k]); walk(v[k]); } })(B);
  const pick = a => a[Math.floor(r() * a.length)];
  const times = 1 + Math.floor(r() * 25);
  for (let i = 0; i < times; i++) {
    const [o, k] = pick(spots), v = o[k], how = Math.floor(r() * 7);
    if (how === 0) delete o[k];
    else if (how === 1) o[k] = 'zz_' + k;
    else if (how === 2) o[k] = typeof v === 'string' ? v + L(10 + Math.floor(r() * 60)) : 7;
    else if (how === 3) o[k] = pick(spots)[0][pick(spots)[1]] ?? '';
    else if (how === 4 && Array.isArray(v)) o[k] = [...v, ...v.slice(0, 2)];
    else if (how === 5) o[k] = pick([0, '', false, null, [], {}, -1.5, ['a']]);
    else if (Array.isArray(o)) o.push(clone(v ?? null));
    else o[pick(['see', 'kids', 'rep', 'reqs', 'no', 's', 'col', 'row', 'span', 'img', 'f', 't'])] = clone(v ?? null);
  }
  return B;
}
const samples = ['examples/memo', 'docs/board'].map(d => {
  const win = {};
  for (const f of ['board-data.js', 'diagrams.js']) { const p = path.join(root, d, f); if (fs.existsSync(p)) new Function('window', fs.readFileSync(p, 'utf8'))(win); }
  return win.BOARD;
});
samples.forEach((B, i) => compare(`본보기 ${i}`, clone(B)));
for (let n = 0; n < MUTANTS; n++) {
  const r = rng(1000 + n * 7919);
  r(); r();
  compare(`망가뜨린 판 ${n}`, mutate(clone(samples[n % 8 ? 0 : 1]), r));
}

/* ───────── ④ node가 없을 때 ───────── */
{
  const f = path.join(root, 'docs/board/board-data.js');
  const a = run(AB, ['check', f], { ...process.env, PATH: path.join(T, 'nowhere') });
  if (a.status !== 0 || !/node가 없어 다이어그램은 점검하지 못했다/.test(a.stdout)) bad('node 없이', `끝 번호 ${a.status}\n${a.stdout}${a.stderr}`); else pass++;
}

console.log(`ab check 점검 — 맞음 ${pass} · 다름 ${fail}${skipped ? ` · check.mjs가 죽어 건너뜀 ${skipped}` : ''}`);
process.exit(fail ? 1 : 0);
