#!/usr/bin/env node
// engine/v2 skeleton tests (no browser):
//   ① the step table comes out of board data in the right order — the memo board gives all seven steps
//   ② old-shaped boards (engine 1.0 rows · cards + gantt · front pictures only · no frames) still plan: every frame lands in exactly one step, empty steps are skipped
//   ③ requirement numbers reach the expected models · ④ addresses round-trip and fall back · ⑤ every model has an adapter, every diagram model draws
//   ⑥ switch.js opens the shell only with ?engine=2
//   ⑦ the frame rules one by one (tools/fixtures/v2/rules.js) and the step table as text — `ab steps` prints the same table (rust/tests/steps.sh compares the bytes)
// Usage: node tools/test-v2.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const S = require(path.join(root, 'engine/v2/steps.js'));
const R = require(path.join(root, 'engine/v2/route.js'));
const A = require(path.join(root, 'engine/v2/adapters.js'));
const D = require(path.join(root, 'engine/v1/diagram.js'));

let pass = 0, fail = 0;
const ok = (cond, name, more) => { if (cond) pass++; else { fail++; console.log(`FAIL · ${name}${more ? ' — ' + more : ''}`); } };
const load = (...files) => { const ctx = {window: {}}; vm.createContext(ctx); files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx)); return ctx.window.BOARD; };
const keys = p => Object.fromEntries(p.map(s => [s.id, s.models.map(m => m.key)]));
const ORDER = ['why', 'who', 'order', 'build', 'data', 'place', 'judge'];

// every frame exactly once, steps in fixed order, numbering 1..n, every model has an adapter and every diagram model draws
function common(name, B) {
  const p = S.plan(B), all = p.flatMap(s => s.models.map(m => m.key));
  ok(p.every((s, i) => s.n === i + 1 && s.of === p.length), `${name}: steps are numbered 1..${p.length}`);
  ok(p.map(s => s.id).every((id, i, a) => i === 0 || ORDER.indexOf(a[i - 1]) < ORDER.indexOf(id)), `${name}: steps keep the reading order`, p.map(s => s.id).join(','));
  ok(p.every(s => s.models.length > 0), `${name}: no empty step is shown`);
  (B.frames || []).forEach(f => ok(all.filter(k => k === 'frame:' + f.id).length === 1, `${name}: frame ${f.id} is in exactly one step`));
  ok(new Set(all).size === all.length, `${name}: no model is listed twice`);
  p.forEach(s => s.models.forEach(m => {
    ok(A.show(m, {}).where !== 'none', `${name}: ${m.key} has an adapter`);
    if (m.kind === 'dia') { const spec = Object.assign({id: m.id}, B.diagrams[m.id]); let svg = ''; try { svg = D.svg(spec, {board: B}); } catch (e) { svg = 'ERR ' + e.message; }
      ok(/^<svg/.test(svg), `${name}: ${m.key} draws with engine/v1/diagram.js`, svg.slice(0, 80)); }
  }));
  return p;
}

// ① memo board: all seven steps
{
  const B = load('examples/memo/board-data.js'), p = common('memo', B), k = keys(p);
  ok(p.map(s => s.id).join(',') === ORDER.join(','), 'memo: seven steps why → judge', p.map(s => s.id).join(','));
  ok(k.why[0] === 'reqs' && k.why.includes('frame:design') && k.why.includes('frame:why'), 'memo: why = requirement numbers + design map + goals', k.why.join(' '));
  ok(k.who.includes('frame:big') && k.who.includes('ucs'), 'memo: who = one-page picture + use cases', k.who.join(' '));
  ok(['frame:trip', 'frame:loop', 'uc:save', 'uc:find', 'dia:seq_save'].every(x => k.order.includes(x)), 'memo: order = chain + loop + flowcharts + sequence diagrams', k.order.join(' '));
  ok(['frame:parts', 'frame:objects', 'dia:cls_all'].every(x => k.build.includes(x)), 'memo: structure = layered view + object map + class diagram', k.build.join(' '));
  ok(k.data.join() === 'frame:data', 'memo: data = data map', k.data.join(' '));
  ok(k.place.join() === 'boxes:place', 'memo: placement = its node boxes (no frame or diagram of its own)', k.place.join(' '));
  ok(['frame:judge', 'frame:road', 'impact'].every(x => k.judge.includes(x)), 'memo: decisions = charts + gantt + impact', k.judge.join(' '));
  ok(p[2].models.find(m => m.key === 'dia:seq_save').label === '메모를 저장한다', 'memo: an untitled diagram takes its use case name');
  // ③ requirement thread
  const I = S.reqIndex(B);
  ok(Object.keys(I).join() === 'FR-1,NFR-1,FR-2', 'memo: three requirement numbers', Object.keys(I).join());
  ok(['reqs', 'frame:design', 'uc:save', 'dia:seq_save', 'frame:objects', 'impact'].every(x => I['FR-1'].keys.includes(x)), 'memo: FR-1 reaches design map · flowchart · sequence · object map · impact', I['FR-1'].keys.join(' '));
  const fr = A.show(p[3].models.find(m => m.key === 'frame:objects'), {on: 'FR-1', reqs: I});
  ok(JSON.stringify(fr.calls) === JSON.stringify([['openFrame', 'objects'], ['impact', 'rq_keep']]), 'memo: following FR-1 on a frame opens it and lights what FR-1 reaches', JSON.stringify(fr.calls));
  const far = p.flatMap(x => x.models).find(m => m.kind === 'frame' && !I['FR-1'].keys.includes(m.key));
  ok(far && JSON.stringify(A.show(far, {on: 'FR-1', reqs: I}).calls) === JSON.stringify([['openFrame', far.id]]), 'memo: a frame FR-1 does not reach is only opened', far && far.key);
}

