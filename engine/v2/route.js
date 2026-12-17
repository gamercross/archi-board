/*! archi-board engine v2 (skeleton) — addresses. MIT License
 * Every view has an address in the shell's own hash, so reload, a sent link and the browser's back button all land on the same place:
 *   #s=<step id>&m=<model key>&on=<requirement number>&in=<step inside the board>     e.g.  #s=build&m=frame:objects&on=FR-1&in=go:ac_api
 * The shell owns the history. A step taken inside the v1 board (a box, an object, "if this changes" …) rides behind the shell's address as `in`:
 * it is the board's own v1 address (#go=ac_api · #in=obj,part&m=build) written as  <key>:<arguments>[;build], so v1 reads it back unchanged.
 *   ArchiRoute.parse(hash) → {s, m, on, in}   ·   ArchiRoute.format(state) → '#s=…'   ·   ArchiRoute.fit(state, plan) → the nearest state the board can show
 *   ArchiRoute.inner('#go=ac_api') → 'go:ac_api'   ·   ArchiRoute.hash('go:ac_api') → '#go=ac_api'
 */
(function (root) {
'use strict';
const KEYS = ['s', 'm', 'on', 'in'];
const ARGS = "[A-Za-z0-9\\-_.!~*'()%,]*"; // what v1 writes: encodeURIComponent output, arguments joined by commas
const INNER = new RegExp('^([a-z]+):(' + ARGS + ')(?:;(view|build))?$'), V1 = new RegExp('^#([a-z]+)=(' + ARGS + ')(?:&m=(view|build))?$');
const inner = hash => { const h = V1.exec(hash || ''); return h ? h[1] + ':' + h[2] + (h[3] ? ';' + h[3] : '') : ''; };
const hash = inn => { const h = INNER.exec(inn || ''); return h ? '#' + h[1] + '=' + h[2] + (h[3] ? '&m=' + h[3] : '') : ''; };
function parse(hash) {
  const out = {s: '', m: '', on: '', in: ''};
  const h = String(hash || '').replace(/^#/, ''); if (!h) return out;
  h.split('&').forEach(p => { const i = p.indexOf('='); if (i < 1) return; const k = p.slice(0, i), v = p.slice(i + 1); if (!KEYS.includes(k)) return;
    if (k === 'in') { out.in = INNER.test(v) ? v : ''; return; } // carried as v1 wrote it — not decoded here
    try { out[k] = decodeURIComponent(v); } catch (e) { out[k] = ''; } });
  return out;
}
function format(st) {
  const parts = KEYS.filter(k => st && st[k] && (k !== 'in' || INNER.test(st.in))).map(k => k + '=' + (k === 'in' ? st.in : encodeURIComponent(st[k]).replace(/%3A/g, ':')));
  return parts.length ? '#' + parts.join('&') : '';
}
// Make a state fit a plan: a step the board does not have falls back to the first step; a model not in the step falls back to that step's first model.
// A requirement number the board does not know is dropped. A step inside the board stays only with the model it was taken in.
function fit(st, plan, reqs) {
  const steps = Array.isArray(plan) ? plan : [];
  if (!steps.length) return {s: '', m: '', on: '', in: ''};
  let step = steps.find(x => x.id === st.s);
  if (!step && st.m) step = steps.find(x => x.models.some(m => m.key === st.m)); // an address with a model but no step
  if (!step) step = steps[0];
  const asked = step.models.find(m => m.key === st.m), model = asked || step.models[0];
  const on = st.on && reqs && reqs[st.on] ? st.on : '';
  return {s: step.id, m: model ? model.key : '', on, in: asked && INNER.test(st.in || '') ? st.in : ''};
}
const same = (a, b) => KEYS.every(k => (a && a[k] || '') === (b && b[k] || ''));
const API = {parse, format, fit, same, inner, hash};
root.ArchiRoute = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
