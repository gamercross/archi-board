/*! archi-board engine v2 — chunks: a board that arrives in parts. MIT License
 * board-data.js holds a summary only: one frame per chunk with its counts, and the lines between chunks bundled into a number.
 * The boxes of a chunk live in their own file and are fetched when that chunk is opened — so the first load stays small however large the board grows,
 * and a change inside one chunk rewrites one file.
 *
 *   <script src="board-data.js"></script>            window.BOARD = {…, chunks: {v: 1, dir: 'chunk', of: {<frame id>: '<file>.js'}}}
 *   <script src="…/engine/v2/chunks.js"></script>    this file: after board-data.js, before the engine. A page without BOARD.chunks is left alone
 *   <script src="…/engine/v1/board.js"></script>     the v1 engine draws what has arrived
 * (engine/v2/glance.js writes these two tags itself when the address says ?view=board — the board view of a page that opens as cards.)
 *
 * A chunk file:  (window.BOARD_CHUNK = window.BOARD_CHUNK || {})['<frame id>'] = {frame: {…}, elements: […], links: [[from, to], …]}
 *   frame     fields laid over the summary frame (its opened shape)
 *   elements  the boxes; they replace the summary's count boxes of that frame (a count box says which state it counts in `count`, and has no state of its own —
 *             so the engine's own tallies never count a count box as a block)
 *   links     lines written by this chunk's boxes. A line shows once both ends have arrived, so a chunk file never depends on another chunk
 *   diagrams  the drawings of this chunk's boxes ({<id>: spec}, drawn by engine/v1/diagram.js); a box points at them from rep.dia. Laid over BOARD.diagrams
 *
 * The address says what is open:  ?c=<frame id>,<frame id>  (or ?c=all)  ·  ?left=1 shows only what is left to do (boxes whose state is not `done`).
 * Opening a chunk loads the page again with that address: the engine reads its data once, when it starts. The back button returns to the view before.
 *
 * Nothing here moves the board by itself. A press on a block opens its description where the board stands, and the page that loads after
 * "left to do only" or after opening a chunk starts at the same place and the same zoom (the place travels in the address as ?at=x,y,zoom and is taken out again).
 * Both are switches of the v1 engine: BOARD.still (a press does not move the board) and BOARD.at (the place to start at).
 */
