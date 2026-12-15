/*! archi-board engine v2 (skeleton) — step table. MIT License
 * Reads a format-1 board (window.BOARD) and returns the reading order: seven fixed steps, each with the models found on the board.
 *   ArchiSteps.plan(board)  → [{id, n, of, title, q, layer, models: [{key, kind, id, label, sub, why?}]}]   (empty steps are left out; n is the step's place among the shown steps)
 *   ArchiSteps.table(board) → the same plan as a markdown table, one row per model, with the rule that put it there. `ab steps` (rust/src/steps.rs) prints the same bytes.
 *   ArchiSteps.reqIndex(board) → {'FR-1': {id, name, s, keys: [model key], nodes: {diagramId: [nodeId]}, boxes: [element id]}}
 *   ArchiSteps.STEPS · ArchiSteps.placeFrame(frame, board) → {step, kind, why} · ArchiSteps.stepOfFrame(frame, board) · ArchiSteps.stepOfDiagram(spec)
 * The rules live twice — here and in rust/src/steps.rs. Change both; rust/tests/steps.sh compares the two tables byte for byte.
 * No DOM. Runs in the browser (window.ArchiSteps) and in node (module.exports).
 * Optional override fields (format 1 only grows, v1 ignores them): frames[].step · diagrams.<id>.step — one of the step ids below.
 */
