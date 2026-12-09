/*! archi-board engine v2 (skeleton) — model adapters. MIT License
 * One adapter per model kind. An adapter does not draw anything new: it says where the model shows and which existing v1 call draws it.
 *   'board' — the v1 board (engine/v1/board.js, unchanged) inside the shell; `calls` are window.ArchiBoard methods, run in order.
 *   'pane'  — the shell's own drawing area; diagrams come from engine/v1/diagram.js (ArchiDiagram.svg), lists from the board data.
 *   ArchiAdapters.show(model, {on, reqs, board}) → {where, calls?, pane?, hl?}
 *   ArchiAdapters.item(model, itemId, board) → {where: 'board', calls}  — what a row in a pane list opens
 */
(function (root) {
'use strict';
const KINDS = {
  frame: m => ({where: 'board', calls: [['openFrame', m.id]]}),          // every layout: view · map · rows · ring · time · objects · datamap · matrix · screens · cards · insight
  uc: m => ({where: 'board', calls: [['openStory', m.id]]}),             // the flowchart, followed scene by scene (story, or its steps as scenes)
  ins: m => ({where: 'board', calls: [['openInsight', m.id]]}),          // a decision chart that has no frame of its own
  dia: m => ({where: 'pane', pane: 'dia'}),                              // UML · ER · DFD · requirement — drawn by ArchiDiagram
  reqs: () => ({where: 'pane', pane: 'reqs'}),                           // requirement numbers table
  ucs: () => ({where: 'pane', pane: 'ucs'}),                             // use case list
  impact: () => ({where: 'pane', pane: 'impact'}),                       // starting points for "if this changes"
  boxes: () => ({where: 'pane', pane: 'boxes'})                          // boxes of one layer, for a step with no frame or diagram
};
const KNOWN = Object.keys(KINDS);

function show(m, ctx) {
  const a = m && KINDS[m.kind]; if (!a) return {where: 'none'};
  const out = a(m), hit = ctx && ctx.on && ctx.reqs && ctx.reqs[ctx.on];
  if (hit && out.where === 'board' && m.kind === 'frame' && hit.keys.includes(m.key)) out.calls = out.calls.concat([['impact', hit.id]]); // light where the number reaches
  if (hit && m.kind === 'dia') out.hl = (hit.nodes && hit.nodes[m.id]) || [];
  return out;
}
function frameOf(B, id) {
  const e = (B && Array.isArray(B.elements) ? B.elements : []).map(x => Array.isArray(x) ? {f: x[0], id: x[1]} : x).find(x => x && x.id === id);
  return e ? e.f : '';
}
function item(m, id, B) {
  if (m.kind === 'ucs') return {where: 'board', calls: [['openStory', id]]};
  if (m.kind === 'reqs' || m.kind === 'impact' || m.kind === 'boxes') { const f = frameOf(B, id); return {where: 'board', calls: (f ? [['openFrame', f]] : []).concat([['impact', id]])}; }
  return {where: 'none'};
}
const API = {show, item, KINDS: KNOWN};
root.ArchiAdapters = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