// ② the skill's own board (with diagrams.js) and old-shaped boards
{
  const B = load('docs/board/board-data.js', 'docs/board/diagrams.js'), p = common('docs/board', B), k = keys(p);
  ok(p.length === 7, 'docs/board: seven steps', p.map(s => s.id).join(','));
  ok(k.place.includes('dia:dep_place') && k.place.includes('frame:v_place'), 'docs/board: placement = deployment diagram + "where it is" picture', k.place.join(' '));
  ok(k.data.includes('dia:er_create') && k.data.includes('frame:data'), 'docs/board: data = ER + data map', k.data.join(' '));
  const ids = Object.keys(B.diagrams).filter(id => S.stepOfDiagram(B.diagrams[id]));
  ok(ids.every(id => p.some(s => s.models.some(m => m.key === 'dia:' + id))), 'docs/board: every drawable diagram is in a step');
  // the two frames the rules cannot place carry a `step` field; without it the board still plans and only those two move back
  ok(k.order.includes('frame:v_flow') && k.why.includes('frame:practices'), 'docs/board: step fields put "how a word becomes a board" in order and the method cards in why', JSON.stringify([k.order.slice(0, 5), k.why]));
  ok(k.order.includes('frame:v_bpmn') && k.build.includes('frame:arch_4tier') && k.who.includes('frame:v_arch'), 'docs/board: a picture of mostly steps → order, the layered detail → structure, the opening frame → who');
  const old = load('docs/board/board-data.js', 'docs/board/diagrams.js'); old.frames.forEach(f => { delete f.step; });
  const ko = keys(common('docs/board without step', old)), where = (kk, key) => ORDER.find(s => (kk[s] || []).includes(key));
  const moved = old.frames.map(f => 'frame:' + f.id).filter(key => where(k, key) !== where(ko, key));
  ok(moved.join() === 'frame:v_flow,frame:practices' && where(ko, 'frame:v_flow') === 'build' && where(ko, 'frame:practices') === 'order', 'docs/board without step: same board, only the two frames fall back to the guess', moved.join());
}
{
  const B = load('tools/fixtures/v2/old-1.0.js'), p = common('old 1.0', B), k = keys(p);
  ok(p.map(s => s.id).join() === 'why,who,order,build,data,place', 'old 1.0: six steps, no decisions step', p.map(s => s.id).join());
  ok(k.why.join() === 'frame:goals' && k.who.join() === 'boxes:who' && k.place.join() === 'frame:run', 'old 1.0: rows frames go by their layer; a step with only boxes lists them', JSON.stringify(k));
}
{
  const B = load('tools/fixtures/v2/cards-time.js'), p = common('cards + time', B);
  ok(p.map(s => s.id).join() === 'order,judge', 'cards + time: two steps — scene cards, then gantt + chart', p.map(s => s.id).join());
  ok(keys(p).judge.includes('ins:status'), 'cards + time: a chart with no frame of its own is a decisions model');
}
{
  const B = load('tools/fixtures/v2/view-only.js'), p = common('front only', B), k = keys(p);
  ok(k.who.join() === 'frame:big' && k.order.join() === 'frame:trip' && k.place.join() === 'frame:where', 'front only: wide picture → who, chain → order, step override → placement', JSON.stringify(k));
  ok(p[0].title === 'Who · what', 'front only: an English board gets English step names', p[0].title);
}
{
  const p = S.plan(load('tools/fixtures/v2/empty.js'));
  ok(Array.isArray(p) && p.length === 0, 'empty: no frames → no steps, no error');
  ok(R.fit({s: 'why', m: '', on: ''}, p).s === '', 'empty: the address falls back to nothing');
}