(function (root) {
'use strict';
var TEXT = {
  ko: {group: '덩어리', left: '남은 것만 보기', none: '남은 것 없음', all: '모두 펴기', allHelp: '덩어리 파일을 모두 받는다', fold: '덩어리만 보기', foldHelp: '셈만 있는 처음 모습으로', glance: '한눈에 보기', glanceHelp: '카드로 전부를 본다', miss: function (n) { return '받지 못한 덩어리: ' + n; }},
  en: {group: 'Chunks', left: 'Left to do only', none: 'Nothing left to do', glance: 'At a glance', glanceHelp: 'Everything as cards', all: 'Open all', allHelp: 'Fetch every chunk file', fold: 'Chunks only', foldHelp: 'Back to the counts, as first opened', miss: function (n) { return 'Could not load: ' + n; }}
};
var arr = function (v) { return Array.isArray(v) ? v : []; };
var el = function (e) { return Array.isArray(e) ? {f: e[0], id: e[1], s: e[5]} : (e || {}); };
var stateOf = function (e) { var x = el(e); return x.s || x.count; }; // a block's state, or the state a count box counts
function chunksOf(B) { var c = B && B.chunks; return c && c.of && typeof c.of === 'object' ? c : null; }
function ids(B) { var c = chunksOf(B); return c ? Object.keys(c.of) : []; }

// what the address asks for → {open: [frame ids, in the order they were opened], left}
function parse(search, B) {
  var all = ids(B), q = new URLSearchParams(search || ''), c = q.get('c') || '', open = [];
  (c === 'all' ? all : c.split(',')).forEach(function (id) { if (all.indexOf(id) >= 0 && open.indexOf(id) < 0) open.push(id); });
  return {open: open, left: q.get('left') === '1', at: place(q.get('at'))};
}
// where the board stands: the engine writes it on its board layer as translate(Xpx, Ypx) scale(K); the address carries it as x,y,k → {x, y, k}
function place(text) {
  var m = /^translate\((-?[\d.e+-]+)px,\s*(-?[\d.e+-]+)px\)\s*scale\((-?[\d.e+-]+)\)$/.exec(String(text || '').trim()), v = m ? m.slice(1) : String(text || '').split(',');
  var c = {x: Number(v[0]), y: Number(v[1]), k: Number(v[2])};
  return v.length === 3 && v.every(function (t) { return t !== ''; }) && isFinite(c.x) && isFinite(c.y) && c.k > 0 && isFinite(c.k) ? c : null;
}
// the address for a state — other parameters (lang …) are kept
function query(search, state, B) {
  var q = new URLSearchParams(search || ''), all = ids(B);
  q.delete('c'); q.delete('left'); q.delete('at');
  if (state.open.length) q.set('c', state.open.length === all.length ? 'all' : state.open.join(','));
  if (state.left) q.set('left', '1');
  if (state.at) q.set('at', [state.at.x, state.at.y, state.at.k].join(','));
  var s = q.toString().replace(/%2C/g, ',');
  return s ? '?' + s : '';
}
function fileOf(B, id) { var c = chunksOf(B); return (c.dir ? String(c.dir).replace(/\/+$/, '') + '/' : '') + String(c.of[id]).split('/').map(encodeURIComponent).join('/'); }

// lay the arrived chunk files over the summary. Changes B in place; returns the chunks that were asked for but did not arrive
function merge(B, parts, state) {
  var c = chunksOf(B), missing = [];
  if (!c) return missing;
  parts = parts || {};
  var done = c.done || 'done', rel = c.rel || 'flow';
  B.elements = arr(B.elements); B.relations = arr(B.relations);
  state.open.forEach(function (id) {
    var p = parts[id], f = arr(B.frames).filter(function (x) { return x && x.id === id; })[0];
    if (!p || !f) { missing.push(id); return; }
    Object.assign(f, p.frame);
    B.elements = B.elements.filter(function (e) { return el(e).f !== id; }).concat(arr(p.elements));
    if (p.diagrams && typeof p.diagrams === 'object') B.diagrams = Object.assign(B.diagrams || {}, p.diagrams);
  });
  if (state.left) {
    B.elements = B.elements.filter(function (e) { return stateOf(e) !== done; });
    // a chunk with nothing left says so instead of standing empty
    var left = {}; B.elements.forEach(function (e) { left[el(e).f] = true; });
    arr(B.frames).forEach(function (f) { if (f && c.of[f.id] && !left[f.id]) { f.rows = {}; f.sub = state.none || TEXT.ko.none; } });
  }
  var have = {}, seen = {};
  B.elements.forEach(function (e) { have[el(e).id] = true; });
  B.relations.forEach(function (r) { seen[(Array.isArray(r) ? r[0] : r.from) + '>' + (Array.isArray(r) ? r[1] : r.to)] = true; });
  state.open.forEach(function (id) {
    arr((parts[id] || {}).links).forEach(function (l) {
      var k = l[0] + '>' + l[1];
      if (have[l[0]] && have[l[1]] && !seen[k]) { seen[k] = true; B.relations.push([l[0], l[1], l[2] || rel]); }
    });
  });
  if (state.left) B.relations = B.relations.filter(function (r) { return have[Array.isArray(r) ? r[0] : r.from] && have[Array.isArray(r) ? r[1] : r.to]; });
  var last = state.open.filter(function (id) { return missing.indexOf(id) < 0; }).pop();
  if (last) B.start = last; // open on the chunk just opened
  return missing;
}

// A narrow screen (a phone) gets the chunks in one column and fewer boxes per band, so a frame that fills the width is still readable.
// The board says how: chunks.narrow = {per: boxes per band, w: frame width}. The engine lays a board out once, when it starts, so this runs before it.
function narrow(B) {
  var c = chunksOf(B), n = c && c.narrow, all = ids(B);
  if (!n || !(n.per > 0)) return;
  B.arrange = [all.map(function (id) { return [id]; })];
  arr(B.frames).forEach(function (f) {
    if (!f || all.indexOf(f.id) < 0) return;
    var mine = arr(B.elements).filter(function (e) { return e && !Array.isArray(e) && e.f === f.id; }), by = {}, rows = {}, next = 0;
    mine.forEach(function (e) { var r = +e.row || 0; (by[r] = by[r] || []).push(e); });
    Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) {
      for (var i = 0; i < by[r].length; i += n.per) {
        by[r].slice(i, i + n.per).forEach(function (e) { e.row = next; });
        if (f.rows && f.rows[r] != null) rows[next] = f.rows[r];
        next++;
      }
    });
    f.rows = rows; f.cols = n.per; if (n.w) f.w = n.w;
  });
}

