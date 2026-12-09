/*! archi-board engine v2 (skeleton) — step table. MIT License
 * Reads a format-1 board (window.BOARD) and returns the reading order: seven fixed steps, each with the models found on the board.
 *   ArchiSteps.plan(board)  → [{id, n, of, title, q, layer, models: [{key, kind, id, label, sub}]}]   (empty steps are left out; n is the step's place among the shown steps)
 *   ArchiSteps.reqIndex(board) → {'FR-1': {id, name, s, keys: [model key], nodes: {diagramId: [nodeId]}, boxes: [element id]}}
 *   ArchiSteps.STEPS · ArchiSteps.stepOfFrame(frame, board) · ArchiSteps.stepOfDiagram(spec)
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
  view: ['한 장 그림', 'One-page picture'], map: ['설계 지도', 'Design map'], chain: ['차례 사슬', 'Sequence chain'], rows: ['층별 뷰', 'Layered view'],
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

// The layer most of a frame's boxes live in, and its share (ties go to the earlier step)
function topLayer(f, B) {
  const votes = {}; let n = 0;
  els(B).filter(e => e.f === f.id).forEach(e => { const s = TYPE_STEP[e.t]; if (s) { votes[s] = (votes[s] || 0) + 1; n++; } });
  const top = Object.keys(votes).sort((a, b) => votes[b] - votes[a] || IDS.indexOf(a) - IDS.indexOf(b))[0] || null;
  return {top, share: top ? votes[top] / n : 0};
}
// Which model a frame is. A view frame where half or more of the boxes share one layer answers that layer's question
// (mostly steps → the sequence chain); a wider mix is the one-page picture.
function frameKind(f, B) {
  const L = f.layout || 'rows';
  if (L === 'view' && f.map) return 'map';
  if (L === 'view') { const t = topLayer(f, B); return t.share >= 0.5 && t.top === 'order' ? 'chain' : 'view'; }
  return L;
}
function stepOfFrame(f, B) {
  if (IDS.includes(f.step)) return f.step;
  const k = frameKind(f, B);
  if (k === 'view') { const t = topLayer(f, B); return t.share >= 0.5 && t.top !== 'judge' ? t.top : 'who'; }
  const fixed = {map: 'why', chain: 'order', ring: 'order', time: 'judge', objects: 'build', datamap: 'data', matrix: 'build', screens: 'who', insight: 'judge'};
  if (fixed[k]) return fixed[k];
  if (k === 'cards') { // cards that hold diagrams follow their diagrams; plain scene cards are an order of scenes
    const D = Object.fromEntries(diagrams(B)), votes = {};
    arr(B.cards).filter(c => c.f === f.id).forEach(c => [].concat(c.dia || []).forEach(id => { const s = D[id] && stepOfDiagram(D[id]); if (s) votes[s] = (votes[s] || 0) + 1; }));
    return Object.keys(votes).sort((a, b) => votes[b] - votes[a] || IDS.indexOf(a) - IDS.indexOf(b))[0] || 'order';
  }
  return topLayer(f, B).top || 'build'; // rows and anything unknown
}

const L2 = (pair, lang) => pair ? pair[lang === 'en' ? 1 : 0] : '';

function plan(B, opt) {
  const lang = (opt && opt.lang) || (B && B.lang === 'en' ? 'en' : 'ko');
  const out = {}; IDS.forEach(id => { out[id] = []; });
  const add = (step, m) => { if (out[step] && !out[step].some(x => x.key === m.key)) out[step].push(m); };
  const E = els(B), R = rels(B), REQ = E.filter(e => (e.t === 'requirement' || e.t === 'constraint') && e.no);

  // 1. requirement numbers first — the thread every later step can be followed by
  if (REQ.length) add('why', {key: 'reqs', kind: 'reqs', id: '', label: lang === 'en' ? 'Requirement numbers' : '요구 번호', sub: REQ.map(r => r.no).slice(0, 4).join(' · ') + (REQ.length > 4 ? ' …' : '')});
  // 2. frames, in board order
  arr(B && B.frames).forEach(f => { if (!f || !f.id) return; const k = frameKind(f, B);
    add(stepOfFrame(f, B), {key: 'frame:' + f.id, kind: 'frame', id: f.id, label: f.button || f.title || f.id, sub: L2(LAYOUT_NAME[k] || LAYOUT_NAME.rows, lang), layout: k}); });
  // 3. use cases: the list answers "who · what", each flowchart answers "in what order"
  const UC = arr(B && B.usecases).filter(u => u && u.id);
  if (UC.length) add('who', {key: 'ucs', kind: 'ucs', id: '', label: lang === 'en' ? 'Use cases' : '유즈케이스', sub: lang === 'en' ? `${UC.length} use cases` : `${UC.length}개`});
  UC.forEach(u => add('order', {key: 'uc:' + u.id, kind: 'uc', id: u.id, label: u.t || u.s || u.id, sub: lang === 'en' ? 'Flowchart' : '순서도'}));
  // 4. diagrams
  // a diagram with no title takes the name of what it is drawn from (use case · box · object), else its id
  const OBJ = ((B && B.objectMap) || {}).objects || {}, nameOf = id => { const u = UC.find(x => x.id === id), e = E.find(x => x.id === id); return u ? u.t || u.s : e ? e.n : OBJ[id] ? OBJ[id].name : ''; };
  diagrams(B).forEach(([id, d]) => { const s = stepOfDiagram(d); if (!s) return; const of = [].concat(d.of || []).map(nameOf).filter(Boolean);
    add(s, {key: 'dia:' + id, kind: 'dia', id, label: d.t || (of.length ? of.slice(0, 2).join(' · ') + (of.length > 2 ? ' …' : '') : id), sub: L2(DIA_NAME[d.type], lang)}); });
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

const API = {version: '2.0.0-skeleton', STEPS, GROUP, DIA_STEP, plan, reqIndex, stepOfFrame, stepOfDiagram, frameKind, elements: els};
root.ArchiSteps = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
