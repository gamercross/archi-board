/*! archi-board engine v2 (skeleton) — addresses. MIT License
 * Every view has an address in the shell's own hash, so reload, a sent link and the browser's back button all land on the same place:
 *   #s=<step id>&m=<model key>&on=<requirement number>     e.g.  #s=order&m=dia:seq_save&on=FR-1
 * The board inside the shell keeps its own address (v1 hash routes such as #go= · #fr=); the two never share a hash.
 *   ArchiRoute.parse(hash) → {s, m, on}   ·   ArchiRoute.format({s, m, on}) → '#s=…'   ·   ArchiRoute.fit(state, plan) → the nearest state the board can show
 */
(function (root) {
'use strict';
const KEYS = ['s', 'm', 'on'];
function parse(hash) {
  const out = {s: '', m: '', on: ''};
  const h = String(hash || '').replace(/^#/, ''); if (!h) return out;
  h.split('&').forEach(p => { const i = p.indexOf('='); if (i < 1) return; const k = p.slice(0, i); if (!KEYS.includes(k)) return;
    try { out[k] = decodeURIComponent(p.slice(i + 1)); } catch (e) { out[k] = ''; } });
  return out;
}
function format(st) {
  const parts = KEYS.filter(k => st && st[k]).map(k => k + '=' + encodeURIComponent(st[k]).replace(/%3A/g, ':'));
  return parts.length ? '#' + parts.join('&') : '';
}
// Make a state fit a plan: a step the board does not have falls back to the first step; a model not in the step falls back to that step's first model.
// A requirement number the board does not know is dropped.
function fit(st, plan, reqs) {
  const steps = Array.isArray(plan) ? plan : [];
  if (!steps.length) return {s: '', m: '', on: ''};
  let step = steps.find(x => x.id === st.s);
  if (!step && st.m) step = steps.find(x => x.models.some(m => m.key === st.m)); // an address with a model but no step
  if (!step) step = steps[0];
  const model = step.models.find(m => m.key === st.m) || step.models[0];
  const on = st.on && reqs && reqs[st.on] ? st.on : '';
  return {s: step.id, m: model ? model.key : '', on};
}
const same = (a, b) => KEYS.every(k => (a && a[k] || '') === (b && b[k] || ''));
const API = {parse, format, fit, same};
root.ArchiRoute = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