(function (root) {
'use strict';
const arr = v => Array.isArray(v) ? v : [];

// The seven steps. `layer` is the ArchiMate layer colour the step borrows (v1 tokens --l-*).
const STEPS = [
  {id: 'why', title: {ko: '왜', en: 'Why'}, q: {ko: '왜 만드나 — 목적과 요구 번호', en: 'Why it exists — goals and requirement numbers'}, layer: 'mot'},
  {id: 'who', title: {ko: '누가 무엇을', en: 'Who · what'}, q: {ko: '누가 와서 무엇을 받나', en: 'Who comes and what they get'}, layer: 'bus'},
  {id: 'order', title: {ko: '차례', en: 'Order'}, q: {ko: '어떤 차례로 도나', en: 'In what order it runs'}, layer: 'bus'},
  {id: 'build', title: {ko: '짜임', en: 'Structure'}, q: {ko: '무엇으로 짜였나', en: 'What it is built from'}, layer: 'app'},
  {id: 'data', title: {ko: '데이터', en: 'Data'}, q: {ko: '무엇이 남고 어디로 가나', en: 'What is kept and where it goes'}, layer: 'app'},
  {id: 'place', title: {ko: '놓이는 곳', en: 'Placement'}, q: {ko: '어디에 놓여 도나', en: 'Where it runs'}, layer: 'tec'},
  {id: 'judge', title: {ko: '판단', en: 'Decisions'}, q: {ko: '무엇을 정했고, 바뀌면 어디를 보나', en: 'What was decided, and what to re-check when it changes'}, layer: 'imp'}
];
const IDS = STEPS.map(s => s.id);

// Element type → step (the ArchiMate layer a box lives in)
const GROUP = {
  why: ['stakeholder', 'driver', 'assessment', 'goal', 'outcome', 'principle', 'constraint', 'requirement', 'capability', 'resource', 'course'],
  who: ['bactor', 'brole', 'bservice', 'product'],
  order: ['bprocess', 'bevent'],
  build: ['acomp', 'aiface', 'aservice'],
  data: ['dobject', 'bobject'],
  place: ['node', 'syssw', 'tservice', 'artifact'],
  judge: ['plateau', 'wp']
};
const TYPE_STEP = {}; Object.keys(GROUP).forEach(k => GROUP[k].forEach(t => { TYPE_STEP[t] = k; }));

// Diagram type → step (types from engine/v1/diagram.js)
const DIA_STEP = {
  requirement: 'why', usecase: 'who',
  activity: 'order', sequence: 'order', communication: 'order', state: 'order', overview: 'order', timing: 'order',
  class: 'build', object: 'build', package: 'build', component: 'build', composite: 'build', context: 'build',
  er: 'data', dfd: 'data', deployment: 'place'
};
const DIA_NAME = {
  requirement: ['요구 다이어그램', 'Requirement diagram'], usecase: ['유스케이스 다이어그램', 'Use case diagram'], activity: ['액티비티 다이어그램', 'Activity diagram'],
  sequence: ['시퀀스 다이어그램', 'Sequence diagram'], communication: ['커뮤니케이션 다이어그램', 'Communication diagram'], state: ['상태 다이어그램', 'State diagram'],
  overview: ['인터랙션 개요', 'Interaction overview'], timing: ['타이밍 다이어그램', 'Timing diagram'], class: ['클래스 다이어그램', 'Class diagram'],
  object: ['객체 다이어그램', 'Object diagram'], package: ['패키지 다이어그램', 'Package diagram'], component: ['컴포넌트 다이어그램', 'Component diagram'],
  composite: ['안쪽 구조', 'Composite structure'], context: ['이어진 것', 'Context'], er: ['ER 다이어그램', 'ER diagram'], dfd: ['자료 흐름도', 'Data flow diagram'],
  deployment: ['배치 다이어그램', 'Deployment diagram']
};
// Frame layout → model name (for the picker's second line)
const LAYOUT_NAME = {
  view: ['한 장 그림', 'One-page picture'], pic: ['앞면 그림', 'Front picture'], map: ['설계 지도', 'Design map'], chain: ['차례 사슬', 'Sequence chain'], rows: ['층별 뷰', 'Layered view'],
  ring: ['메인 흐름 고리', 'Main loop'], time: ['간트', 'Gantt'], objects: ['객체 지도', 'Object map'], datamap: ['데이터 지도', 'Data map'],
  matrix: ['앱 × 유즈케이스 표', 'App × use case table'], screens: ['화면 사진', 'Screens'], cards: ['카드 창', 'Cards'], insight: ['판단 차트', 'Decision charts']
};

// Normalise elements (array form → object) and relations
function els(B) {
  return arr(B && B.elements).map(e => Array.isArray(e) ? Object.assign({f: e[0], id: e[1], t: e[2], n: e[3], d: e[4], s: e[5], c: e[6]}, e[7] && typeof e[7] === 'object' ? e[7] : {}) : e).filter(e => e && e.id);
}
const rels = B => arr(B && B.relations).filter(Array.isArray).map(r => ({a: r[0], b: r[1], t: r[2]}));
const diagrams = B => { const D = (B && B.diagrams) || {}; return Array.isArray(D) ? D.filter(d => d && d.id).map(d => [d.id, d]) : Object.keys(D).map(k => [k, D[k]]); };
const hasReq = (x, no) => arr(x && x.reqs).includes(no);

function stepOfDiagram(spec) {
  if (spec && IDS.includes(spec.step)) return spec.step;
  return DIA_STEP[spec && spec.type] || null;
}

// The layer most of a frame's boxes live in: {top, count, n} (ties go to the earlier step; boxes of no layer do not vote)
function topLayer(f, B) {
  const votes = {}; let n = 0;
  els(B).filter(e => e.f === f.id).forEach(e => { const s = TYPE_STEP[e.t]; if (s) { votes[s] = (votes[s] || 0) + 1; n++; } });
  const top = IDS.reduce((best, id) => (votes[id] || 0) > (votes[best] || 0) ? id : best, IDS[0]);
  return votes[top] ? {top, count: votes[top], n} : {top: null, count: 0, n: 0};
}
const half = t => t.count * 2 >= t.n;
// The one-page picture — the frame a first-time reader opens on. `start` when it names a front picture (a view frame that is not the design map);
// on a board with no such `start`, the first front picture whose boxes are a mix (no layer holds half). A frame with its own `step` is never it.
function onePage(B) {
  const V = arr(B && B.frames).filter(f => f && f.id && f.layout === 'view' && !f.map && !IDS.includes(f.step));
  const s = V.find(f => f.id === B.start); if (s) return {id: s.id, by: 'start'};
  const m = V.find(f => { const t = topLayer(f, B); return t.top && !half(t); });
  return m ? {id: m.id, by: 'first'} : {id: '', by: ''};
}
const FIXED = {ring: 'order', time: 'judge', objects: 'build', datamap: 'data', matrix: 'build', screens: 'who', insight: 'judge'};
// Where a frame goes: {step, kind, why}. `why` is the rule that decided — ['step'] · ['start'] · ['first'] · ['layout', name] · ['boxes', layer, count, of]
// · ['mixed', layer, count, of] · ['dias', step, count, of] · ['cards'] · ['flow'] · ['none'].
function placeFrame(f, B, one) {
  const L = f.layout || 'rows', t = topLayer(f, B), boxes = ['boxes', t.top, t.count, t.n];
  one = one || onePage(B);
  let step, kind = L, why;
  if (L === 'view' && f.map) { step = 'why'; kind = 'map'; why = ['layout', 'view + map']; }
  else if (L === 'view' && one.id === f.id) { step = 'who'; why = [one.by]; }                     // the one-page picture
  else if (L === 'view') { step = t.top || 'who'; why = t.top ? boxes : ['none']; }               // any other front picture answers the question of the layer it draws most
  else if (FIXED[L]) { step = FIXED[L]; why = ['layout', L]; }
  else if (L === 'cards') { // cards that hold diagrams follow their diagrams; plain cards are an order of scenes
    const D = Object.fromEntries(diagrams(B)), votes = {}; let n = 0;
    arr(B.cards).filter(c => c && c.f === f.id).forEach(c => [].concat(c.dia || []).forEach(id => { const s = D[id] && stepOfDiagram(D[id]); if (s) { votes[s] = (votes[s] || 0) + 1; n++; } }));
    const top = IDS.reduce((best, id) => (votes[id] || 0) > (votes[best] || 0) ? id : best, IDS[0]);
    step = n ? top : 'order'; why = n ? ['dias', top, votes[top], n] : ['cards'];
  }
  else if (t.top && half(t)) { step = t.top; why = boxes; }                                       // rows (and any layout not known here): one layer holds half or more
  else if (t.top) { step = 'build'; why = ['mixed', t.top, t.count, t.n]; }                       // several layers stacked — the layered view itself
  else if (arr(B.usecases).some(u => u && u.f === f.id)) { step = 'order'; why = ['flow']; }      // no boxes, only flowcharts
  else { step = 'build'; why = ['none']; }
  if (IDS.includes(f.step)) { step = f.step; why = ['step']; }
  if (L === 'view' && !f.map && one.id !== f.id) kind = step === 'order' ? 'chain' : 'pic';
  return {step, kind, why};
}
const frameKind = (f, B) => placeFrame(f, B).kind;
const stepOfFrame = (f, B) => placeFrame(f, B).step;

const L2 = (pair, lang) => pair ? pair[lang === 'en' ? 1 : 0] : '';

function plan(B, opt) {
  const lang = (opt && opt.lang) || (B && B.lang === 'en' ? 'en' : 'ko');
  const out = {}; IDS.forEach(id => { out[id] = []; });
  const add = (step, m) => { if (out[step] && !out[step].some(x => x.key === m.key)) out[step].push(m); };
  const E = els(B), R = rels(B), REQ = E.filter(e => (e.t === 'requirement' || e.t === 'constraint') && e.no);

  // 1. requirement numbers first — the thread every later step can be followed by
  if (REQ.length) add('why', {key: 'reqs', kind: 'reqs', id: '', label: lang === 'en' ? 'Requirement numbers' : '요구 번호', sub: REQ.map(r => r.no).slice(0, 4).join(' · ') + (REQ.length > 4 ? ' …' : '')});
  // 2. frames, in board order
  const one = onePage(B);
  arr(B && B.frames).forEach(f => { if (!f || !f.id) return; const p = placeFrame(f, B, one);
    add(p.step, {key: 'frame:' + f.id, kind: 'frame', id: f.id, label: f.button || f.title || f.id, sub: L2(LAYOUT_NAME[p.kind] || LAYOUT_NAME.rows, lang), layout: p.kind, why: p.why}); });
  // 3. use cases: the list answers "who · what", each flowchart answers "in what order"
  const UC = arr(B && B.usecases).filter(u => u && u.id);
  if (UC.length) add('who', {key: 'ucs', kind: 'ucs', id: '', label: lang === 'en' ? 'Use cases' : '유즈케이스', sub: lang === 'en' ? `${UC.length} use cases` : `${UC.length}개`});
  UC.forEach(u => add('order', {key: 'uc:' + u.id, kind: 'uc', id: u.id, label: u.t || u.s || u.id, sub: lang === 'en' ? 'Flowchart' : '순서도'}));
  // 4. diagrams
  // a diagram with no title takes the name of what it is drawn from (use case · box · object), else its id
  const OBJ = ((B && B.objectMap) || {}).objects || {}, nameOf = id => { const u = UC.find(x => x.id === id), e = E.find(x => x.id === id); return u ? u.t || u.s : e ? e.n : OBJ[id] ? OBJ[id].name : ''; };
  diagrams(B).forEach(([id, d]) => { const s = stepOfDiagram(d); if (!s) return; const of = [].concat(d.of || []).map(nameOf).filter(Boolean);
    add(s, {key: 'dia:' + id, kind: 'dia', id, label: d.t || (of.length ? of.slice(0, 2).join(' · ') + (of.length > 2 ? ' …' : '') : id), sub: L2(DIA_NAME[d.type], lang), why: IDS.includes(d.step) ? ['step'] : ['type', d.type]}); });
  // 5. decision charts that have no frame of their own
  if (arr(B && B.insights).length && !arr(B.frames).some(f => f.layout === 'insight')) arr(B.insights).forEach(x => x && x.id && add('judge', {key: 'ins:' + x.id, kind: 'ins', id: x.id, label: x.t || x.title || x.id, sub: L2(LAYOUT_NAME.insight, lang)}));
  // 6. what to re-check when something changes — needs at least one requirement or changed box joined by a line
  const joined = new Set(R.flatMap(r => [r.a, r.b]));
  const impactIds = E.filter(e => (REQ.includes(e) || e.ch) && joined.has(e.id)).map(e => e.id);
  if (impactIds.length) add('judge', {key: 'impact', kind: 'impact', id: '', label: lang === 'en' ? 'If this changes' : '바뀌면 다시 볼 곳', sub: lang === 'en' ? `${impactIds.length} starting points` : `시작점 ${impactIds.length}개`, ids: impactIds});
  // 7. a step with no frame or diagram but with boxes of its layer still gets a list of those boxes (so old boards keep every question they can answer)
  IDS.forEach(s => { if (out[s].length) return; const ids = E.filter(e => TYPE_STEP[e.t] === s).map(e => e.id);
    if (ids.length) add(s, {key: 'boxes:' + s, kind: 'boxes', id: s, label: lang === 'en' ? 'Boxes on the board' : '보드의 상자', sub: lang === 'en' ? `${ids.length} boxes` : `상자 ${ids.length}개`, ids}); });

  const shown = STEPS.filter(s => out[s.id].length);
  return shown.map((s, i) => ({id: s.id, n: i + 1, of: shown.length, title: s.title[lang] || s.title.ko, q: s.q[lang] || s.q.ko, layer: s.layer, models: out[s.id]}));
}

// The rule behind a row, in words
const WHY = {
  step: ['step 칸', 'step field'], start: ['처음 여는 창 (start)', 'opening frame (start)'], first: ['첫 앞면 그림 — 층이 섞임', 'first front picture — a mix of layers'],
  cards: ['카드 창', 'cards'], flow: ['상자 없이 순서도만', 'flowcharts only, no boxes'], none: ['고를 근거 없음', 'nothing to go by']
};
function whyText(w, lang) {
  if (!w) return '';
  const en = lang === 'en', name = id => { const s = STEPS.find(x => x.id === id); return s ? s.title[en ? 'en' : 'ko'] : id; };
  if (w[0] === 'layout') return (en ? 'layout ' : '레이아웃 ') + w[1];
  if (w[0] === 'type') return (en ? 'diagram type ' : '그림 종류 ') + w[1];
  if (w[0] === 'boxes') return en ? `${w[2]} of ${w[3]} boxes: ${name(w[1])}` : `상자 ${w[3]}개 중 ${name(w[1])} ${w[2]}`;
  if (w[0] === 'mixed') return en ? `no layer holds half (${name(w[1])} ${w[2]} of ${w[3]})` : `절반을 채운 층 없음 (${name(w[1])} ${w[2]} / ${w[3]})`;
  if (w[0] === 'dias') return en ? `${w[2]} of ${w[3]} diagrams: ${name(w[1])}` : `그림 ${w[3]}개 중 ${name(w[1])} ${w[2]}`;
  return L2(WHY[w[0]], lang);
}
// The plan as a markdown table — what a person checks ("is every frame in the right step?"). One row per model, in reading order.
function table(B, opt) {
  const lang = (opt && opt.lang) || (B && B.lang === 'en' ? 'en' : 'ko'), en = lang === 'en';
  const p = plan(B, {lang}), cell = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|');
  const models = p.reduce((n, s) => n + s.models.length, 0), frames = arr(B && B.frames).filter(f => f && f.id);
  const fixed = p.reduce((n, s) => n + s.models.filter(m => m.why && m.why[0] === 'step').length, 0);
  const title = cell(B && B.title);
  let out = '# ' + (title ? title + ' — ' : '') + (en ? 'step table' : '단계 순서 표') + '\n\n';
  out += en ? `steps ${p.length} · models ${models} · frames ${frames.length} · step fields ${fixed}\n` : `단계 ${p.length} · 모델 ${models} · 창 ${frames.length} · step 칸 ${fixed}\n`;
  if (!p.length) return out;
  out += '\n' + (en ? '| Step | Model | Name | Kind | Why here |' : '| 단계 | 모델 | 이름 | 꼴 | 고른 까닭 |') + '\n|---|---|---|---|---|\n';
  p.forEach(s => s.models.forEach(m => { out += `| ${s.n} ${cell(s.title)} | \`${cell(m.key)}\` | ${cell(m.label)} | ${cell(m.sub)} | ${cell(whyText(m.why, lang))} |\n`; }));
  return out;
}

// Requirement number → every model it reaches. Simple rules (the full rules live in `ab req`): realization lines, `reqs` fields, `of` links.
function reqIndex(B) {
  const E = els(B), R = rels(B), byId = Object.fromEntries(E.map(e => [e.id, e]));
  const frames = arr(B && B.frames), UC = arr(B && B.usecases).filter(u => u && u.id), D = diagrams(B);
  const OBJ = ((B && B.objectMap) || {}).objects || {}, DM = (B && B.dataMap) || {};
  const fObjects = frames.find(f => f.layout === 'objects'), fData = frames.find(f => f.layout === 'datamap');
  const idx = {};
  E.filter(e => (e.t === 'requirement' || e.t === 'constraint') && e.no).forEach(r => {
    const keys = new Set(['reqs']), nodes = {}, boxes = new Set([r.id]);
    const fr = id => { if (id && frames.some(f => f.id === id)) keys.add('frame:' + id); };
    fr(r.f);
    R.filter(x => x.b === r.id && x.t === 'realization').forEach(x => { boxes.add(x.a); if (byId[x.a]) fr(byId[x.a].f); if (OBJ[x.a] && fObjects) fr(fObjects.id); });
    if (R.some(x => x.a === r.id || x.b === r.id)) keys.add('impact');
    Object.keys(OBJ).forEach(k => { if (hasReq(OBJ[k], r.no) && fObjects) { fr(fObjects.id); boxes.add(k); } });
    arr(DM.data).concat(arr(DM.stores)).forEach(x => { if (hasReq(x, r.no) && fData) fr(fData.id); });
    arr(B && B.cards).forEach(c => { if (hasReq(c, r.no)) fr(c.f); });
    E.filter(e => e.t === 'wp' && hasReq(e, r.no)).forEach(e => { fr(e.f); boxes.add(e.id); });
    const ucs = UC.filter(u => hasReq(u, r.no) || u.no === r.no); ucs.forEach(u => { keys.add('uc:' + u.id); fr(u.f); });
    D.forEach(([id, d]) => {
      const ofs = [].concat(d.of || []);
      const hitNodes = arr(d.nodes).filter(n => hasReq(n, r.no)).map(n => n.id);
      if (hasReq(d, r.no) || hitNodes.length || ofs.some(o => o === r.id || ucs.some(u => u.id === o) || boxes.has(o))) { keys.add('dia:' + id); if (hitNodes.length) nodes[id] = hitNodes; }
    });
    idx[r.no] = {id: r.id, name: r.n || '', s: r.s || '', keys: [...keys], nodes, boxes: [...boxes]};
  });
  return idx;
}

const API = {version: '2.0.0-skeleton', STEPS, GROUP, DIA_STEP, plan, table, whyText, reqIndex, placeFrame, onePage, stepOfFrame, stepOfDiagram, frameKind, elements: els};
root.ArchiSteps = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