var api = {parse: parse, query: query, fileOf: fileOf, merge: merge, narrow: narrow, ids: ids, place: place};
if (typeof module === 'object' && module.exports) module.exports = api;
root.ArchiChunks = api;

/* ───────── browser: fetch what the address asks for before the engine starts, then add the buttons ───────── */
var doc = root.document, B = root.BOARD, C = chunksOf(B);
if (!doc || !C) return;
var state = parse(root.location.search, B), missing = [], me = doc.currentScript, kept = state.at;
var base0 = B.lang === 'en' ? 'en' : 'ko', lang0 = new URLSearchParams(root.location.search).get('lang') || base0;
state.none = (lang0 === base0 && C.say && C.say.none) || TEXT[lang0 === 'en' ? 'en' : 'ko'].none;
if (B.still == null) B.still = true; // a press opens a description where the board stands
if (B.topdown == null) B.topdown = false; // the frames keep the fixed sizes they were drawn for (not the top-down sheet of a "view" board)
if (kept) B.at = kept;               // the page that loads after a button starts where the board stood
if (new URLSearchParams(root.location.search).has('at')) { // the place has been read — the address is clean again
  try { root.history.replaceState(root.history.state, '', root.location.pathname + query(root.location.search, {open: state.open, left: state.left}, B) + root.location.hash); } catch (e) { /* the place stays in the address */ }
}
// A chunk file is fetched only from this site; for a page opened as a file, only from below the page's own folder. Any other counts as one that did not arrive. Gives the resolved address, or '' — what was checked is what is fetched.
function near(u) {
  try { var x = new URL(u, doc.baseURI), p = root.location;
    var ok = /^https?:$/.test(x.protocol) ? x.origin === p.origin : x.protocol === 'file:' && p.protocol === 'file:' && x.host === p.host && !/%2f|%5c/i.test(x.pathname) && x.pathname.indexOf(p.pathname.replace(/[^\/]*$/, '')) === 0;
    return ok ? x.href : '';
  } catch (e) { return ''; }
}
function start() { delete root.__archiChunks; missing = merge(B, root.BOARD_CHUNK, state); if (root.innerWidth < 900) narrow(B); }
if (state.open.length && doc.readyState === 'loading' && me && !me.async && !me.defer) {
  // written right behind this script, so the chunk files run before the engine's own script tag
  root.__archiChunks = start;
  doc.write(state.open.map(function (id) { return fileOf(B, id); }).map(near).filter(Boolean).map(function (f) { return '<script src="' + f.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"><\/script>'; }).join('') + '<script>window.__archiChunks()<\/script>');
} else start();

var here = function () { var w = doc.getElementById('world'); return w ? place(w.style.transform) : null; };
var go = function (next) { next.at = here(); root.location.assign(root.location.pathname + query(root.location.search, next, B)); };
// The buttons use the engine's own classes and the places it keeps for a page's additions (ArchiBoard.slot): the toggle sits next to the board's name, the rest in More.
var CSS = '.el.vw.st-done,.el.abk-done{background:var(--okbg)}.el.vw.st-part,.el.abk-part{background:var(--warnbg)}.el.vw.st-todo,.el.abk-todo{background:var(--badbg)}.el.abk-todo{border-style:dashed}' +
  '.abk-left{gap:6px}.abk-left[aria-pressed="true"]{background:var(--tb-fill);color:var(--acc-ink);font-weight:600}.abk-left[aria-pressed="false"] svg{display:none}' +
  '.abk-left svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
  '.abk-miss{position:absolute;z-index:3;top:calc(var(--hud-t) + 52px);left:var(--hud-l);max-width:calc(100% - 32px);margin:0;padding:8px 12px;border-radius:10px;background:var(--badbg);color:var(--bad);font-size:14px}' +
  // a narrow screen: the toggle takes its own row under the top bar — the engine moves its frame picker up beside the board's name when a side panel opens
  '@media (max-width:720px){.abk-left{position:absolute;z-index:3;top:calc(var(--hud-t) + 52px);left:var(--hud-l)}.abk-miss{top:calc(var(--hud-t) + 104px)}}' +
  '.abk-left.abk-out{position:absolute;z-index:3;top:var(--hud-t);left:var(--hud-l)}';

function ui() {
  var A = root.ArchiBoard, app = doc.getElementById('app');
  if (!A || !app || doc.querySelector('.abk-left')) return;
  var lang = A.lang === 'en' ? 'en' : 'ko', base = B.lang === 'en' ? 'en' : 'ko', T = Object.assign({}, TEXT[lang], lang === base ? C.say : null), all = ids(B);
  var name = function (id) { var f = arr(B.frames).filter(function (x) { return x.id === id; })[0]; return f ? f.title : id; };
  var st = doc.createElement('style'); st.textContent = CSS; (doc.body || doc.head).appendChild(st); // after the engine's own sheet, wherever the page put it
  var brand = A.slot && A.slot('brand'), menu = A.slot && A.slot('menu-top');
  var left = doc.createElement('button'); left.type = 'button'; left.className = 'tb-b abk-left';
  left.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; left.appendChild(doc.createTextNode(T.left));
  left.setAttribute('aria-pressed', String(state.left));
  left.addEventListener('click', function () { go({open: state.open, left: !state.left}); });
  if (brand) brand.after(left); else app.appendChild(left);
  // inside another frame of buttons (ArchiBoard.chrome(false) hides the engine's corners, the top bar with them) the toggle stands by itself in the top left corner
  var home = left.parentNode, seat = function () { var off = app.dataset.chrome === 'off'; left.classList.toggle('abk-out', off); if (off && left.parentNode !== app) app.appendChild(left); else if (!off && left.parentNode === app && home !== app) { if (brand) brand.after(left); else home.appendChild(left); } };
  if (root.MutationObserver) new root.MutationObserver(seat).observe(app, {attributes: true, attributeFilter: ['data-chrome']});
  seat();
  if (menu) {
    var item = function (text, small, on) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'mm-i'; b.textContent = text; var m = doc.createElement('small'); m.textContent = small; b.appendChild(m); b.addEventListener('click', on); menu.appendChild(b); };
    var h = doc.createElement('p'); h.className = 'mm-h'; h.textContent = T.group; menu.appendChild(h);
    if (state.open.length < all.length) item(T.all, T.allHelp, function () { go({open: all, left: state.left}); });
    if (state.open.length) item(T.fold, T.foldHelp, function () { go({open: [], left: state.left}); });
    // the page opened as cards (engine/v2/glance.js) and this is its board view: the way back
    if (root.ArchiGlance) item(T.glance, T.glanceHelp, function () { var q = new URLSearchParams(root.location.search); ['view', 'c', 'left', 'at'].forEach(function (k) { q.delete(k); }); var t = q.toString(); root.location.assign(root.location.pathname + (t ? '?' + t : '')); });
  }
  if (missing.length) { var p = doc.createElement('p'); p.className = 'abk-miss'; p.setAttribute('role', 'status'); p.textContent = T.miss(missing.map(name).join(' · ')); app.appendChild(p); }

  // a count box of a chunk that has not arrived opens that chunk (a drag that ends on it does not)
  var down = null;
  doc.addEventListener('pointerdown', function (ev) { down = [ev.clientX, ev.clientY]; }, true);
  doc.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.el[data-fid]') : null, id = b && b.dataset.fid;
    if (!id || all.indexOf(id) < 0 || state.open.indexOf(id) >= 0) return;
    if (down && ev.clientX + ev.clientY && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 6) return;
    ev.stopPropagation(); ev.preventDefault();
    go({open: state.open.concat(id), left: state.left});
  }, true);
  // a count box takes the colour of the state it counts, and says which chunk it opens
  doc.querySelectorAll('.el[data-fid]').forEach(function (b) {
    var id = b.dataset.fid, n = b.querySelector('.vn'), v = b.querySelector('.vs');
    if (!n || all.indexOf(id) < 0 || state.open.indexOf(id) >= 0) return;
    var e = arr(B.elements).filter(function (x) { return x && x.f === id && x.n === n.textContent; })[0];
    if (e && /^[a-z]+$/.test(e.count || '')) b.classList.add('abk-' + e.count);
    b.setAttribute('aria-label', [name(id), n.textContent, v ? v.textContent : ''].filter(Boolean).join(' · '));
  });
  // with nothing open, show every chunk at once (the engine would open on the first frame)
  var fit = doc.getElementById('bFit'); if (!state.open.length && fit && !root.location.hash && !kept) fit.click();
}
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ui); else ui();
})(typeof window !== 'undefined' ? window : globalThis);