// ⑦ the rules, one frame each
{
  const B = load('tools/fixtures/v2/rules.js'), p = common('rules', B), k = keys(p);
  const why = Object.fromEntries(p.flatMap(s => s.models.filter(m => m.why).map(m => [m.key, m.why.join(' ')])));
  const at = (key, step, rule, name) => ok((k[step] || []).includes(key) && why[key] === rule, `rules: ${name}`, `${key} → ${ORDER.find(s => (k[s] || []).includes(key))} (${why[key]})`);
  at('frame:big', 'who', 'start', 'the frame `start` names is the one-page picture, even when it is not first and is mostly steps');
  at('frame:trip', 'order', 'boxes order 2 3', 'a front picture of mostly steps is a sequence chain');
  at('frame:keep', 'data', 'boxes data 2 5', 'another front picture goes by the layer it draws most, even under half');
  at('frame:bare', 'who', 'none', 'a front picture with no boxes stays with who · what');
  at('frame:goals', 'why', 'boxes why 1 2', 'a layered frame goes to the layer that holds half (a tie goes to the earlier step)');
  at('frame:stack', 'build', 'mixed why 2 5', 'a layered frame where no layer holds half is the layered view → structure');
  at('frame:flows', 'order', 'flow', 'a frame with flowcharts and no boxes → order');
  at('frame:blank', 'build', 'none', 'a frame with nothing to go by → structure');
  at('frame:models', 'build', 'dias build 2 3', 'cards follow their diagrams');
  at('frame:scenes', 'order', 'cards', 'plain cards are an order of scenes');
  at('frame:said', 'judge', 'step', 'a step field wins on cards');
  at('frame:path', 'order', 'step', 'a step field wins on a front picture');
  at('dia:er', 'build', 'step', 'a step field wins on a diagram');
  ok(p.flatMap(s => s.models).find(m => m.key === 'frame:path').layout === 'chain' && p.flatMap(s => s.models).find(m => m.key === 'frame:keep').layout === 'pic', 'rules: front pictures are named by where they land (chain in order, picture elsewhere)');
  ok(S.onePage({frames: [{id: 'a', layout: 'view'}], elements: [['a', 'x', 'bprocess', 'X'], ['a', 'y', 'bprocess', 'Y']]}).id === '', 'rules: with no start, a first picture of one layer is not taken for the one-page picture');
  const t = S.table(B), lines = t.split('\n');
  ok(lines[0] === '# Rules \\| one of each board — 단계 순서 표' && lines[2] === '단계 7 · 모델 19 · 창 12 · step 칸 3', 'table: title (| escaped, line break folded) and counts', lines[0] + ' / ' + lines[2]);
  ok(lines.filter(l => l.startsWith('| ')).length === 1 + 19 && lines.includes('| 4 짜임 | `frame:stack` | Layer by layer | 층별 뷰 | 절반을 채운 층 없음 (왜 2 / 5) |'), 'table: one row per model with the rule in words');
  ok(t === fs.readFileSync(path.join(root, 'rust/tests/steps/rules.md'), 'utf8'), 'table: same bytes as the sample ab steps is held to (rust/tests/steps/rules.md)');
  ok(S.table(load('tools/fixtures/v2/view-only.js')).split('\n').slice(0, 5).join('|') === '# Front only — step table||steps 5 · models 5 · frames 3 · step fields 1||| Step | Model | Name | Kind | Why here |', 'table: an English board gets an English table');
  ok(S.table(load('tools/fixtures/v2/empty.js')) === '# Empty — 단계 순서 표\n\n단계 0 · 모델 0 · 창 0 · step 칸 0\n', 'table: a board with no steps is a title and a count');
}

// ④ addresses
{
  const st = {s: 'order', m: 'dia:seq_save', on: 'FR-1'};
  ok(R.format(st) === '#s=order&m=dia:seq_save&on=FR-1', 'route: format', R.format(st));
  ok(R.same(R.parse(R.format(st)), st), 'route: parse(format(x)) = x');
  ok(R.same(R.parse('#go=rq_keep'), {s: '', m: '', on: ''}), 'route: a v1 address (#go=) is not read as a v2 one');
  const B = load('examples/memo/board-data.js'), p = S.plan(B), I = S.reqIndex(B);
  ok(R.same(R.fit({s: 'nope', m: '', on: ''}, p, I), {s: 'why', m: 'reqs', on: ''}), 'route: an unknown step falls back to the first step');
  ok(R.same(R.fit({s: '', m: 'dia:cls_all', on: 'FR-9'}, p, I), {s: 'build', m: 'dia:cls_all', on: ''}), 'route: a model alone finds its step; an unknown number is dropped');
  ok(R.same(R.fit({s: 'data', m: 'frame:big', on: 'FR-1'}, p, I), {s: 'data', m: 'frame:data', on: 'FR-1'}), 'route: a model from another step falls back to this step\'s first model');
}

// ⑥ switch.js
{
  const src = fs.readFileSync(path.join(root, 'engine/v2/switch.js'), 'utf8');
  const run = href => { let to = null; const ctx = {URL, location: {href, replace: u => { to = u; }}, document: {currentScript: {src: 'http://x.test/engine/v2/switch.js'}}, window: {}}; vm.createContext(ctx); vm.runInContext(src, ctx); return to; };
  ok(run('http://x.test/examples/memo/index.html') === null, 'switch: without ?engine=2 nothing happens');
  const to = run('http://x.test/examples/memo/index.html?engine=2&lang=en#s=data');
  const u = to && new URL(to);
  ok(u && u.pathname === '/engine/v2/index.html' && u.searchParams.get('board') === 'http://x.test/examples/memo/index.html?lang=en' && u.hash === '#s=data', 'switch: ?engine=2 opens the shell with the board page (engine param removed, lang and v2 hash kept)', to);
}

console.log(`engine/v2: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
