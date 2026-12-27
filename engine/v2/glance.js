/*! archi-board engine v2 — glance: a board of chunks seen at a glance. MIT License
 * A few large cards show everything (one card per chunk: its counts and what is left to do); a press opens what is inside, beside the cards.
 * The cards do not move by themselves: only a drag, a pinch, the wheel, the keys or "Fit all" move them.
 *
 *   <script src="board-data.js"></script>            window.BOARD = {…, chunks: {v: 1, dir, of: {<frame id>: '<file>.js'}, cards, lines}} — the summary (see chunks.js)
 *   <script src="…/engine/v2/glance.js"></script>    this file, and nothing else: it brings glance.css, and the rest when it is needed
 *
 * What it fetches, and when — the page is never loaded again:
 *   at once            the summary and glance.css
 *   a card is opened   that chunk's file and the files of the chunks it has lines with (a block's lines name blocks over there), and the drawer engine/v1/diagram.js
 * A chunk file is the one chunks.js reads: BOARD_CHUNK[<frame id>] = {frame, elements, links, diagrams}.
 *   element.rep.dia    [{dia: <id in diagrams>, n: name, cap: what it says, why, at: [evidence], jump: {<node id>: <element id>}}] — up to three drawings of a block, shown first
 *   element.rep.later  [<diagram type>, <why not yet>] — a block without a drawing says which type would fit
 *   links              [[from, to]] · a line inside the chunk that only one block file wrote carries who: [from, to, "", 1 (the giver) | 2 (the taker)]
 * A chunk's own drawing ("blocks and what they exchange", a component diagram) is made here from the lines, when the card is opened.
 *
 * In the summary:  chunks.cards = {<frame id>: {n: [done, part, todo], peek: [[state, name] …up to three left to do]}} · chunks.lines = [[giver chunk, taker chunk, number of lines]]
 *                  chunks.date = the day the blocks were last checked (shown beside the counts)
 *                  (without them the counts are read from the count boxes and the lines from BOARD.flows)
 * BOARD.states = {done, part, todo} names the three states. The address says what is open: #<chunk> or #<chunk>/<block>; every step is one step of the back button.
 *
 * ?view=board opens the same page as the board (v1 engine + chunks.js): frames and boxes. A page whose board has no chunks opens as the board as well.
 * ?engine=2 opens that board view inside the v2 shell (engine/v2/index.html), the way switch.js does for a v1 page.
 * Drawings fit their cell whole; "Larger" covers the page with one drawing that can be zoomed until its smallest letters are 14px or more.
 * On a phone, or a screen too low for a drawing and its caption, a block opens with its drawing already large.
 */
(function (root) {
'use strict';
var doc = root.document;
if (!doc) return;
var BD = root.BOARD || {}, K = BD.chunks && BD.chunks.of && typeof BD.chunks.of === 'object' ? BD.chunks : null;
var me = doc.currentScript, V2 = me && me.src ? me.src.replace(/[^\/]*$/, '') : '', V1 = V2.replace(/v2\/$/, 'v1/');
var Q = new URLSearchParams(root.location.search), attr = function (s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); };
var VIEW = !K || Q.get('view') === 'board' ? 'board' : 'glance', early = doc.readyState === 'loading' && me && !me.async && !me.defer;
function script(src) { return new Promise(function (ok, no) { var s = doc.createElement('script'); s.src = src; s.onload = function () { ok(); }; s.onerror = function () { no(new Error(src)); }; doc.head.appendChild(s); }); }
// A chunk file is fetched only from this site; for a page opened as a file, only from below the page's own folder. Any other counts as one that did not arrive. Gives the resolved address, or '' — what was checked is what is fetched.
function near(u) {
  try { var x = new URL(u, doc.baseURI), p = root.location;
    var ok = /^https?:$/.test(x.protocol) ? x.origin === p.origin : x.protocol === 'file:' && p.protocol === 'file:' && x.host === p.host && !/%2f|%5c/i.test(x.pathname) && x.pathname.indexOf(p.pathname.replace(/[^\/]*$/, '')) === 0;
    return ok ? x.href : '';
  } catch (e) { return ''; }
}
function sheet(href) { var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = href; doc.head.appendChild(l); }
root.ArchiGlance = {version: '1.0.0', view: VIEW};
if (K && Q.get('engine') === '2' && V2) { // the v2 shell (engine/v2/index.html) shows the board view of this page, as switch.js does for a v1 page
  var page = new URL(root.location.href), shell = new URL('index.html', V2);
  page.searchParams.delete('engine'); page.searchParams.set('view', 'board'); page.hash = '';
  shell.searchParams.set('board', page.href);
  if (Q.get('lang')) shell.searchParams.set('lang', Q.get('lang'));
  shell.hash = root.location.hash;
  root.ARCHI_V2 = true;
  root.location.replace(shell.href);
  return;
}
if (VIEW === 'board') { // the board view: the v1 engine, with chunks.js in front of it
  if (early) doc.write('<link rel="stylesheet" href="' + attr(V1) + 'board.css"><script src="' + attr(V2) + 'chunks.js"><\/script><script src="' + attr(V1) + 'board.js"><\/script>');
  else { sheet(V1 + 'board.css'); script(V2 + 'chunks.js').then(function () { return script(V1 + 'board.js'); }); }
  return;
}
if (early) doc.write('<link rel="stylesheet" href="' + attr(V2) + 'glance.css">'); else sheet(V2 + 'glance.css');

function start() {
  var EN = (Q.get('lang') || BD.lang) === 'en', LANG = EN ? 'en' : 'ko', say = function (ko, en) { return EN ? en : ko; };
  var W = 1440, H = 728, TOP = 72, TAB = 42;
  var COL = ['#6ea8e8', '#b59be8', '#5cc3c3', '#e88a80', '#e59ac6', '#b9c27a'];
  var SK = ['done', 'part', 'todo'], named = BD.states && typeof BD.states === 'object' && LANG === (BD.lang === 'en' ? 'en' : 'ko') ? BD.states : {};
  var ST = [named.done || say('있음', 'Done'), named.part || say('채울 것', 'To fill'), named.todo || say('없음', 'Missing')];
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  var title = BD.title || say('블록 지도', 'Block map');
  var ICP = '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v12M3 9h12"/></svg>', ICM = '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12"/></svg>';
  var boardQ = new URLSearchParams(root.location.search); boardQ.set('view', 'board');
  doc.body.insertAdjacentHTML('afterbegin',
    '<header id="top"><div class="ttl"><h1>' + esc(title) + '</h1><p id="sum"></p></div>' +
    '<div id="bar" role="toolbar" aria-label="' + say('판 단추', 'Board buttons') + '">' +
    '<button type="button" class="pan" id="b-fit">' + say('전체 보기', 'Fit all') + '</button>' +
    '<button type="button" class="pan" id="b-in" aria-label="' + say('크게', 'Zoom in') + '">' + ICP + '</button>' +
    '<button type="button" class="pan" id="b-out" aria-label="' + say('작게', 'Zoom out') + '">' + ICM + '</button>' +
    '<button type="button" id="b-help" aria-expanded="false" aria-controls="help">' + say('쓰는 법', 'How to use') + '</button></div></header>' +
    '<div id="help" hidden><ul>' +
    '<li>' + say('카드 한 장이 덩어리 하나예요. 누르면 옆에 속(블록 목록)이 열리고, 판은 그 자리에 그대로 있어요.', 'One card is one chunk. A press opens what is inside (its blocks) beside it; the cards stay where they are.') + '</li>' +
    '<li>' + say('카드 안의 줄은 아직 채울 것 · 없는 블록이에요(셋까지). 선 위의 숫자는 두 덩어리를 잇는 블록 선의 수예요.', 'The lines in a card are blocks still to fill or missing (up to three). A number on a line is how many block lines join the two chunks.') + '</li>' +
    '<li class="roomy">' + say('열린 칸에 그 덩어리 · 블록의 그림이 통째로 나와요. 그림을 누르면 화면 가득 「크게 보기」가 열리고, 거기서 키우고 끌어서 봐요(「한눈에」는 처음 크기).', 'The opened cell shows the drawing of that chunk or block, whole. Press the drawing for "Larger": zoom and drag there ("Whole" is the first size).') + '</li>' +
    '<li class="tight">' + say('열린 칸의 그림은 글자가 읽히는 크기로 나와요. 칸보다 넓으면 그 그림만 옆으로 밀어요. 블록을 누르면 화면 가득 「크게 보기」부터 열려요. 「한눈에」는 그림 통째로, 거기서 <kbd>+</kbd> 를 누르면 다시 읽히는 크기예요.', 'The drawing in the opened cell comes at a size you can read. When it is wider than the cell, swipe that drawing sideways. A block opens with "Larger" first. "Whole" shows all of it; <kbd>+</kbd> from there returns to the readable size.') + '</li>' +
    '<li>' + say('그림에서 밑줄 친 상자나 「받는 것 · 주는 것」을 누르면 고른 것만 바뀌어요.', 'An underlined box in a drawing, or a row under "Takes · Gives", changes only what is picked.') + '</li>' +
    '<li>' + say('<kbd>Esc</kbd> 나 「뒤로」는 한 걸음씩 돌아와요.', '<kbd>Esc</kbd> or "Back" returns one step at a time.') + '</li>' +
    '<li class="pan">' + say('판은 끌어서 옮기고, 두 손가락 벌리기나 <kbd>+</kbd> <kbd>-</kbd> 로 키워요. 화살표 자판으로도 옮겨요. <kbd>0</kbd> 은 전체 보기.', 'Drag to move; pinch or <kbd>+</kbd> <kbd>-</kbd> to zoom. The arrow keys move as well. <kbd>0</kbd> fits all.') + '</li>' +
    '<li><a href="' + esc(root.location.pathname + '?' + boardQ.toString()) + '">' + say('판으로 보기', 'Board view') + '</a>' + say(' — 덩어리를 창으로, 블록을 상자로 펴서 봐요.', ' — chunks as frames, blocks as boxes.') + '</li>' +
    '</ul></div>' +
    '<main id="stage" aria-label="' + esc(title + say('. 큰 카드가 덩어리이고, 누르면 속이 열린다.', '. A large card is a chunk; a press opens what is inside.')) + '">' +
    '<div id="world"><svg id="wires" aria-hidden="true" width="1440" height="728" viewBox="0 0 1440 728"></svg><div id="cards"></div></div></main>' +
    '<div id="marks"></div><aside id="panel" hidden aria-label="' + say('고른 것의 속', 'Inside what is picked') + '"></aside>' +
    '<div id="big" hidden role="dialog" aria-modal="true" aria-labelledby="big-t"><div class="bh"><h2 id="big-t"></h2><div class="bz" role="group" aria-label="' + say('그림 크기', 'Drawing size') + '">' +
    '<button type="button" id="big-out" aria-label="' + say('작게', 'Zoom out') + '">' + ICM + '</button><button type="button" id="big-in" aria-label="' + say('크게', 'Zoom in') + '">' + ICP + '</button>' +
    '<button type="button" id="big-fit">' + say('한눈에', 'Whole') + '</button></div><button type="button" id="big-x">' + say('닫기', 'Close') + '</button></div>' +
    '<p class="dhint" id="big-hint" hidden>' + say('그림을 옆으로 밀면 나머지가 보여요.', 'Swipe the drawing sideways for the rest.') + '</p>' +
    '<div class="dv dia" id="big-v" tabindex="0" aria-label="' + say('그림. 끌어서 옮기고, 두 손가락 벌리기나 + - 로 키운다. 0은 한눈에', 'Drawing. Drag to move; pinch or + - to zoom. 0 shows it whole') + '"></div></div>');
  var body = doc.body, stage = $('#stage'), world = $('#world'), wires = $('#wires'), cardsEl = $('#cards'), panel = $('#panel'), marks = $('#marks'), help = $('#help');

  // ---- 자료: 카드(덩어리, 12장까지)는 요약에서. 블록 · 블록 선은 덩어리 파일이 올 때 채운다
  var frames = arr(BD.frames).filter(function (f) { return f && K.of[f.id]; });
  var countOf = function (id) {
    var c = K.cards && K.cards[id];
    if (c && Array.isArray(c.n)) return SK.map(function (s, i) { return Number(c.n[i]) || 0; });
    return SK.map(function (s) { var e = arr(BD.elements).filter(function (x) { return x && x.f === id && x.count === s; })[0], m = e && /(\d+)\s*$/.exec(e.n || ''); return m ? Number(m[1]) : 0; }); // 셈 상자의 「있음 2」
  };
  var groups = frames.map(function (f) { return { ids: [f.id], name: f.title || f.id, n: countOf(f.id), peek: arr(K.cards && K.cards[f.id] && K.cards[f.id].peek) }; });
  if (groups.length > 12) {
    var rest = groups.slice(11);
    groups = groups.slice(0, 11);
    groups.push({ ids: [].concat.apply([], rest.map(function (g) { return g.ids; })), name: say('그 밖', 'Others'), n: SK.map(function (s, i) { return rest.reduce(function (t, g) { return t + g.n[i]; }, 0); }),
      peek: [].concat.apply([], rest.map(function (g) { return g.peek; })).sort(function (x, y) { return SK.indexOf(x[0]) - SK.indexOf(y[0]); }), bundle: rest.map(function (g) { return g.name; }) });
  }
  var C = groups.map(function (g, i) { return { i: i, ids: g.ids, name: g.name, bundle: g.bundle, c: COL[i % COL.length], n: g.n, size: g.n[0] + g.n[1] + g.n[2], peek: g.peek, blocks: [] }; });
  var cardAt = {};
  C.forEach(function (c) { c.ids.forEach(function (id) { cardAt[id] = c.i; }); });
  var LN = [], Lk = {};
  (arr(K.lines).length ? K.lines : arr(BD.flows).map(function (f) { return [f[0], f[1], parseInt(f[2], 10) || 1]; })).forEach(function (l) {
    var a = cardAt[l[0]], b = cardAt[l[1]];
    if (a == null || b == null || a === b) return;
    var k = a + '>' + b;
    if (!Lk[k]) { Lk[k] = { a: a, b: b, n: 0, k: k }; LN.push(Lk[k]); }
    Lk[k].n += Number(l[2]) || 1;
  });
  // 그리는 선은 카드 쌍마다 하나: 양쪽으로 오가면 화살촉이 둘. 처음 화면에는 굵은 것부터 12개까지만.
  var P = [], Pk = {}, MAXW = 12;
  LN.forEach(function (l) {
    var a = Math.min(l.a, l.b), b = Math.max(l.a, l.b), k = a + '-' + b;
    if (!Pk[k]) { Pk[k] = { a: a, b: b, ab: 0, ba: 0, n: 0, k: k }; P.push(Pk[k]); }
    if (l.a === a) Pk[k].ab += l.n; else Pk[k].ba += l.n;
    Pk[k].n += l.n;
  });
  P.slice().sort(function (x, y) { return y.n - x.n; }).forEach(function (p, i) { p.more = i >= MAXW; });

  // 블록: 덩어리 파일의 상자 하나 = 블록 하나. 번호는 온 차례(이 쪽을 여는 동안만 쓴다 — 주소와 기록에는 이름 · id를 적는다)
  var B = [], bi = {}, cardOf = [], inn = [], out = [], E = [], links = {}, DG = Object.assign({}, BD.diagrams), CH = root.BOARD_CHUNK = root.BOARD_CHUNK || {}, wait = {}, took = {}, lost = {}, chunkOf = {}, AD = null, adWait = null;
  function take(id) {
    var p = CH[id], c = C[cardAt[id]];
    if (!p || took[id]) return;
    took[id] = true;
    if (p.diagrams && typeof p.diagrams === 'object') Object.assign(DG, p.diagrams);
    arr(p.elements).forEach(function (e) {
      if (Array.isArray(e)) e = { f: e[0], id: e[1], n: e[3], sub: e[4], s: e[5] };
      if (!e || !e.id || bi[e.id] != null) return;
      var r = e.rep || {}, s = SK.indexOf(e.s);
      bi[e.id] = B.length; chunkOf[e.id] = id; cardOf.push(c.i); c.blocks.push(B.length);
      B.push({ id: e.id, name: c.name + '/' + (e.n || e.id), short: e.n || e.id, one: e.sub || r.p || e.d || '', state: s < 0 ? 2 : s, rows: arr(r.rows).filter(Array.isArray), dia: arr(r.dia), later: Array.isArray(r.later) ? r.later : null });
    });
    arr(p.links).forEach(function (l) { var k = l[0] + '>' + l[1], x = links[k] || (links[k] = { a: l[0], b: l[1], by: {} }); x.by[id] = Number(l[3]) || 0; });
  }
  // 선이 적힌 곳: 1 = 주는 블록의 파일, 2 = 받는 블록의 파일, 3 = 둘 다. 덩어리 사이 선은 두 덩어리 파일에 다 있는지로 안다
  function where(x) {
    var ca = chunkOf[x.a], cb = chunkOf[x.b];
    if (ca === cb) return x.by[ca] || 3;
    return (x.by[ca] != null ? 1 : 0) | (x.by[cb] != null ? 2 : 0);
  }
  function relink() {
    inn = B.map(function () { return []; }); out = B.map(function () { return []; }); E = [];
    Object.keys(links).forEach(function (k) {
      var x = links[k], a = bi[x.a], b = bi[x.b];
      if (a == null || b == null) return;
      var w = where(x);
      E.push([a, b, w]); out[a].push({ o: b, w: w }); inn[b].push({ o: a, w: w });
    });
  }
  var dir = K.dir ? String(K.dir).replace(/\/+$/, '') + '/' : '';
  function chunk(f) { var u = near(f); return u ? script(u) : Promise.reject(new Error(f)); }
  function fetchChunk(id) {
    if (!wait[id]) wait[id] = (CH[id] ? Promise.resolve() : chunk(dir + String(K.of[id]).split('/').map(encodeURIComponent).join('/'))).then(function () { take(id); if (!took[id]) lost[id] = true; }, function () { lost[id] = true; });
    return wait[id];
  }
  function drawer() { if (!adWait) adWait = (root.ArchiDiagram ? Promise.resolve() : script(V1 + 'diagram.js')).then(function () { AD = root.ArchiDiagram || null; }, function () { AD = null; }); return adWait; }
  // 카드를 열 때 받을 것: 그 덩어리와, 선으로 이어진 덩어리(블록의 받는 것 · 주는 것이 그쪽 블록을 가리킨다), 그리개
  function ready(g) {
    if (g == null) return Promise.resolve();
    var ids = C[g].ids.slice();
    P.forEach(function (l) { if (l.a === g || l.b === g) C[l.a === g ? l.b : l.a].ids.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); });
    return Promise.all(ids.map(fetchChunk).concat(drawer())).then(relink);
  }

  var mark = function (i) {
    if (i !== 0 && i !== 1 && i !== 2) i = Math.max(0, SK.indexOf(i)); // 번호 셋이나 상태 이름 셋만 — 다른 값은 태그에 들어가지 않는다
    return '<svg class="mk mk' + i + '" viewBox="0 0 14 14" aria-hidden="true">' + (i === 0 ? '<circle cx="7" cy="7" r="6"/>' : i === 1 ? '<circle cx="7" cy="7" r="5" class="ring"/><path d="M7 2a5 5 0 0 0 0 10z"/>' : '<circle cx="7" cy="7" r="5" class="ring"/>') + '</svg>';
  };
  var counts = function (n) { return ST.map(function (s, i) { return '<span>' + mark(i) + esc(s) + ' <b>' + n[i] + '</b></span>'; }).join(''); };
  var ic = { back: '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="M8 3 2 9l6 6M2 9h14"/></svg>', x: '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14"/></svg>', big: '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3h4v4M15 3l-5 5M7 15H3v-4M3 15l5-5"/></svg>' };
  var arrow = function (d) { return '<svg class="ic" viewBox="0 0 18 18" aria-hidden="true"><path d="' + { l: 'M8 3 2 9l6 6M2 9h14', r: 'm10 3 6 6-6 6M16 9H2', u: 'm3 8 6-6 6 6M9 2v14', d: 'm3 10 6 6 6-6M9 16V2' }[d] + '"/></svg>'; };
  var num = function (n) { return say(n + '개', String(n)); };

  // ---- 머리 한 줄
  var all = SK.map(function (s, i) { return C.reduce(function (t, c) { return t + c.n[i]; }, 0); });
  $('#sum').innerHTML = '<span>' + say('덩어리', 'Chunks') + ' <b>' + frames.length + '</b> · ' + say('블록', 'Blocks') + ' <b>' + (all[0] + all[1] + all[2]) + '</b></span>' + counts(all) + (K.date ? '<span>' + esc(K.date) + '</span>' : '') +
    (P.length > MAXW ? '<span class="cap">' + say('굵은 선 ' + MAXW + '개만 보임 (모두 ' + P.length + '개)', 'The ' + MAXW + ' thickest lines of ' + P.length) + '</span>' : '') + '<span class="cap">' + say('카드를 누르면 속이 열려요', 'Press a card to open it') + '</span>';

  // ---- 카드
  var names = function (list) { return list.slice(0, 2).map(function (i) { return C[i].name; }).join(' · ') + (list.length > 2 ? say(' 외 ' + (list.length - 2), ' +' + (list.length - 2)) : ''); };
  cardsEl.innerHTML = C.map(function (c) {
    var todo = c.n[1] + c.n[2], peek = c.peek.slice(0, 3);
    var gives = LN.filter(function (l) { return l.a === c.i; }).map(function (l) { return l.b; }), takes = LN.filter(function (l) { return l.b === c.i; }).map(function (l) { return l.a; });
    var lk = [gives.length ? say('주는 곳 ', 'Gives to ') + names(gives) : '', takes.length ? say('받는 곳 ', 'Takes from ') + names(takes) : ''].filter(Boolean).join(' / ');
    var total = c.size || 1;
    return '<button type="button" class="card" data-i="' + c.i + '" style="--c:' + c.c + '" aria-expanded="false" aria-controls="panel" aria-label="' + esc(c.name + say(', 블록 ' + c.size + '개, ', ', ' + c.size + ' blocks, ') + ST.map(function (s, i) { return s + ' ' + c.n[i]; }).join(', ')) + '">' +
      '<span class="tab"><span class="nm">' + esc(c.name) + '</span><span class="ct">' + num(c.size) + '</span></span>' +
      '<span class="body"><span class="stats">' + counts(c.n) + '</span>' +
      '<span class="meter">' + c.n.map(function (n, i) { return n ? '<i class="s' + i + '" style="flex:' + (n / total) + '"></i>' : ''; }).join('') + '</span>' +
      (peek.length ? '<span class="chips">' + peek.map(function (b) { return '<span class="chip">' + mark(b[0]) + '<span>' + esc(b[1]) + '</span></span>'; }).join('') + (todo > peek.length ? '<span class="more">' + say('외 ' + (todo - peek.length) + '개', '+' + (todo - peek.length)) + '</span>' : '') + '</span>' : '') +
      (lk ? '<span class="lk">' + esc(lk) + '</span>' : '') + '</span></button>';
  }).join('');
  var els = [].slice.call(cardsEl.children);

  // ---- 판 (자리 · 배율). 사람이 끌거나 키우거나 「전체 보기」를 누를 때만 바뀐다.
  var view = { x: 0, y: 0, k: 1 }, mode = '', pos = [];
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  function apply() { world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')'; drawMarks(); }
  function fit() { var w = stage.clientWidth, h = stage.clientHeight, k = Math.min(w / W, h / H); view = { x: r2((w - W * k) / 2), y: r2((h - H * k) / 2), k: r2(k) }; apply(); }
  function zoomAt(px, py, f) { var k = Math.max(0.5, Math.min(3, view.k * f)); view = { x: r2(px - (px - view.x) * k / view.k), y: r2(py - (py - view.y) * k / view.k), k: r2(k) }; apply(); }
  function pan(dx, dy) { view = { x: r2(view.x + dx), y: r2(view.y + dy), k: view.k }; apply(); }
  var wantMode = function () { return Math.min(innerWidth / W, (innerHeight - TOP) / H) >= 0.875 ? 'board' : 'flow'; };

  function layout() {
    var n = C.length;
    wires.innerHTML = '';
    cardsEl.removeAttribute('data-small');
    cardsEl.dataset.chips = '3';
    if (mode === 'flow') { els.forEach(function (el, i) { el.style.cssText = '--c:' + C[i].c; }); world.style.transform = ''; return; }
    var cols = n <= 3 ? n : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), MX = 56, GX = 72, LANE = rows > 2 ? 60 : 72;
    var cw = (W - 2 * MX - (cols - 1) * GX) / cols, ch = Math.min(300, (H - 56 - rows * TAB - (rows - 1) * LANE) / rows);
    var y0 = (H - rows * (TAB + ch) - (rows - 1) * LANE) / 2;
    if (rows > 2) { cardsEl.dataset.small = ''; cardsEl.dataset.chips = '0'; }
    pos = C.map(function (c, i) { var r = Math.floor(i / cols), q = i % cols; return { r: r, q: q, x: MX + q * (cw + GX), y: y0 + TAB + r * (TAB + ch + LANE), w: cw, h: ch }; });
    els.forEach(function (el, i) { var p = pos[i]; el.style.cssText = '--c:' + C[i].c + ';left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px'; });
    route(rows, cols, GX, LANE);
  }

  // ---- 선: 카드 사이 틈(길)으로만 다닌다. 카드 위를 지나지 않는다.
  function route(rows, cols, GX, LANE) {
    var use = {}, labels = [], top = '';
    var slot = function (k) { use[k] = (use[k] || 0) + 1; return use[k] - 1; };
    var portV = function (i, side) { var p = pos[i], s = slot('v' + p.q + ':' + (side === 'b' ? p.r : p.r - 1)); return { x: p.x + p.w * (0.72 + 0.05 * (s % 5)), y: side === 't' ? p.y : p.y + p.h }; };
    var portH = function (i, side) { var p = pos[i], s = slot('h' + p.r + ':' + (side === 'r' ? p.q : p.q - 1)); return { x: side === 'l' ? p.x : p.x + p.w, y: p.y + p.h * (0.3 + 0.1 * (s % 5)) }; };
    var rowBottom = function (r) { return pos[r * cols].y + pos[r * cols].h; };
    var laneY = function (g) { var s = slot('ly' + g) % 6, step = (LANE - 30) / 5; return g === 0 ? pos[0].y - TAB - 14 - step * s : rowBottom(g - 1) + 14 + step * s; };
    var laneX = function (g) { var s = slot('lx' + g); return (g === 0 ? pos[0].x - GX : pos[g - 1].x + pos[g - 1].w) + 16 + 10 * (s % 5); };
    P.slice().sort(function (x, y) { return y.n - x.n; }).forEach(function (l) {
      var a = pos[l.a], b = pos[l.b], pts;
      if (a.q === b.q && Math.abs(a.r - b.r) === 1) {
        var p0 = portV(l.a, a.r < b.r ? 'b' : 't');
        pts = [p0, { x: p0.x, y: a.r < b.r ? b.y : b.y + b.h }];
      } else if (a.r === b.r && Math.abs(a.q - b.q) === 1) {
        var h0 = portH(l.a, a.q < b.q ? 'r' : 'l');
        pts = [h0, { x: a.q < b.q ? b.x : b.x + b.w, y: h0.y }];
      } else {
        var down = b.r > a.r || (b.r === a.r && a.r < rows - 1), gh = down ? a.r + 1 : a.r;
        var s0 = portV(l.a, down ? 'b' : 't'), y = laneY(gh);
        if (b.r === gh || b.r === gh - 1) {
          var e0 = portV(l.b, b.r === gh ? 't' : 'b');
          pts = [s0, { x: s0.x, y: y }, { x: e0.x, y: y }, e0];
        } else {
          var gv = b.q > a.q ? b.q : b.q < cols - 1 ? b.q + 1 : b.q, x = laneX(gv), e1 = portH(l.b, gv === b.q ? 'l' : 'r');
          pts = [s0, { x: s0.x, y: y }, { x: x, y: y }, { x: x, y: e1.y }, e1];
        }
      }
      // 화살촉: 받는 쪽 끝마다. 그만큼 선을 줄이고, 모서리는 둥글게
      var n = pts.length, heads = '', line = pts.map(function (p) { return { x: p.x, y: p.y }; });
      var head = function (tipI, fromI) {
        var q = pts[tipI], p = pts[fromI], len = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / len, uy = (q.y - p.y) / len, bx = q.x - ux * 11, by = q.y - uy * 11;
        line[tipI] = { x: bx, y: by };
        heads += '<polygon points="' + q.x + ',' + q.y + ' ' + (bx - uy * 6.5) + ',' + (by + ux * 6.5) + ' ' + (bx + uy * 6.5) + ',' + (by - ux * 6.5) + '"/>';
      };
      if (l.ab) head(n - 1, n - 2);
      if (l.ba) head(0, 1);
      var d = 'M' + line[0].x + ' ' + line[0].y;
      for (var i = 1; i < n; i++) {
        var cur = line[i];
        if (i < n - 1) {
          var pr = line[i - 1], nx = line[i + 1], l1 = Math.hypot(cur.x - pr.x, cur.y - pr.y) || 1, l2 = Math.hypot(nx.x - cur.x, nx.y - cur.y) || 1, r = Math.min(9, l1 / 2, l2 / 2);
          d += ' L' + (cur.x - (cur.x - pr.x) / l1 * r) + ' ' + (cur.y - (cur.y - pr.y) / l1 * r) + ' Q' + cur.x + ' ' + cur.y + ' ' + (cur.x + (nx.x - cur.x) / l2 * r) + ' ' + (cur.y + (nx.y - cur.y) / l2 * r);
        } else d += ' L' + cur.x + ' ' + cur.y;
      }
      // 이름표(잇는 블록 선의 수): 긴 구간부터, 다른 이름표와 안 겹치는 자리
      var segs = [];
      for (var j = 0; j < n - 1; j++) segs.push({ j: j, len: Math.hypot(pts[j + 1].x - pts[j].x, pts[j + 1].y - pts[j].y) });
      segs.sort(function (x, y) { return y.len - x.len; });
      var lw = 16 + 10 * String(l.n).length, lab = null;
      segs.some(function (sg) {
        if (sg.len < lw + 26 && lab) return false;
        return [0.5, 0.3, 0.7, 0.18, 0.82].some(function (t) {
          var cx = pts[sg.j].x + (pts[sg.j + 1].x - pts[sg.j].x) * t, cy = pts[sg.j].y + (pts[sg.j + 1].y - pts[sg.j].y) * t;
          var box = { l: cx - lw / 2, t: cy - 10, r: cx + lw / 2, b: cy + 10, cx: cx, cy: cy };
          lab = lab || box;
          if (labels.every(function (o) { return box.r < o.l - 2 || box.l > o.r + 2 || box.b < o.t - 2 || box.t > o.b + 2; })) { lab = box; return true; }
          return false;
        });
      });
      labels.push(lab);
      var sw = 2.4 + 0.5 * Math.min(l.n, 4), cls = 'wire' + (l.more ? ' more' : ''), at = ' data-k="' + l.k + '" style="--c:' + C[l.ba && !l.ab ? l.b : l.a].c + '"';
      wires.insertAdjacentHTML('beforeend', '<g class="' + cls + '"' + at + ' data-pts="' + pts.map(function (p) { return r2(p.x) + ',' + r2(p.y); }).join(' ') + '" data-lab="' + [lab.l, lab.t, lab.r, lab.b].map(r2).join(',') + '"><path d="' + d + '" stroke-width="' + sw + '"/>' + heads + '</g>');
      top += '<g class="' + cls + ' lab"' + at + '><rect x="' + lab.l + '" y="' + lab.t + '" width="' + lw + '" height="20" rx="6"/><text x="' + lab.cx + '" y="' + (lab.cy + 5.5) + '">' + l.n + '</text></g>';
    });
    wires.insertAdjacentHTML('beforeend', top); // 이름표는 모든 선 위에
  }

  // ---- 고른 것: {g: 카드, b: 블록}. 걸음마다 기록에 쌓고, 뒤로는 한 걸음씩. 덩어리 파일을 받아야 하는 걸음은 받은 뒤에 딛는다(마지막에 누른 것만).
  var cur = { g: null, b: null }, past = [], hist = true, side = 'right', lastG = null, turn = 0;
  var same = function (a, b) { return a.g === b.g && a.b === b.b; };
  var hash = function (s) { return s.g == null ? '#' : '#' + encodeURIComponent(s.b == null ? C[s.g].name : B[s.b].name); };
  var ser = function (s) { return { g: s.g, b: s.b == null ? null : B[s.b].id }; }; // 기록에는 블록의 id — 번호는 다시 열면 달라질 수 있다
  var small = function () { return innerWidth < 700 || innerHeight < 500; }; // 폰 · 눕힌 폰: 그림과 그 뜻 한 줄이 칸에 다 안 들어가는 화면
  function fromHash() { // → {g, id | name}: 블록은 덩어리 파일이 와야 번호를 안다
    var h = '';
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = ''; }
    var g = C.findIndex(function (c) { return c.name === h; });
    if (g >= 0) return { g: g };
    g = C.findIndex(function (c) { return c.ids.length === 1 && h.indexOf(c.name + '/') === 0; });
    if (g < 0) g = C.findIndex(function (c) { return c.bundle && c.bundle.some(function (n) { return h.indexOf(n + '/') === 0; }); });
    return g >= 0 ? { g: g, name: h } : { g: null };
  }
  function found(t) { // 받은 뒤: 블록 번호까지
    var b = null;
    if (t.g != null && t.id != null && bi[t.id] != null && cardOf[bi[t.id]] === t.g) b = bi[t.id];
    if (t.g != null && t.name != null) C[t.g].blocks.forEach(function (i) { if (B[i].name === t.name || (C[t.g].bundle && t.name.slice(t.name.indexOf('/') + 1) === B[i].short)) b = i; });
    return { g: t.g == null || !C[t.g] ? null : t.g, b: b };
  }
  // 폰에서 그림이 있는 블록을 열면 처음부터 크게 본다(글자가 읽히는 크기로). 닫으면 그 블록의 칸이 그대로 있다
  function bigFirst() { if (cur.b != null && small() && diaList().length) openBig('auto'); }
  function go(next) {
    if (same(next, cur)) return;
    var my = ++turn, el = next.g != null ? els[next.g] : null;
    if (el) el.setAttribute('aria-busy', 'true');
    ready(next.g).then(function () {
      if (el) el.removeAttribute('aria-busy');
      if (my !== turn || same(next, cur)) return;
      past.push(cur);
      cur = next;
      if (hist) { try { history.pushState({ s: ser(cur), n: past.length }, '', hash(cur)); } catch (e) { hist = false; } }
      render(true);
      bigFirst();
    });
  }
  function back() {
    if (cur.g == null) return;
    if (!past.length) { cur = cur.b != null ? { g: cur.g, b: null } : { g: null, b: null }; if (hist) { try { history.replaceState({ s: ser(cur), n: 0 }, '', hash(cur)); } catch (e) { hist = false; } } render(true); return; }
    if (hist) history.back(); else { cur = past.pop(); render(true); }
  }
  addEventListener('popstate', function (e) {
    if (bigOn) { var wasMine = bigHist; hideBig(true); if (wasMine && !(e.state && e.state.big)) return; }
    var n = e.state && typeof e.state.n === 'number' ? e.state.n : 0, t = e.state && e.state.s ? { g: e.state.s.g, id: e.state.s.b } : fromHash(), my = ++turn;
    if (t.g != null && !C[t.g]) t = { g: null };
    ready(t.g).then(function () {
      if (my !== turn) return;
      if (n < past.length) past.length = n; else if (n > past.length) past.push(cur);
      cur = found(t);
      render(true);
      // 주소를 고쳐 들어온 걸음(기록에 적어 둔 것이 없다)은 누른 것과 같다: 폰이면 크게 보기부터. 한 번 적어 두면 뒤로 · 앞으로 다시 올 때는 칸만 보인다
      if (!e.state && hist) { try { history.replaceState({ s: ser(cur), n: past.length }, '', location.hash || '#'); } catch (err) { hist = false; } bigFirst(); }
    });
  });

  // ---- 그림: 엔진의 그리개(window.ArchiDiagram)를 그대로 부른다. 여기서는 부르고 · 놓고 · 누른 것을 잇기만 한다.
  //      넓은 화면의 옆 칸에서는 그림을 통째로 맞춘다(글자가 작아져도 된다). 글자 14px 이상은 「크게 보기」에서 키워서 본다.
  //      좁은 화면(폰 · 눕힌 폰)에서는 옆 칸도 크게 보기도 처음부터 가장 작은 글자가 14px 이상이다. 넘치면 그 그림만 민다.
  var pick = {}, MINF = 14;
  var diaKey = function () { return cur.b != null ? 'b' + cur.b : 'g' + cur.g; };
  // 블록의 그림: 상자의 rep.dia가 가리키는 것(셋까지)
  function blockDias(b) {
    if (!b.dias) b.dias = !AD ? [] : b.dia.slice(0, 3).map(function (d) { return d && DG[d.dia] ? { id: d.dia, name: d.n || '', says: d.cap || '', why: d.why || '', at: arr(d.at), jump: d.jump || {}, spec: DG[d.dia] } : null; }).filter(Boolean);
    return b.dias;
  }
  // 덩어리 그림의 자리: 가장 많이 이어진 블록을 가운데 두고, 이어진 블록을 왼쪽 · 오른쪽에 나눠 세운다(선이 한쪽 옆으로 몰리지 않게).
  //   두 걸음 떨어진 블록은 이어 주는 블록의 바깥 칸에, 가운데와 안 이어진 무리는 그 아래 줄에, 홀로 있는 블록은 맨 아래 줄에 놓는다
  function seat(nodes, pairs) {
    var nb = {};
    nodes.forEach(function (i) { nb[i] = []; });
    pairs.forEach(function (p) { if (nb[p[0]].indexOf(p[1]) < 0) nb[p[0]].push(p[1]); if (nb[p[1]].indexOf(p[0]) < 0) nb[p[1]].push(p[0]); });
    var wideAt = {}, taken = {}, tallAt = {}, floor = 0, tallFloor = 0;
    var sit = function (i, row, col) { while (taken[row + ',' + col]) row++; taken[row + ',' + col] = 1; wideAt[i] = { row: row, col: col }; return row; };
    // 세운 꼴(폰처럼 좁고 긴 자리): 두 칸씩. 왼쪽 무리를 위에, 가운데 블록을 그 아래 한 줄에, 오른쪽 무리를 그 아래에
    var two = function (list) { list.forEach(function (i, k) { tallAt[i] = { row: tallFloor + Math.floor(k / 2), col: k % 2 }; }); tallFloor += Math.ceil(list.length / 2); };
    var left = nodes.filter(function (i) { return nb[i].length; });
    while (left.length) {
      var mid = left.slice().sort(function (a, b) { return nb[b].length - nb[a].length; })[0];
      var step = {}, parent = {}, line = [mid];
      step[mid] = 0;
      for (var k = 0; k < line.length; k++) nb[line[k]].forEach(function (n) { if (step[n] == null) { step[n] = step[line[k]] + 1; parent[n] = line[k]; line.push(n); } });
      left = left.filter(function (i) { return line.indexOf(i) < 0; });
      var sideOf = {}, col = { '-1': [], '1': [] };
      line.filter(function (x) { return step[x] === 1; }).forEach(function (i) {
        var mate = col[-1].concat(col[1]).filter(function (j) { return nb[i].indexOf(j) >= 0; })[0];
        var s = mate != null ? sideOf[mate] : col[-1].length <= col[1].length ? -1 : 1;
        sideOf[i] = s;
        if (mate != null) col[s].splice(col[s].indexOf(mate) + 1, 0, i); else col[s].push(i);
      });
      var tall = Math.max(1, col[-1].length, col[1].length), end = floor + tall - 1;
      sit(mid, floor + Math.floor((tall - 1) / 2), 0);
      [-1, 1].forEach(function (s) { col[s].forEach(function (i, n) { sit(i, floor + n + Math.floor((tall - col[s].length) / 2), s); }); });
      line.filter(function (x) { return step[x] > 1; }).forEach(function (i) { var up = parent[i], s = sideOf[up]; sideOf[i] = s; end = Math.max(end, sit(i, wideAt[up].row, wideAt[up].col + s)); });
      floor = end + 1;
      var hang = function (s) { return line.filter(function (x) { return x !== mid && sideOf[x] === s; }).sort(function (a, b) { return wideAt[a].row - wideAt[b].row || Math.abs(wideAt[a].col) - Math.abs(wideAt[b].col); }); };
      two(hang(-1)); two([mid]); two(hang(1));
    }
    var cols = Object.keys(wideAt).map(function (i) { return wideAt[i].col; }), minc = Math.min.apply(null, [0].concat(cols));
    Object.keys(wideAt).forEach(function (i) { wideAt[i].col -= minc; });
    var width = Math.max.apply(null, [1].concat(cols.map(function (c) { return c - minc + 1; }))), lone = nodes.filter(function (i) { return !nb[i].length; });
    lone.forEach(function (i, n) { wideAt[i] = { row: floor + Math.floor(n / width), col: n % width }; });
    two(lone);
    return { wide: wideAt, tall: tallAt };
  }
  // 덩어리마다 한 장: 블록 선에서 저절로 — 이 덩어리의 블록과, 선으로 이어진 다른 덩어리의 블록. 한도(마디 10 · 선 12)를 넘으면 그리지 않는다
  function chunkDias(g) {
    var c = C[g];
    if (c.dias) return c.dias;
    c.dias = []; c.later = '';
    if (c.bundle) { c.later = say('여러 덩어리를 묶은 카드라서 한 장으로 그리지 않아요.', 'This card bundles several chunks, so it has no single drawing.'); return c.dias; }
    if (!AD) { c.later = say('그리개를 받지 못했어요.', 'The drawer did not load.'); return c.dias; }
    var mine = {};
    c.blocks.forEach(function (i) { mine[i] = 1; });
    var cross = E.filter(function (e) { return mine[e[0]] || mine[e[1]]; }), nodes = c.blocks.slice();
    cross.forEach(function (e) { [e[0], e[1]].forEach(function (i) { if (nodes.indexOf(i) < 0) nodes.push(i); }); });
    if (!nodes.length) return c.dias;
    if (nodes.length > 10 || cross.length > 12) { c.later = say('블록 ' + c.blocks.length + '개 · 선 ' + cross.length + '개라 한 장(마디 10 · 선 12)에 담지 못해요. 그림을 둘로 나눠야 해요.', c.blocks.length + ' blocks and ' + cross.length + ' lines do not fit one drawing (10 nodes · 12 lines). It has to be split in two.'); return c.dias; }
    var at = seat(nodes, cross), name = say('블록과 주고받기', 'Blocks and what they exchange'), id = 'cmp_' + c.ids[0];
    var put = function (where) { return nodes.map(function (i) { var b = B[i], n = { id: 'b' + i, n: b.short, sub: mine[i] ? b.one : C[cardOf[i]].name + say(' 덩어리', ' chunk') }; if (!mine[i]) n.l = 'pla'; if (b.state === 2) n.todo = true; n.row = where[i].row; n.col = where[i].col; return n; }); };
    var base = { type: 'component', t: c.name + ' — ' + name, edges: cross.map(function (e) { return ['b' + e[1], 'b' + e[0], 'dep']; }), note: say('점선 화살표 = 받는 블록 → 주는 블록. 점선 테두리 = 아직 없는 블록.', 'Dashed arrow = the block that takes → the block that gives. Dashed border = a block that is missing.') };
    // 세운 꼴이 그리개의 점검을 지나면 그것을 바탕으로 하고 눕힌 자리는 wide에 적는다. 못 지나면 눕힌 꼴 하나만 쓴다
    var lay = {};
    nodes.forEach(function (i) { lay['b' + i] = [at.wide[i].row, at.wide[i].col]; });
    var clean = function (spec) { try { var r = AD.check(Object.assign({}, spec, { id: id }), null, { lang: LANG }); return !r.errs.length && !r.warns.length; } catch (err) { return false; } };
    //   눕힌 자리가 점검을 못 지나면(너무 넓음 등) 세운 꼴만 쓴다
    var tall = Object.assign({}, base, { nodes: put(at.tall) }), flat = Object.assign({}, base, { nodes: put(at.wide) });
    var spec = clean(tall) ? (clean(flat) ? Object.assign({}, tall, { wide: { at: lay } }) : tall) : flat;
    if (!clean(Object.assign({}, spec, { wide: null }))) { c.later = say('이 덩어리는 한 장에 담기지 않아요. 그림을 둘로 나눠야 해요.', 'This chunk does not fit one drawing. It has to be split in two.'); return c.dias; }
    var jump = {};
    nodes.forEach(function (i) { jump['b' + i] = i; });
    var file = function (b) { var r = b.rows.filter(function (x) { return x[0] === '블록 파일'; })[0]; return r ? String(r[1]) : ''; };
    c.dias.push({ id: id, name: name, says: say('이 덩어리의 블록들과, 누가 누구에게서 받는지(화살표는 받는 블록에서 주는 블록으로).', 'The blocks of this chunk and who takes from whom (an arrow goes from the block that takes to the block that gives).'),
      why: say('덩어리가 답하는 물음은 「어떤 부품이 있고 무엇에 기대나」라서 컴포넌트. 점선 화살표는 받는 블록에서 주는 블록으로 간다.', 'A chunk answers "which parts are there and what do they lean on", hence a component diagram. A dashed arrow goes from the block that takes to the block that gives.'),
      at: c.blocks.map(function (i) { return file(B[i]); }).filter(Boolean), jump: jump, spec: spec }); // 근거: 받는 것 · 주는 것이 적힌 블록 파일들
    return c.dias;
  }
  var diaList = function () { return cur.g == null ? [] : cur.b != null ? blockDias(B[cur.b]) : chunkDias(cur.g); };
  var diaNow = function () { var l = diaList(); return l[Math.min(pick[diaKey()] || 0, l.length - 1)]; };
  var typeName = function (t) { var x = AD && AD.text[LANG] && AD.text[LANG].types[t]; return x ? x[0] : t; };
  // 같은 그림의 두 꼴: 세운 것과 눕힌 것(그리개의 wide). 눕혔을 때 그리개가 경고하는 꼴과 세운 것과 크기가 같은 꼴은 쓰지 않는다
  var shapes = function (e) {
    if (e.shapes) return e.shapes;
    var out = [];
    [0, 1].forEach(function (wide) {
      var l;
      try { l = AD.layout(Object.assign({}, e.spec, { id: e.id }), { lang: LANG, wide: !!wide }); } catch (err) { return; }
      if (wide && (l.warns || []).length) return;
      var k = { wide: wide, w: Math.round(l.w * 10) / 10, h: Math.round(l.h * 10) / 10, first: null };
      if (e.spec.type === 'activity' || e.spec.type === 'state') arr(l.nodes).some(function (x) { if (x && x.k === 'start') { k.first = x.dn != null ? x.dn : x.id; return true; } return false; });
      if (!out.some(function (o) { return o.w === k.w && o.h === k.h; })) out.push(k);
    });
    return (e.shapes = out.length ? out : [{ wide: 0, w: 600, h: 400 }]);
  };
  // 자리(w × h)에 통째로 들어가는 배율. cap = 가장 크게 볼 배율
  var fitOf = function (v, w, h, cap) { return Math.floor(Math.max(0.05, Math.min(cap, w / v.w, h / v.h)) * 1000) / 1000; };
  var bestIn = function (list, w, h, cap) { var b = null; list.forEach(function (v) { var k = fitOf(v, w, h, cap); if (!b || k > b.k + 0.001) b = { v: v, k: k }; }); return b; };
  // 그 꼴에서 가장 작은 글자가 14px이 되는 배율
  var k14Of = function (e, v) {
    if (v.k14 == null) {
      var s = '', min = 99;
      try { s = AD.svg(Object.assign({}, e.spec, { id: e.id }), { lang: LANG, wide: !!v.wide }); } catch (err) { s = ''; }
      s.replace(/<text\b[^>]*?\bfont-size="([\d.]+)"/g, function (m, fz) { fz = parseFloat(fz); if (fz && fz < min) min = fz; return m; });
      v.k14 = min < 99 ? Math.ceil(MINF / min * 1000) / 1000 : 1;
    }
    return v.k14;
  };
  var at14 = function (e, v, k) { return Math.abs(k - k14Of(e, v)) < 0.0005; };
  // 좁은 화면에서 읽는 꼴과 배율: 통째로 맞춰도 글자가 14px 이상인 꼴이 있으면 그 가운데 가장 크게 보이는 것(통째로).
  //   없으면 글자를 14px에 놓고, 옆으로 덜 넘치는 꼴 → 아래로 덜 넘치는 꼴 차례로 고른다(옆으로 밀지 않고 읽히는 쪽이 먼저)
  var readIn = function (e, w, h, cap) {
    var b = null;
    shapes(e).forEach(function (v) {
      var k14 = k14Of(e, v), fit = fitOf(v, w, h, Math.max(cap, k14)), whole = fit >= k14, k = whole ? fit : k14;
      var c = { v: v, k: k, whole: whole, ox: whole ? 0 : Math.max(0, Math.ceil(v.w * k - w)), oy: whole ? 0 : Math.max(0, Math.ceil(v.h * k - h)) };
      if (!b || (c.whole !== b.whole ? c.whole : c.whole ? c.k > b.k + 0.001 : (c.ox - b.ox || c.oy - b.oy) < 0)) b = c;
    });
    return b;
  };
  // 그림이 칸보다 크면 처음부터 보이게 놓는다: 흐름 그림은 시작점, 시퀀스는 왼쪽 위 이름 줄, 나머지는 왼쪽 위.
  //   시작점이 왼쪽 위에 놓아도 안 보일 때만, 그 방향으로 밀어 시작점을 가운데에 둔다
  function toStart(box, v) {
    box.scrollLeft = 0; box.scrollTop = 0;
    var el = v.first == null ? null : box.querySelector('[data-n="' + String(v.first).replace(/["\\]/g, '\\$&') + '"]');
    if (!el) return;
    var r = el.getBoundingClientRect(), c = box.getBoundingClientRect(), x0 = c.left + box.clientLeft, y0 = c.top + box.clientTop;
    if (r.right > x0 + box.clientWidth - 8) box.scrollLeft = Math.max(0, Math.round(r.left + r.width / 2 - x0 - box.clientWidth / 2));
    if (r.bottom > y0 + box.clientHeight - 8) box.scrollTop = Math.max(0, Math.round(r.top + r.height / 2 - y0 - box.clientHeight / 2));
  }
  function diaHTML() {
    var list = diaList();
    if (!list.length) {
      var why = cur.b != null ? B[cur.b].later : ['', C[cur.g].later || ''];
      return '<div class="dnone"><b>' + say('그림 아직', 'No drawing yet') + '</b>' + (why && why[0] ? say(' · 맞을 종류: ', ' · the type that would fit: ') + esc(typeName(why[0])) : '') + (why && why[1] ? '<br>' + esc(why[1]) : '') + '</div>';
    }
    var e = diaNow(), n = list.indexOf(e), h = '<section class="dg" aria-label="' + say('그림', 'Drawing') + '"><div class="dbar">';
    if (list.length > 1) h += '<div class="dtabs" role="group" aria-label="' + say('그림 고르기', 'Pick a drawing') + '">' + list.map(function (x, i) { return '<button type="button" data-dia="' + i + '" aria-pressed="' + (i === n) + '">' + esc(x.name || typeName(x.spec.type)) + '</button>'; }).join('') + '</div>';
    h += '<p class="dhint" id="dslide" hidden>' + say('그림을 옆으로 밀면 나머지가 보여요.', 'Swipe the drawing sideways for the rest.') + '</p>'; // 좁은 화면에서 그림이 칸보다 넓을 때만 보인다(sizeDia)
    h += '<button type="button" data-big>' + ic.big + say('크게 보기', 'Larger') + '</button></div>';
    h += '<div class="dv dia" id="dv" tabindex="0" role="group" data-id="' + esc(e.id) + '" aria-label="' + esc(say('그림: ', 'Drawing: ') + (e.name || typeName(e.spec.type)) + say('. 누르거나 Enter를 누르면 크게 보기', '. Press it, or Enter, for a larger view')) + '" aria-describedby="dcap"></div>';
    h += '<p class="dcap" id="dcap"><span class="ty">' + esc(typeName(e.spec.type)) + (list.length === 1 && e.name ? ' · ' + esc(e.name) : '') + '</span>' + (e.says ? ' — ' + esc(e.says) : '') + '</p><p class="dhint" id="dhint"></p>';
    h += '<details class="dwhy"><summary>' + say('왜 이 그림인가 · 근거 ' + e.at.length + '곳', 'Why this drawing · ' + e.at.length + ' places of evidence') + '</summary><p>' + esc(e.why) + '</p><ul class="code">' + e.at.map(function (t) { return '<li><code>' + esc(t) + '</code></li>'; }).join('') + '</ul></details>';
    return h + '</section>';
  }
  // 그리개가 준 SVG를 그대로 넣고(v = 세운 꼴 · 눕힌 꼴), 크기만 k배로 놓는다. 그림은 건드리지 않는다
  //   up: 딱 14px 배율일 때는 온 px로 올림한다(내림하거나 소수 px로 두면 화면에 그려진 글자가 14px에 실오라기만큼 못 미친다)
  function scaleIn(box, k, up) {
    var el = box.firstElementChild, w = Number(box.dataset.w) * k, h = Number(box.dataset.h) * k;
    el.setAttribute('width', up ? Math.ceil(w) : Math.floor(w * 100) / 100); el.setAttribute('height', up ? Math.ceil(h) : Math.floor(h * 100) / 100);
    box.dataset.k = k;
  }
  function drawInto(box, e, v, k, up) {
    var out = '';
    try { out = AD.svg(Object.assign({}, e.spec, { id: e.id }), { lang: LANG, wide: !!v.wide }); } catch (err) { out = ''; }
    if (!out) { box.innerHTML = '<p class="dnone">' + say('이 그림을 그리지 못했어요.', 'This drawing could not be drawn.') + '</p>'; return null; }
    box.innerHTML = out;
    var el = box.firstElementChild, min = 99;
    [].forEach.call(el.querySelectorAll('text'), function (t) { var fz = parseFloat(t.getAttribute('font-size')); if (fz && fz < min) min = fz; });
    el.style.maxWidth = 'none';
    box.dataset.wide = v.wide ? '1' : '0'; box.dataset.w = el.getAttribute('width'); box.dataset.h = el.getAttribute('height'); box.dataset.f = min;
    scaleIn(box, k, up);
    var links = 0;
    Object.keys(e.jump || {}).forEach(function (id) {
      var to = e.jump[id], gEl = el.querySelector('[data-n="' + String(id).replace(/["\\]/g, '\\$&') + '"]');
      if (typeof to === 'string') to = bi[to]; // 블록의 그림은 상자 id로 가리킨다
      if (!gEl || to == null || to === cur.b || !B[to]) return;
      gEl.classList.add('jump'); gEl.setAttribute('tabindex', '0'); gEl.setAttribute('role', 'link'); gEl.setAttribute('aria-label', B[to].name + say(' 블록 열기', ' — open this block')); gEl.dataset.jb = to; links++;
    });
    return { f: min, links: links };
  }
  // 옆 칸의 그림: 통째로, 될 수 있는 대로 크게. 그러려고 칸의 너비(폰은 높이) · 놓는 꼴(위아래 / 나란히) · 그림의 꼴(세운 / 눕힌)을 고른다.
  //   좁은 화면(폰 · 눕힌 폰)에서는 통째로보다 읽히는 것이 먼저다: 가장 작은 글자를 14px 이상에 놓고, 칸보다 넓으면 그 그림만 옆으로 민다(칸은 위아래로만 민다).
  //   칸은 판 위에 겹쳐 열린다. 판(자리 · 배율 · 스크롤)은 건드리지 않는다.
  //   누른 카드를 안 가리는 너비에서도 거의 그만큼(9할) 크게 보이면 가리지 않는 쪽을 쓴다.
  var PAD = 42, TW = 340, pwBase = 420, phBase = 240;
  // 머리(제목 · 개수 줄 · 「쓰는 법」)가 화면에 보이는 아래 끝. 화면 밖으로 밀려 올라갔으면 0
  var headB = function () { return Math.max(0, Math.round($('#top').getBoundingClientRect().bottom)); };
  // 폰의 아래 칸이 위에 남기는 자리: 판이 한 줄(64px). 머리가 보이면 그 아래에 알약 한 줄(60px)이 더 들어가게 남긴다.
  //   그러면 칸이 화면의 62%에 못 미치는 작은 화면에서는 남기지 않는다(그때는 알약을 칸이 열린 동안 감춘다 — drawMarks)
  var topGap = function () {
    var hb = headB(), want = hb + 60;
    return side === 'bottom' && want > 64 && innerHeight - want >= innerHeight * 0.62 ? want : 64;
  };
  function sizeDia() {
    var box = $('#dv', panel), e = diaNow(), vw = innerWidth, phone = vw < 700, tight = small(), keep = panel.scrollTop;
    var setW = function (W) { panel.style.setProperty('--pw', Math.round(W) + 'px'); panel.classList.toggle('one', !phone && W >= 560); panel.style.setProperty('--phh', $('.ph', panel).offsetHeight + 'px'); };
    panel.classList.remove('duo'); panel.classList.remove('slide');
    if (!box || !e) { if (phone) { panel.classList.remove('one'); panel.style.setProperty('--ph', phBase + 'px'); } else setW(pwBase); return; }
    panel.scrollTop = 0;
    box.style.height = ''; box.innerHTML = ''; box.classList.remove('over'); $('#dslide', panel).hidden = true;
    // 그림과 그 뜻 한 줄은 열자마자 다 보인다. 그 아래 누르는 법 한 줄은 자리가 남으면 보이고, 아니면 칸을 조금 내리면 나온다(그림을 줄여 자리를 내지 않는다)
    var list = shapes(e), cap = $('#dcap', panel), hint = $('#dhint', panel);
    var under = function () { return (cap ? cap.offsetHeight + 8 : 0) + 14; };
    var room = function () { var pr = panel.getBoundingClientRect(), br = box.getBoundingClientRect(); return { w: box.clientWidth, h: Math.max(innerHeight < 500 ? 60 : 120, Math.floor(pr.top + panel.clientTop + panel.clientHeight - br.top - under())) }; };
    var c, rm;
    if (phone) {
      // 폰: 칸은 아래(위)에서 올라온다. 그림과 그 뜻 한 줄이 다 보이는 높이까지만 연다(위에 판이 한 줄 남게)
      var maxPh = Math.max(phBase, innerHeight - topGap());
      panel.classList.remove('one');
      panel.style.setProperty('--ph', maxPh + 'px');
      rm = room(); c = readIn(e, rm.w, rm.h, 1);
    } else if (tight) {
      // 눕힌 폰: 칸은 옆에 선다. 가장 넓게 열어 그림을 놓고, 그림 너비까지만 좁힌다
      var b0 = mode === 'board' ? 420 : 380, w0 = Math.max(b0, vw - 160);
      setW(w0); rm = room(); c = readIn(e, rm.w, rm.h, 1);
      setW(Math.min(w0, Math.max(b0, Math.ceil(c.v.w * c.k) + PAD)));
      rm = room(); c.k = Math.max(k14Of(e, c.v), Math.min(c.k, fitOf(c.v, rm.w, rm.h, c.k)));
    } else {
      var base = mode === 'board' ? 420 : 380, maxW = Math.max(base, vw - 160);
      var r = rectOf(cur.g), top = mode === 'board' ? Math.round(stage.getBoundingClientRect().top) : 0, seen = r.r > 0 && r.l < vw && r.b > top && r.t < innerHeight;
      var free = seen ? Math.max(base, Math.min(maxW, (side === 'right' ? vw - r.r : r.l) - 16)) : base;
      var at = function (W) {
        var out = [], add = function (duo) {
          panel.classList.toggle('duo', duo); setW(W);
          var m = room(), x = bestIn(list, m.w, m.h, 1);
          x.duo = duo; x.need = Math.min(W, Math.max(base, Math.ceil(x.v.w * x.k) + PAD + (duo ? TW + 20 : 0)));
          // 칸을 그림 너비까지 좁히면 위의 글이 접혀 그림 자리가 낮아질 수 있다: 좁힌 너비에서 다시 재어 작아지면 좁히지 않는다
          //   그러면 그 크기가 거의(97%) 지켜지는 가장 좁은 너비를 네 걸음으로 찾는다(판을 덜 덮게)
          if (x.need < W) {
            var lo = x.need, fit = W;
            for (var j = 0; j < 4; j++) { var t = Math.round(lo + (W - lo) * j / 4); setW(t); m = room(); if (fitOf(x.v, m.w, m.h, 1) >= x.k * 0.97) { fit = t; break; } }
            x.need = fit;
          }
          out.push(x);
        };
        add(false); if (W >= 760) add(true);
        out.sort(function (a, b) { return Math.abs(a.k - b.k) > 0.03 ? b.k - a.k : (a.need - b.need) || ((b.duo ? 1 : 0) - (a.duo ? 1 : 0)); }); // 크기가 비슷하면 좁은 칸, 너비도 같으면 글을 옆에 둔 쪽(빈 자리가 덜 남는다)
        return out[0];
      };
      var A = at(maxW), F = free < maxW ? at(free) : A;
      c = F.k >= A.k * 0.9 ? F : A;
      panel.classList.toggle('duo', !!c.duo); setW(c.need);
      rm = room(); c.k = fitOf(c.v, rm.w, rm.h, 1);
    }
    var d = drawInto(box, e, c.v, c.k, tight && at14(e, c.v, c.k));
    if (!d) return;
    var dh = Number(box.firstElementChild.getAttribute('height')), over = tight && Number(box.firstElementChild.getAttribute('width')) > box.clientWidth + 0.5;
    box.style.height = dh + 'px';
    if (over) { // 그림만 옆으로 민다: 칸은 그림 높이 그대로(옆 스크롤 막대가 자리를 먹으면 그만큼 더)
      box.classList.add('over'); panel.classList.add('slide'); $('#dslide', panel).hidden = false; // 옆으로 밀 수 있다는 한 줄은 그림 위, 「크게 보기」 단추 옆에(열자마자 보이게)
      if (box.offsetHeight > box.clientHeight) box.style.height = (dh + box.offsetHeight - box.clientHeight) + 'px';
      toStart(box, c.v);
    }
    hint.textContent = say('그림을 누르면 크게 보여요.', 'Press the drawing for a larger view.') + (d.links ? say(' 밑줄 친 상자를 누르면 그 블록이 열려요.', ' An underlined box opens that block.') : '');
    if (phone) {
      var need = Math.ceil(box.getBoundingClientRect().top - panel.getBoundingClientRect().top + box.offsetHeight + under() + hint.offsetHeight + 2 + (panel.offsetHeight - panel.clientHeight));
      panel.style.setProperty('--ph', Math.max(phBase, Math.min(maxPh, need)) + 'px');
    }
    panel.scrollTop = keep;
  }
  // 크게 보기: 판 위에 덮고, 닫으면 판 · 고른 것 · 스크롤이 그대로다. 기록에 한 걸음으로 쌓아 「뒤로」가 이것만 닫는다.
  //   넓은 화면: 처음에는 통째로 보인다. 키우기(단추 · 두 손가락 벌리기 · Ctrl+바퀴 · + -)와 끌기는 사람이 한다. 「한눈에」는 처음 크기.
  //   좁은 화면(폰 · 눕힌 폰): 처음부터 가장 작은 글자가 14px 이상인 배율로, 그림의 처음(시작점 · 왼쪽 위)부터 보인다. 통째로 맞춰도 14px이 넘으면 통째로.
  //     「한눈에」는 통째로(가장 크게 담기는 꼴), 거기서 +는 다시 처음 열린 크기와 자리. 열린 뒤에는 사람이 움직일 때만 움직인다.
  var big = $('#big'), bigV = $('#big-v'), bigTip = $('#big-hint'), bigOn = false, bigHist = false, bigFrom = 'btn', bigS = null, under = ['#top', '#help', '#stage', '#marks', '#panel'];
  function syncBig() {
    var off = function (q, on) { $(q).setAttribute('aria-disabled', on ? 'true' : 'false'); };
    var low = !bigS || bigS.k <= bigS.k0 + 0.001;
    off('#big-out', low); off('#big-fit', low && (!bigS || bigS.v === bigS.whole.v)); off('#big-in', !bigS || bigS.k >= bigS.max - 0.001);
    // 안내 줄의 자리는 열 때 정해 두고, 그림이 칸보다 넓은 동안만 글이 보인다(자리를 넣었다 뺐다 하면 그림이 움직인다)
    bigTip.style.visibility = bigS && bigV.scrollWidth > bigV.clientWidth + 1 ? '' : 'hidden';
  }
  // 꼴 하나(c = {v, k})를 그리고, 그 꼴의 통째 배율(k0) · 14px 배율(k14) · 가장 큰 배율을 잡는다. first: 그림의 처음부터 보이게 놓는다
  function showBig(c, first) {
    var e = bigS.e, d = drawInto(bigV, e, c.v, c.k, bigS.up && at14(e, c.v, c.k));
    if (!d) { bigS = null; syncBig(); return; }
    var k14 = Math.ceil(MINF / d.f * 1000) / 1000; // 가장 작은 글자가 14px이 되는 배율
    bigS.v = c.v; bigS.k = c.k; bigS.k0 = fitOf(c.v, bigS.W - 32, bigS.H - 32, 2); bigS.k14 = k14; bigS.max = Math.max(3, Math.ceil(k14 * 1.5 * 1000) / 1000);
    bigV.scrollLeft = 0; bigV.scrollTop = 0;
    if (first) toStart(bigV, c.v);
    syncBig();
  }
  function fitBig(e) {
    bigTip.hidden = true;
    var W = bigV.clientWidth, H = bigV.clientHeight, whole = bestIn(shapes(e), W - 32, H - 32, 2), read = small() ? readIn(e, W - 32, H - 32, 2) : null;
    if (read && !read.whole && read.ox > 0) { // 좁은 화면에서 그림이 칸보다 넓게 열린다: 그림 위에 「옆으로 밀면」 한 줄을 두고, 줄어든 높이로 다시 잰다
      bigTip.hidden = false;
      H = bigV.clientHeight; whole = bestIn(shapes(e), W - 32, H - 32, 2); read = readIn(e, W - 32, H - 32, 2);
    }
    bigS = { e: e, W: W, H: H, up: !!read, whole: read && read.whole ? read : whole, read: read && !read.whole ? read : null };
    showBig(read || whole, true);
  }
  // 좁은 화면에서 높이만 바뀔 때(주소 줄이 들고 날 때): 보던 크기와 자리는 그대로 두고 통째 배율만 다시 잡는다
  function reBig() {
    var e = bigS.e, W = bigV.clientWidth, H = bigV.clientHeight;
    if (!bigS.up || W !== bigS.W || !small()) { fitBig(e); return; }
    bigS.H = H; bigS.whole = bestIn(shapes(e), W - 32, H - 32, 2); bigS.k0 = fitOf(bigS.v, W - 32, H - 32, 2);
    if (bigS.k < bigS.k0) zoomBig(bigS.k0); else syncBig();
  }
  // 배율을 바꾼다. (cx, cy)에 있던 그림의 점이 그 자리에 그대로 있게 그림 칸의 스크롤만 맞춘다
  function zoomBig(k, cx, cy) {
    if (!bigS) return;
    k = Math.round(Math.max(bigS.k0, Math.min(bigS.max, k)) * 1000) / 1000;
    if (k < bigS.k0) k = bigS.k0;
    var el = bigV.firstElementChild, r0 = el.getBoundingClientRect(), vr = bigV.getBoundingClientRect();
    if (cx == null) { cx = vr.left + bigV.clientWidth / 2; cy = vr.top + bigV.clientHeight / 2; }
    var fx = (cx - r0.left) / r0.width, fy = (cy - r0.top) / r0.height;
    scaleIn(bigV, k, bigS.up && at14(bigS.e, bigS.v, k)); bigS.k = k;
    var r1 = el.getBoundingClientRect();
    bigV.scrollLeft += r1.left + fx * r1.width - cx; bigV.scrollTop += r1.top + fy * r1.height - cy;
    syncBig();
  }
  // 한 번 키우면 글자가 14px 이상이 되는 배율까지 바로 간다. 그 뒤로는 1.25배씩. 좁은 화면에서 통째로 보다가 키우면 처음 열린 크기와 자리로 돌아간다
  var bigIn = function () {
    if (!bigS) return;
    if (bigS.read && bigS.v === bigS.whole.v && bigS.k <= bigS.k0 + 0.001) showBig(bigS.read, true);
    else zoomBig(bigS.k < bigS.k14 - 0.001 ? bigS.k14 : bigS.k * 1.25);
  };
  var bigOut = function () { if (bigS) { var k = bigS.k / 1.25; zoomBig(k < bigS.k0 * 1.08 ? bigS.k0 : k); } };
  var bigFit = function () { if (!bigS) return; if (bigS.v !== bigS.whole.v) showBig(bigS.whole); else { zoomBig(bigS.k0); bigV.scrollLeft = 0; bigV.scrollTop = 0; } };
  function hideBig(refocus) {
    if (!bigOn) return;
    bigOn = false; bigHist = false; bigS = null; big.hidden = true; bigV.innerHTML = '';
    under.forEach(function (q) { $(q).inert = false; });
    if (refocus) { var t = (bigFrom === 'dv' && $('#dv', panel)) || $('[data-big]', panel) || $('h2', panel); if (t) t.focus({ preventScroll: true }); }
  }
  function openBig(from) {
    var e = diaNow();
    if (!e || bigOn) return;
    bigOn = true; big.hidden = false; bigFrom = from || 'btn';
    under.forEach(function (q) { $(q).inert = true; });
    $('#big-t').innerHTML = esc((cur.b != null ? B[cur.b].short : C[cur.g].name) + (e.name ? ' — ' + e.name : '')) + '<span class="ty">' + esc(typeName(e.spec.type)) + '</span>';
    bigV.dataset.id = e.id;
    fitBig(e);
    if (hist) { try { history.pushState({ s: ser(cur), n: past.length, big: 1 }, '', hash(cur)); bigHist = true; } catch (err) { bigHist = false; } }
    $('#big-x').focus({ preventScroll: true });
  }
  function closeBig() { if (!bigOn) return; if (bigHist) history.back(); else hideBig(true); }
  function jump(to) {
    var next = { g: cardOf[to], b: to }, my = ++turn;
    ready(next.g).then(function () {
      if (my !== turn) return;
      if (bigOn && bigHist) { // 크게 보기의 기록 한 걸음을 새 고름으로 바꿔, 뒤로가 한 걸음에 하나씩이게 한다
        hideBig(false);
        if (same(next, cur)) { history.back(); return; }
        past.push(cur); cur = next;
        try { history.replaceState({ s: ser(cur), n: past.length }, '', hash(cur)); } catch (err) { hist = false; }
        render(true);
        bigFirst();
        return;
      }
      hideBig(false);
      if (same(next, cur)) return;
      past.push(cur);
      cur = next;
      if (hist) { try { history.pushState({ s: ser(cur), n: past.length }, '', hash(cur)); } catch (e) { hist = false; } }
      render(true);
      bigFirst();
    });
  }

  function panelHTML() {
    var c = C[cur.g], b = cur.b, h = '';
    h += '<div class="ph"><button type="button" class="sq" data-back>' + ic.back + say('뒤로', 'Back') + '</button><button type="button" class="sq" data-root aria-label="' + say('닫기', 'Close') + '">' + ic.x + '</button>' +
      '<nav aria-label="' + say('지금 어디', 'Where you are') + '"><ol class="crumb"><li><button type="button" data-root>' + say('전체', 'All') + '</button></li>' +
      (b == null ? '<li aria-current="page">' + esc(c.name) + '</li>' : '<li><button type="button" data-g="' + c.i + '">' + esc(c.name) + '</button></li><li aria-current="page">' + esc(B[b].short) + '</li>') + '</ol></nav></div>';
    var row = function (i, note) {
      var x = B[i], far = cardOf[i] !== cur.g;
      return '<li><button type="button" data-b="' + i + '">' + mark(x.state) + '<span class="nm">' + esc(far ? C[cardOf[i]].name + ' / ' + x.short : x.short) + '</span><span class="ln">' + esc(x.one) + '</span>' + (note ? '<span class="nt">' + note + '</span>' : '') + '</button></li>';
    };
    if (b == null) {
      var gives = LN.filter(function (l) { return l.a === c.i; }), takes = LN.filter(function (l) { return l.b === c.i; });
      var grow = function (l, o, word) { return '<li><button type="button" data-g="' + o + '"><span class="nm">' + esc(C[o].name) + '</span><span class="ln" style="grid-column:1 / -1">' + word + say(' · 블록 선 ' + l.n + '개', ' · ' + l.n + ' block lines') + '</span></button></li>'; };
      var gone = c.ids.filter(function (id) { return lost[id]; });
      h += '<div class="pb"><div class="hd"><h2 tabindex="-1">' + esc(c.name) + '</h2><p class="sub"><span>' + say('블록 ' + c.size + '개', c.size + ' blocks') + '</span>' + counts(c.n) + '</p>';
      if (c.bundle) h += '<p class="sub"><span>' + say('묶은 덩어리: ', 'Bundled chunks: ') + esc(c.bundle.join(' · ')) + '</span></p>';
      h += '</div>' + diaHTML() + '<div class="rs">';
      h += '<h3>' + say('받는 것 · 주는 것', 'Takes · Gives') + '</h3>' + (gives.length + takes.length ? '<ul class="rows">' + takes.map(function (l) { return grow(l, l.a, say('여기서 받음', 'Takes from here')); }).join('') + gives.map(function (l) { return grow(l, l.b, say('여기로 줌', 'Gives to here')); }).join('') + '</ul>' : '<p class="none">' + say('다른 덩어리와 이어진 선이 없어요.', 'No lines to other chunks.') + '</p>');
      h += '<h3>' + say('블록 ' + c.size + '개', c.size + ' blocks') + '</h3>' + (gone.length ? '<p class="none">' + say('덩어리 파일을 받지 못했어요: ', 'A chunk file did not load: ') + esc(gone.map(function (id) { return K.of[id]; }).join(' · ')) + '</p>' : '') + '<ul class="rows">' + c.blocks.map(function (i) { return row(i); }).join('') + '</ul></div></div>';
    } else {
      var x = B[b], val = function (k) { var r = x.rows.filter(function (y) { return y[0] === k; })[0]; return r ? r[1] : null; };
      var list = function (a, mine) { return a.length ? '<ul class="rows">' + a.map(function (e) { return row(e.o, e.w === mine || e.w === 3 ? '' : say('상대 블록 파일에 적힘', 'Written in the other block file')); }).join('') + '</ul>' : '<p class="none">' + say('없음', 'None') + '</p>'; };
      var lines = function (v, cls) { return '<ul class="' + cls + '">' + [].concat(v).map(function (t) { return '<li>' + (cls === 'code' ? '<code>' + esc(t) + '</code>' : esc(t)) + '</li>'; }).join('') + '</ul>'; };
      h += '<div class="pb"><div class="hd"><h2 tabindex="-1">' + esc(x.short) + '</h2><p class="st">' + mark(x.state) + esc(ST[x.state]) + '</p><p class="one">' + esc(x.one) + '</p></div>';
      h += diaHTML() + '<div class="rs">';
      h += '<h3>' + say('받는 것 ', 'Takes ') + inn[b].length + '</h3>' + list(inn[b], 2) + '<h3>' + say('주는 것 ', 'Gives ') + out[b].length + '</h3>' + list(out[b], 1);
      // 상자의 표(rep.rows): ab blocks가 적는 네 줄은 본보기의 차례 · 이름으로, 그 밖의 줄은 적힌 그대로
      var fill = val('채울 것'), seen = val('확인한 것'), place = val('자리'), file = val('블록 파일'), known = ['채울 것', '확인한 것', '자리', '블록 파일'];
      if (fill != null && fill !== '없음' && [].concat(fill).length) h += '<h3>' + esc(ST[1]) + '</h3>' + lines(fill, 'txt');
      if (seen) h += '<h3>' + say('확인', 'Checked') + '</h3><p>' + esc(seen) + '</p>';
      if (place != null && [].concat(place).length) h += '<h3>' + say('자리', 'Place') + '</h3>' + lines(place, 'code');
      x.rows.forEach(function (r) { if (known.indexOf(r[0]) < 0 && r[1] != null && r[1] !== '') h += '<h3>' + esc(r[0]) + '</h3>' + (Array.isArray(r[1]) ? lines(r[1], 'txt') : '<p>' + esc(r[1]) + '</p>'); });
      if (file) h += '<h3>' + say('원본', 'Source') + '</h3><p><code>' + esc(file) + '</code></p>';
      h += '</div></div>';
    }
    return h;
  }

  var rectOf = function (i) { var r = els[i].getBoundingClientRect(), t = TAB * (mode === 'board' ? view.k : 1); return { l: r.left, t: r.top - t, r: r.right, b: r.bottom, w: r.width, h: r.height + t }; };
  // 열린 칸은 누른 카드의 반대쪽에 선다. 카드가 화면 밖이면 서 있던 쪽 그대로.
  //   여기서 정하는 너비 · 높이는 그림이 없을 때의 것이다. 그림이 있으면 sizeDia()가 그림에 맞춰 더 넓게(판 위에 겹쳐) 연다
  function place() {
    var r = rectOf(cur.g), vw = innerWidth, vh = innerHeight, top = mode === 'board' ? Math.round(stage.getBoundingClientRect().top) : 0;
    var seen = r.r > 0 && r.l < vw && r.b > top && r.t < vh;
    if (vw < 700) {
      if (side !== 'top' && side !== 'bottom') side = 'bottom';
      if (seen) side = vh - r.b >= r.t ? 'bottom' : 'top';
      var room = side === 'bottom' ? vh - r.b : r.t;
      phBase = Math.round(Math.min(vh * 0.62, Math.max(240, seen ? room - 12 : vh * 0.62)));
      panel.style.setProperty('--ph', phBase + 'px');
    } else {
      if (side !== 'left' && side !== 'right') side = 'right';
      if (seen) side = vw - r.r >= r.l ? 'right' : 'left';
      var base = mode === 'board' ? 420 : 380;
      pwBase = Math.round(seen ? Math.max(base, Math.min(640, Math.max(vw - r.r, r.l) - 16)) : base);
      panel.style.setProperty('--pw', pwBase + 'px');
      panel.style.setProperty('--ptop', top + 'px');
    }
    panel.className = side;
  }

  function render(focus) {
    var g = cur.g, b = cur.b, onC = {}, onL = {};
    if (b != null) {
      onC[g] = 1;
      inn[b].concat(out[b]).forEach(function (e) { onC[cardOf[e.o]] = 1; });
      inn[b].concat(out[b]).forEach(function (e) { var o = cardOf[e.o]; if (o !== g) onL[Math.min(o, g) + '-' + Math.max(o, g)] = 1; });
    } else if (g != null) {
      onC[g] = 1;
      P.forEach(function (l) { if (l.a === g || l.b === g) { onC[l.a] = onC[l.b] = 1; onL[l.k] = 1; } });
    }
    body.classList.toggle('sel', g != null);
    els.forEach(function (el, i) { el.classList.toggle('on', !!onC[i]); el.classList.toggle('cur', i === g); el.setAttribute('aria-expanded', i === g ? 'true' : 'false'); });
    [].forEach.call(wires.children, function (w) { w.classList.toggle('on', !!onL[w.dataset.k]); });
    if (g == null) {
      panel.hidden = true;
      panel.innerHTML = '';
      if (focus && lastG != null) els[lastG].focus({ preventScroll: true });
    } else {
      var fresh = panel.hidden || lastG !== g;
      panel.innerHTML = panelHTML();
      panel.hidden = false;
      if (fresh) place();
      panel.scrollTop = 0;
      sizeDia();
      if (focus) $('h2', panel).focus({ preventScroll: true });
      lastG = g;
    }
    drawMarks();
  }

  // ---- 화면 밖 · 칸에 가려진 이어진 카드: 가장자리에 작은 표시. 누를지는 사람이 정한다(누르면 고른 것만 바뀜).
  var markEls = {};
  function drawMarks() {
    var want = {}, tight = small();
    if (cur.g != null) {
      var vw = innerWidth, vh = innerHeight, free = { l: 0, t: mode === 'board' ? stage.getBoundingClientRect().top : 0, r: vw, b: vh };
      if (!panel.hidden) { var p = panel.getBoundingClientRect(); if (side === 'right') free.r = p.left; else if (side === 'left') free.l = p.right; else if (side === 'bottom') free.b = p.top; else free.t = p.bottom; }
      if (tight) free.t = Math.max(free.t, headB()); // 좁은 화면: 알약은 머리(제목 · 개수 줄 · 「쓰는 법」) 아래에만 놓는다
      els.forEach(function (el, i) {
        if (!el.classList.contains('on')) return;
        var r = rectOf(i), iw = Math.min(r.r, free.r) - Math.max(r.l, free.l), ih = Math.min(r.b, free.b) - Math.max(r.t, free.t);
        if (iw > 0 && ih > 0 && iw * ih >= 0.5 * r.w * r.h) return;
        var cx = (r.l + r.r) / 2, cy = (r.t + r.b) / 2, ox = cx < free.l ? free.l - cx : cx > free.r ? cx - free.r : 0, oy = cy < free.t ? free.t - cy : cy > free.b ? cy - free.b : 0;
        var d = ox >= oy ? (cx < (free.l + free.r) / 2 ? 'l' : 'r') : (cy < (free.t + free.b) / 2 ? 'u' : 'd');
        want[i] = { d: d, cx: cx, cy: cy, free: free };
      });
    }
    Object.keys(markEls).forEach(function (i) { if (!want[i] || markEls[i].dataset.d !== want[i].d) { markEls[i].remove(); delete markEls[i]; } });
    var taken = { l: [], r: [], u: [], d: [] }, put = [];
    Object.keys(want).forEach(function (i) {
      var w = want[i], f = w.free, el = markEls[i];
      if (!el) {
        el = markEls[i] = document.createElement('button');
        el.type = 'button'; el.className = 'mark'; el.dataset.i = i; el.dataset.d = w.d; el.style.setProperty('--c', C[i].c);
        el.setAttribute('aria-label', C[i].name + (Number(i) === cur.g ? say(' (고른 것)', ' (picked)') : '') + say(' — 지금 화면에 안 보임. 누르면 이것을 고름', ' — not on screen now. Press to pick it'));
        el.innerHTML = (w.d === 'l' || w.d === 'u' ? arrow(w.d) : '') + '<span>' + esc(C[i].name) + '</span>' + (w.d === 'r' || w.d === 'd' ? arrow(w.d) : '');
        marks.appendChild(el);
      }
      var mw = el.offsetWidth, mh = el.offsetHeight, x, y;
      if (tight) {
        // 좁은 화면: 머리 아래 · 칸 밖의 자리 안에서, 먼저 놓인 알약과 6px 넘게 떨어진 가장 가까운 자리에 놓는다. 자리가 없으면 그 알약은 칸이 열린 동안 감춘다
        var along = w.d === 'u' || w.d === 'd', lo = along ? f.l + 8 : f.t + 8, hi = along ? f.r - 8 - mw : f.b - 8 - mh;
        var fix = along ? (w.d === 'u' ? f.t + 8 : f.b - 8 - mh) : (w.d === 'l' ? f.l + 8 : f.r - 8 - mw), aim = Math.max(lo, Math.min(hi, along ? w.cx - mw / 2 : w.cy - mh / 2));
        var box = function (v) { return along ? { x: v, y: fix } : { x: fix, y: v }; };
        var clash = function (v) { var p = box(v); return put.some(function (o) { return p.x < o.x + o.w + 6 && o.x < p.x + mw + 6 && p.y < o.y + o.h + 6 && o.y < p.y + mh + 6; }); };
        var tries = [aim];
        put.forEach(function (o) { tries.push(along ? o.x + o.w + 6 : o.y + o.h + 6, along ? o.x - 6 - mw : o.y - 6 - mh); });
        tries = tries.filter(function (v) { return v >= lo - 0.5 && v <= hi + 0.5 && !clash(v); }).sort(function (a, b) { return Math.abs(a - aim) - Math.abs(b - aim); });
        if (f.b - f.t < mh + 16 || f.r - f.l < mw + 16 || !tries.length) { el.remove(); delete markEls[i]; return; }
        var at = box(tries[0]);
        put.push({ x: at.x, y: at.y, w: mw, h: mh });
        el.style.left = Math.round(at.x) + 'px'; el.style.top = Math.round(at.y) + 'px';
        return;
      }
      if (w.d === 'l' || w.d === 'r') { x = w.d === 'l' ? f.l + 8 : f.r - 8 - mw; y = Math.max(f.t + 8, Math.min(f.b - 8 - mh, w.cy - mh / 2)); taken[w.d].forEach(function (o) { if (Math.abs(o - y) < mh + 6) y = o + mh + 6; }); taken[w.d].push(y); }
      else { y = w.d === 'u' ? f.t + 8 : f.b - 8 - mh; x = Math.max(f.l + 8, Math.min(f.r - 8 - mw, w.cx - mw / 2)); taken[w.d].forEach(function (o) { if (Math.abs(o - x) < mw + 6) x = o + mw + 6; }); taken[w.d].push(x); }
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
    });
  }

  // ---- 누르기
  var dragged = false;
  cardsEl.addEventListener('click', function (e) {
    var el = e.target.closest('.card');
    if (!el || dragged) return;
    var i = Number(el.dataset.i);
    go(cur.g === i && cur.b == null ? { g: null, b: null } : { g: i, b: null });
  });
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if ('back' in t.dataset) back();
    else if ('root' in t.dataset) go({ g: null, b: null });
    else if ('b' in t.dataset) go({ g: cardOf[Number(t.dataset.b)], b: Number(t.dataset.b) });
    else if ('g' in t.dataset) go({ g: Number(t.dataset.g), b: null });
    else if ('big' in t.dataset) openBig();
    else if ('dia' in t.dataset) { // 그림만 바꾼다. 칸의 스크롤과 고른 것은 그대로
      pick[diaKey()] = Number(t.dataset.dia);
      var old = $('.dg', panel), n = t.dataset.dia;
      old.insertAdjacentHTML('afterend', diaHTML()); old.remove(); sizeDia(); drawMarks();
      var again = $('[data-dia="' + n + '"]', panel); if (again) again.focus({ preventScroll: true });
    }
  });
  $('#big-x').addEventListener('click', closeBig);
  $('#big-in').addEventListener('click', bigIn);
  $('#big-out').addEventListener('click', bigOut);
  $('#big-fit').addEventListener('click', bigFit);
  // 옆 칸의 그림: 아무 데나 누르면 「크게 보기」, 밑줄 친 상자는 그 블록 고르기.
  // 크게 보기 안: 끌어서 옮기고(마우스 · 손가락), 두 손가락을 벌려 키우고, Ctrl+바퀴로 키운다. 움직이는 것은 그림 칸의 스크롤과 그림 크기뿐이다
  var bp = {}, bpan = null, bpinch = null, dmoved = false;
  bigV.addEventListener('pointerdown', function (e) {
    var vr = bigV.getBoundingClientRect();
    if ((e.pointerType === 'mouse' && e.button !== 0) || e.clientX - vr.left > bigV.clientWidth || e.clientY - vr.top > bigV.clientHeight) return;
    bp[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(bp);
    if (ids.length === 1) bpan = { x: e.clientX, y: e.clientY, l: bigV.scrollLeft, t: bigV.scrollTop, on: false };
    else if (ids.length === 2) { var a = bp[ids[0]], b = bp[ids[1]]; bpinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: bigS ? bigS.k : 1 }; bpan = null; dmoved = true; }
  });
  bigV.addEventListener('pointermove', function (e) {
    if (!bp[e.pointerId]) return;
    bp[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(bp);
    if (ids.length >= 2 && bpinch) { var a = bp[ids[0]], b = bp[ids[1]]; zoomBig(bpinch.k * Math.hypot(a.x - b.x, a.y - b.y) / bpinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
    if (!bpan) return;
    var dx = e.clientX - bpan.x, dy = e.clientY - bpan.y;
    if (!bpan.on && Math.hypot(dx, dy) > 5) { bpan.on = true; bigV.classList.add('drag'); try { bigV.setPointerCapture(e.pointerId); } catch (err) { /* 잡지 못해도 끌기는 됨 */ } }
    if (bpan.on) { bigV.scrollLeft = bpan.l - dx; bigV.scrollTop = bpan.t - dy; }
  });
  var bup = function (e) {
    if (!bp[e.pointerId]) return;
    delete bp[e.pointerId];
    if ((bpan && bpan.on) || bpinch) { dmoved = true; setTimeout(function () { dmoved = false; }, 0); }
    var ids = Object.keys(bp);
    if (!ids.length) { bpan = null; bpinch = null; bigV.classList.remove('drag'); }
    else if (ids.length === 1) { bpinch = null; bpan = { x: bp[ids[0]].x, y: bp[ids[0]].y, l: bigV.scrollLeft, t: bigV.scrollTop, on: true }; }
  };
  bigV.addEventListener('pointerup', bup);
  bigV.addEventListener('pointercancel', bup);
  bigV.addEventListener('wheel', function (e) {
    if (!(e.ctrlKey || e.metaKey) || !bigS) return; // 그냥 바퀴는 그림 칸을 굴린다
    e.preventDefault();
    zoomBig(bigS.k * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
  }, { passive: false });
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var j = e.target.closest('.dv .jump');
    if (j) { if (!dmoved) jump(Number(j.dataset.jb)); return; }
    if (e.target.closest('#dv')) openBig('dv');
  });
  marks.addEventListener('click', function (e) { var t = e.target.closest('.mark'); if (t) go({ g: Number(t.dataset.i), b: null }); });
  var bHelp = $('#b-help');
  function setHelp(on) { help.hidden = !on; bHelp.setAttribute('aria-expanded', on ? 'true' : 'false'); }
  bHelp.addEventListener('click', function () { setHelp(help.hidden); });
  $('#b-fit').addEventListener('click', fit);
  $('#b-in').addEventListener('click', function () { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.25); });
  $('#b-out').addEventListener('click', function () { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 0.8); });

  // ---- 사람이 판을 옮기는 길: 끌기 · 두 손가락 · 바퀴 · 자판
  var pts = {}, start = null;
  var local = function (e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  stage.addEventListener('pointerdown', function (e) {
    if (mode !== 'board' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pts[e.pointerId] = local(e);
    var ids = Object.keys(pts);
    dragged = false;
    if (ids.length === 1) start = { p: pts[e.pointerId], x: view.x, y: view.y, on: false };
    else if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; start = { d: Math.hypot(a.x - b.x, a.y - b.y), on: true }; }
  });
  stage.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId] || !start) return;
    var p = local(e), ids = Object.keys(pts);
    if (ids.length === 1) {
      var dx = p.x - start.p.x, dy = p.y - start.p.y;
      if (!start.on && Math.hypot(dx, dy) > 5) { start.on = true; dragged = true; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (err) { /* 잡지 못해도 끌기는 됨 */ } }
      if (start.on) { view = { x: r2(start.x + dx), y: r2(start.y + dy), k: view.k }; apply(); }
    } else if (ids.length === 2 && start.d) {
      pts[e.pointerId] = p;
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      dragged = true;
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / start.d);
      start.d = d;
    }
  });
  var up = function (e) { delete pts[e.pointerId]; if (!Object.keys(pts).length) { start = null; stage.classList.remove('drag'); setTimeout(function () { dragged = false; }, 0); } };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', function (e) {
    if (mode !== 'board') return;
    e.preventDefault();
    var p = local(e);
    if (e.ctrlKey || e.metaKey) zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.01)); else pan(-e.deltaX, -e.deltaY);
  }, { passive: false });
  addEventListener('keydown', function (e) {
    if (bigOn) {
      var bk = e.key;
      if (bk === 'Escape') closeBig();
      else if ((bk === 'Enter' || bk === ' ') && e.target.classList && e.target.classList.contains('jump')) { e.preventDefault(); jump(Number(e.target.dataset.jb)); }
      else if (e.altKey || e.ctrlKey || e.metaKey) return;
      else if (bk === '+' || bk === '=') { e.preventDefault(); bigIn(); }
      else if (bk === '-') { e.preventDefault(); bigOut(); }
      else if (bk === '0') { e.preventDefault(); bigFit(); }
      else if (bk === 'ArrowLeft' || bk === 'ArrowRight' || bk === 'ArrowUp' || bk === 'ArrowDown') { e.preventDefault(); bigV.scrollLeft += bk === 'ArrowLeft' ? -80 : bk === 'ArrowRight' ? 80 : 0; bigV.scrollTop += bk === 'ArrowUp' ? -80 : bk === 'ArrowDown' ? 80 : 0; }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'dv') { e.preventDefault(); openBig('dv'); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('jump')) { e.preventDefault(); jump(Number(e.target.dataset.jb)); return; }
    if (e.key === 'Escape') { if (!help.hidden) { setHelp(false); bHelp.focus({ preventScroll: true }); } else if (cur.g != null) back(); return; }
    if (mode !== 'board' || e.altKey || e.ctrlKey || e.metaKey || (e.target.closest && e.target.closest('#panel'))) return;
    var step = 80, k = e.key;
    if (k === 'ArrowLeft') pan(step, 0); else if (k === 'ArrowRight') pan(-step, 0); else if (k === 'ArrowUp') pan(0, step); else if (k === 'ArrowDown') pan(0, -step);
    else if (k === '+' || k === '=') zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.25); else if (k === '-') zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 0.8); else if (k === '0') fit(); else return;
    e.preventDefault();
  });

  // ---- 창 크기 · 스크롤: 꼴(판 / 흐름)이 바뀔 때만 다시 놓는다. 같은 꼴 안에서는 판을 건드리지 않는다.
  function setMode() {
    var m = wantMode();
    if (m === mode) return false;
    mode = m;
    body.className = m + (cur.g != null ? ' sel' : '');
    [].forEach.call(doc.querySelectorAll('#help .pan'), function (el) { el.hidden = m !== 'board'; });
    layout();
    if (m === 'board') fit();
    return true;
  }
  addEventListener('resize', function () { var changed = setMode(); if (cur.g != null) { if (changed || (innerWidth < 700) !== (side === 'top' || side === 'bottom')) place(); sizeDia(); } if (bigOn && bigS) reBig(); helpFit(); drawMarks(); });
  addEventListener('scroll', drawMarks, { passive: true });

  // 쓰는 법의 그림 줄은 화면에 맞는 것 하나만 보인다
  function helpFit() { var t = small(); [].forEach.call(doc.querySelectorAll('#help .roomy'), function (el) { el.hidden = t; }); [].forEach.call(doc.querySelectorAll('#help .tight'), function (el) { el.hidden = !t; }); }
  setMode(); helpFit();
  var first = fromHash();
  ready(first.g).then(function () {
    cur = found(first);
    try { history.replaceState({ s: ser(cur), n: 0 }, '', location.hash || '#'); } catch (e) { hist = false; }
    render(false);
    bigFirst(); // 폰에서 블록 주소로 들어와도 누를 때와 같다: 크게 보기부터, 닫으면 그 블록의 칸
  });

  // 시험과 틀이 읽는 값: 판의 자리 · 배율 · 스크롤 · 고른 것
  root.ArchiGlance.state = function () { return { mode: mode, x: view.x, y: view.y, k: view.k, sx: scrollX, sy: scrollY, sl: stage.scrollLeft, st: stage.scrollTop, wl: world.scrollLeft, wt: world.scrollTop, pick: cur.g == null ? null : { chunk: C[cur.g].name, block: cur.b == null ? null : B[cur.b].short }, steps: past.length, side: panel.hidden ? '' : side, big: bigOn, bigZoom: bigS ? { k: bigS.k, k0: bigS.k0, k14: bigS.k14, max: bigS.max, l: bigV.scrollLeft, t: bigV.scrollTop, whole: bigS.whole.k } : null, fetched: Object.keys(took) }; };
}
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
