/*! archi-board engine v2 (skeleton) — shell. MIT License
 * Step bar + canvas + side panel around a v1 board.
 * The board page is opened in a frame (same origin), its window.BOARD is read for the step table, and its window.ArchiBoard draws every board model.
 * Diagrams and lists are drawn in the shell's own pane (diagrams by engine/v1/diagram.js).
 * One set of buttons: the shell asks the board to hide its corners (ArchiBoard.chrome(false)) and shows the step bar and the canvas tools instead.
 * One history: the shell owns it. Steps taken inside the board come through ArchiBoard.path() and ride behind the shell's address (&in=go:<box>),
 * so the back button undoes the steps inside the board first, then the model, then the step.
 * Open:  engine/v2/index.html?board=<board page>   — or add ?engine=2 to a board page that loads engine/v2/switch.js.
 */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const S = window.ArchiSteps, R = window.ArchiRoute, A = window.ArchiAdapters;
const TEXT = {
  ko: {prev: '앞 단계', next: '다음 단계', steps: '보여 주는 차례', models: '이 단계의 모델', follow: '요구 번호 따라가기', followHelp: '번호를 고르면 그 번호가 닿는 모델에 표가 붙고, 아래에 닿는 곳이 차례로 나온다.',
    reaches: n => `${n}곳에 닿는다`, none: '이 보드에는 요구 번호가 없다.', off: '따라가기 끄기', open: '보드에서 열기', loading: '보드를 여는 중…',
    sameSite: '이 사이트의 보드만 열 수 있어 본보기 보드를 열었습니다.', noBoard: '열 보드가 없습니다', noBoardHelp: '주소에 보드 쪽을 붙여 엽니다.', cross: '보드를 읽지 못했습니다', crossHelp: '보드 쪽이 이 쪽과 같은 곳(같은 서버)에 있어야 합니다. 파일을 바로 열었다면 작은 서버로 여세요.',
    boardOnly: '이 보드에는 보여 줄 단계가 없습니다.', reqT: '요구 번호', reqL: '번호를 누르면 따라가기가 켜진다.', ucT: '유즈케이스', ucL: '누가 와서 무엇을 하나. 누르면 순서도로 따라간다.',
    impT: '바뀌면 다시 볼 곳', impL: '시작점을 누르면 보드에서 이어진 곳이 밝아진다.', boxT: '보드의 상자', boxL: '이 단계의 그림이나 창은 아직 없고, 이 층의 상자만 있다.',
    diaFail: '이 그림을 그리지 못했습니다', st: {done: '있음', part: '일부', todo: '없음', cand: '후보', gone: '뺌'},
    views: '보기 고르기', v: {daily: '주인', work: '일꾼', first: '처음 보는 사람'}, notYet: '아직', soon: '아직 없는 보기입니다. 지금은 처음 보는 사람 보기만 있습니다.',
    tools: '그림판 도구', zin: '확대', zout: '축소', fit: '처음 모습으로 맞춤', full: '전체 화면', unfull: '전체 화면 끝내기'},
  en: {prev: 'Previous step', next: 'Next step', steps: 'Reading order', models: 'Models in this step', follow: 'Follow a requirement number', followHelp: 'Pick a number: models it reaches get a tag, and the places it reaches are listed in order below.',
    reaches: n => `Reaches ${n} places`, none: 'This board has no requirement numbers.', off: 'Stop following', open: 'Open on the board', loading: 'Opening the board…',
    sameSite: 'Only boards on this site open here, so this is the example board.', noBoard: 'No board to open', noBoardHelp: 'Add the board page to the address.', cross: 'Could not read the board', crossHelp: 'The board page must be on the same server as this page. If you opened a file directly, use a small local server.',
    boardOnly: 'This board has no steps to show.', reqT: 'Requirement numbers', reqL: 'Press a number to follow it.', ucT: 'Use cases', ucL: 'Who comes and what they do. Press one to follow its flowchart.',
    impT: 'If this changes', impL: 'Press a starting point to light what it reaches on the board.', boxT: 'Boxes on the board', boxL: 'This step has no picture or frame yet, only boxes of its layer.',
    diaFail: 'Could not draw this diagram', st: {done: 'done', part: 'partly', todo: 'not yet', cand: 'candidate', gone: 'dropped'},
    views: 'Choose a view', v: {daily: 'Owner', work: 'Agent', first: 'Newcomer'}, notYet: 'soon', soon: 'This view is not built yet. Only the newcomer view exists so far.',
    tools: 'Canvas tools', zin: 'Zoom in', zout: 'Zoom out', fit: 'Fit, as first opened', full: 'Full screen', unfull: 'Leave full screen'}
};
const ICON = {prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
  zout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>', zin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
  fit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6"/></svg>', unfull: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11h-5V6M13 11l6-6M6 13h5v5M11 13l-6 6"/></svg>',
  view: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>'};
// Who is looking. A place for three views; only the newcomer's (the steps) exists so far — the other two are shown and say so.
const VIEWS = ['daily', 'work', 'first'], VIEW = 'first';

const q = new URLSearchParams(location.search);
let lang = q.get('lang') === 'en' ? 'en' : 'ko', t = TEXT[lang];
let B = null, AB = null, NAV = null, PLAN = [], REQS = {}, st = {s: '', m: '', on: '', in: ''}, at = '', sayT = 0;
const frame = $('#board'), pane = $('#pane'), shell = $('#v2'), tools = $('#tools');
const say = text => { const p = $('#say'); p.textContent = text; clearTimeout(sayT); sayT = setTimeout(() => { p.textContent = ''; }, 2400); }; // one place for short feedback: seen and read out
const put = (how, state, h) => { try { history[how](state, '', location.pathname + location.search + h); } catch (e) { /* framed pages that cannot write history still work, without back */ } at = location.hash; };

function message(h, p) { frame.hidden = true; pane.hidden = false; pane.innerHTML = `<div class="msg" role="status"><h2>${esc(h)}</h2><p>${p}</p></div>`; }

// ── open the board page in the frame ──
const raw = q.get('board');
if (!raw) { message(TEXT.ko.noBoard, `${esc(TEXT.ko.noBoardHelp)} <code>?board=…</code><br><a href="?board=../../examples/memo/index.html">메모 앱 보드로 열어 보기 · Open the memo example</a>`); return; }
// Only a board page of this same site opens here: it runs as part of this page. The address is resolved first, then judged by its protocol and origin.
let url = null, refused = false; try { url = new URL(raw, location.href); } catch (e) { /* not an address */ }
if (!url || !/^https?:$/.test(url.protocol) || url.origin !== location.origin) { url = new URL('../../examples/memo/index.html', location.href); refused = true; }
url.searchParams.delete('engine'); url.hash = '';
if (q.get('lang')) url.searchParams.set('lang', q.get('lang'));
message(TEXT[lang].loading, '');
frame.addEventListener('load', () => {
  const t0 = Date.now();
  const wait = () => {
    let w = null; try { w = frame.contentWindow; void w.document; } catch (e) { w = null; }
    if (!w) return message(t.cross, esc(t.crossHelp));
    if (w.ArchiBoard && w.BOARD) return start(w);
    if (Date.now() - t0 > 15000) return message(t.cross, esc(t.crossHelp));
    setTimeout(wait, 60);
  };
  wait();
}, {once: true});
frame.src = url.href;

function start(w) {
  if (refused) say(t.sameSite);
  B = w.BOARD; AB = w.ArchiBoard;
  pane.innerHTML = ''; delete pane.dataset.m;
  if (!q.get('lang') && (AB.lang === 'en' || B.lang === 'en')) { lang = 'en'; t = TEXT.en; }
  document.documentElement.lang = lang;
  PLAN = S.plan(B, {lang}); REQS = S.reqIndex(B);
  if (!PLAN.length) return message(t.boardOnly, '');
  $('#sbT').textContent = B.title || '';
  $('#railNav').setAttribute('aria-label', t.steps); frame.title = B.title || 'board';
  $('#bPrev').setAttribute('aria-label', t.prev); $('#bPrev').title = t.prev + ' (Shift + ←)'; $('#bPrev').innerHTML = ICON.prev;
  $('#bNext').setAttribute('aria-label', t.next); $('#bNext').title = t.next + ' (Shift + →)'; $('#bNext').innerHTML = ICON.next;
  // who is looking — three places, one built
  $('#vw').hidden = false; $('#vwL').setAttribute('aria-label', t.views); $('#vwNote').textContent = t.soon;
  $('#vwNow').innerHTML = ICON.view; $('#vwNow').setAttribute('aria-label', `${t.views} · ${t.v[VIEW]}`); $('#vwNow').title = t.views;
  $('#vwL').innerHTML = VIEWS.map(v => `<button class="vb" type="button" data-v="${v}" aria-pressed="${v === VIEW}"${v === VIEW ? '' : ` aria-disabled="true" aria-describedby="vwNote" title="${esc(t.soon)}"`}>${esc(t.v[v])}${v === VIEW ? '' : `<small>${esc(t.notYet)}</small>`}</button>`).join('');
  // canvas tools — the only zoom · fit · full screen buttons on the page
  tools.hidden = false; tools.setAttribute('aria-label', t.tools);
  [['zOut', 'zout'], ['zIn', 'zin'], ['bFit', 'fit']].forEach(([id, k]) => { $('#' + id).innerHTML = ICON[k]; $('#' + id).setAttribute('aria-label', t[k]); $('#' + id).title = t[k]; });
  full(false);
  // one set of buttons, one history: the board hides its corners and hands every step taken inside it to the shell (a board on an older engine keeps both, as before)
  if (typeof AB.chrome === 'function') AB.chrome(false);
  if (typeof AB.path === 'function') NAV = AB.path({
    write(s, how, hash) { // the board took a step (push) or moved within one (replace): it rides behind the shell's address
      if (frame.hidden) return;
      st = Object.assign({}, st, {in: R.inner(hash)});
      const h = R.format(st); put(how === 'push' ? 'pushState' : 'replaceState', {abNav: s, at: h}, h);
    },
    go(d) { history.go(d); }
  });
  if (NAV) w.addEventListener('keydown', ev => { // inside the board the same keys step through the reading order, not through v1 frames
    if (ev.altKey || ev.metaKey || ev.ctrlKey || ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable]')) return;
    const d = ev.shiftKey && ev.key === 'ArrowLeft' || !ev.shiftKey && ev.key === 'PageUp' ? -1 : ev.shiftKey && ev.key === 'ArrowRight' || !ev.shiftKey && ev.key === 'PageDown' ? 1 : 0;
    if (d) { ev.preventDefault(); ev.stopImmediatePropagation(); setTimeout(() => step(d)); } // after the key: the board counts what happens during a key press as a step of its own
  }, true);
  $('#rail').innerHTML = PLAN.map(s => `<li><button class="st" type="button" data-s="${esc(s.id)}" style="--lc:var(--l-${esc(s.layer)})"><span class="st-n">${s.n}</span><span class="st-l">${esc(s.title)}</span><span class="st-hit" hidden></span></button></li>`).join('');
  go(R.parse(location.hash), 'land');
  addEventListener('popstate', () => go(R.parse(location.hash), 'land'));
  addEventListener('hashchange', () => { if (location.hash !== at) go(R.parse(location.hash), 'land'); }); // an address typed or pasted in; back · forward already came through popstate
}

// ── one way to change what is shown: go(state). push = the reader chose it here (a new history entry — back returns), land = the address already says it (first load · back · forward · a typed address) ──
function go(next, how = 'push') {
  const was = st; st = R.fit(next, PLAN, REQS);
  const h = R.format(st);
  if (h !== location.hash) put(how === 'push' && was.s ? 'pushState' : 'replaceState', null, h); // land: the address did not fit this board — set it right
  else if (how === 'push' && history.state) put('replaceState', null, h);                         // chosen again: the model as first opened, not a step kept inside it
  at = location.hash;
  render(was, how);
}
const stepOf = id => PLAN.find(s => s.id === id);
const modelOf = () => { const s = stepOf(st.s); return s && s.models.find(m => m.key === st.m); };

function render(was, how) {
  const s = stepOf(st.s), m = modelOf(), hit = st.on ? REQS[st.on] : null;
  // step bar
  document.querySelectorAll('.st').forEach(b => { const on = b.dataset.s === st.s; if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    const p = stepOf(b.dataset.s); b.querySelector('.st-hit').hidden = !(hit && p.models.some(x => hit.keys.includes(x.key)));
    b.setAttribute('aria-label', `${p.n}. ${p.title} — ${p.q}`); });
  const cur = document.querySelector('.st[aria-current]'); if (cur && (!was || was.s !== st.s)) cur.scrollIntoView({block: 'nearest', inline: 'nearest'});
  $('#atN').innerHTML = `${s.n} / ${s.of}<span class="at-l"> · ${esc(s.title)}</span>`;
  $('#bPrev').disabled = s.n <= 1; $('#bNext').disabled = s.n >= s.of;
  document.title = `${B.title || 'archi-board'} · ${s.n}/${s.of} ${s.title}`;
  side(s, m, hit);
  canvas(m, was, how);
}

function side(s, m, hit) {
  const tag = x => hit && hit.keys.includes(x.key) ? `<span class="tag">${esc(st.on)}</span>` : '';
  let h = `<h2 class="sp-q" id="spQ">${esc(s.q)}</h2><p class="sp-k">${s.n} / ${s.of} · ${esc(s.title)}</p>`;
  h += `<h3 id="mlH">${esc(t.models)}</h3><ul class="ml" aria-labelledby="mlH">` + s.models.map(x => `<li><button class="mb" type="button" data-m="${esc(x.key)}"${x.key === st.m ? ' aria-current="true"' : ''}><span><b>${esc(x.label)}</b>${x.sub && x.sub !== x.label ? `<small>${esc(x.sub)}</small>` : ""}</span>${tag(x)}</button></li>`).join('') + '</ul>';
  const nos = Object.keys(REQS);
  h += `<h3 id="rqH">${esc(t.follow)}</h3>`;
  if (!nos.length) h += `<p class="sp-k">${esc(t.none)}</p>`;
  else {
    h += `<div class="chips" role="group" aria-labelledby="rqH">` + nos.map(no => `<button class="chip" type="button" data-on="${esc(no)}" aria-pressed="${no === st.on}" title="${esc(REQS[no].name)}">${esc(no)}</button>`).join('') + '</div>';
    if (hit) {
      let k = 0; const rows = PLAN.flatMap(p => p.models.filter(x => hit.keys.includes(x.key)).map(x => `<li><button type="button" data-go="${esc(p.id)}" data-m="${esc(x.key)}"${p.id === st.s && x.key === st.m ? ' aria-current="true"' : ''}><i>${++k}</i><span>${esc(p.title)} · ${esc(x.label)}</span></button></li>`));
      h += `<div class="thread"><p><b>${esc(st.on)}</b> ${esc(hit.name)} — ${esc(t.reaches(rows.length))}</p><ol>${rows.join('')}</ol></div>`;
    } else h += `<p class="sp-k" style="margin-top:8px">${esc(t.followHelp)}</p>`;
  }
  $('#side').innerHTML = h;
}

function run(calls) { (calls || []).forEach(([name, ...args]) => { try { if (AB && typeof AB[name] === 'function') AB[name](...args); } catch (e) { console.warn('[archi-board v2]', name, e); } }); }

// What the canvas shows is the model as first opened (its adapter), then — when the address carries one — the step taken inside the board.
function canvas(m, was, land) {
  const how = A.show(m, {on: st.on, reqs: REQS, board: B});
  const moved = !was || was.m !== st.m || was.on !== st.on || was.s !== st.s; // another model, or another number followed
  const hs = land === 'land' && NAV ? history.state : null, kept = hs && hs.abNav && hs.abNav.i > 0 && hs.at === R.format(st) ? hs.abNav : null; // a step the board handed over earlier (back · forward · reload)
  const inside = !!(kept || st.in && NAV);
  if (st.in && !NAV) { st.in = ''; put('replaceState', null, R.format(st)); }   // a board that cannot take steps from the shell
  if (NAV && (moved || !inside)) NAV.home();                                     // the path inside the board starts over with the model
  if (how.where === 'board' || inside) {
    const lost = pane.contains(document.activeElement); // the list is about to go — keep focus on what is shown
    pane.hidden = true; frame.hidden = false;
    if (how.where === 'board' && (moved || !inside)) run(how.calls);
    if (kept) NAV.show(kept);
    else if (inside) { const h = R.hash(st.in); st.in = ''; put('replaceState', null, R.format(st)); NAV.open(h); } // a sent address: this entry is the model, the step inside is one more — back returns to the model
    if (lost) frame.focus();
    return sync();
  }
  const back = !frame.hidden && document.activeElement === frame;
  frame.hidden = true; pane.hidden = false; sync();
  if (back) pane.focus({preventScroll: true}); // came back from the board to this list
  if (!moved && pane.dataset.m === st.m) return;
  pane.dataset.m = st.m;
  const hit = st.on ? REQS[st.on] : null;
  const E = S.elements(B), byId = Object.fromEntries(E.map(e => [e.id, e]));
  const list = (title, lede, rows) => `<h2>${esc(title)}</h2><p class="lede">${esc(lede)}</p><ul class="list">${rows.join('')}</ul>`;
  if (how.pane === 'dia') {
    const D = B.diagrams || {}, spec = Array.isArray(D) ? D.find(d => d.id === m.id) : D[m.id];
    let svg = '';
    try { svg = window.ArchiDiagram ? window.ArchiDiagram.svg(Object.assign({id: m.id}, spec), {board: B, lang, hl: how.hl && how.hl.length ? how.hl : undefined}) : ''; } catch (e) { svg = ''; }
    pane.innerHTML = `<h2>${esc(m.label)}</h2><p class="lede">${esc(m.sub)}</p>` + (svg ? `<figure class="dia" role="img" aria-label="${esc(m.label)}">${svg}</figure>` : `<p>${esc(t.diaFail)}</p>`);
  } else if (how.pane === 'reqs') {
    pane.innerHTML = list(t.reqT, t.reqL, Object.keys(REQS).map(no => { const r = REQS[no]; return `<li><button class="row" type="button" data-on="${esc(no)}" aria-pressed="${no === st.on}"><span class="no">${esc(no)}</span><span><b>${esc(r.name)}</b><small>${esc(t.st[r.s] || '')}</small></span><span class="cnt">${esc(t.reaches(r.keys.length))}</span></button></li>`; }));
  } else if (how.pane === 'ucs') {
    const LN = B.lanes || {};
    pane.innerHTML = list(t.ucT, t.ucL, (B.usecases || []).filter(u => u && u.id).map(u => `<li><button class="row" type="button" data-uc="${esc(u.id)}"><span class="no">${esc(u.s || '')}</span><span><b>${esc(u.t || u.id)}</b><small>${esc((u.lanes || []).map(k => LN[k] ? LN[k][0] : k).join(' · '))}</small></span><span class="cnt">${Array.isArray(u.steps) ? u.steps.length : 0}</span></button></li>`));
  } else if (how.pane === 'impact' || how.pane === 'boxes') {
    const ids = m.ids || [];
    pane.innerHTML = list(how.pane === 'impact' ? t.impT : t.boxT, how.pane === 'impact' ? t.impL : t.boxL, ids.map(id => { const e = byId[id] || {}; const lit = hit && hit.boxes.includes(id);
      return `<li><button class="row" type="button" data-box="${esc(id)}"${lit ? ' aria-pressed="true"' : ''}><span class="no">${esc(e.no || '')}</span><span><b>${esc(e.n || id)}</b><small>${esc(e.d || '')}</small></span><span class="cnt">${esc(t.open)}</span></button></li>`; }));
  }
  pane.scrollTop = 0; sync();
}

// ── canvas tools: zoom · fit · full screen. The board is zoomed by the board itself, a diagram by the pane; a list has nothing to zoom ──
function sync() {
  const dia = frame.hidden && !!pane.querySelector('.dia'), can = frame.hidden ? dia : !!(AB && typeof AB.zoom === 'function');
  tools.hidden = !frame.hidden && !(AB && typeof AB.chrome === 'function'); // a board on an older engine keeps its own corners — the shell's tools stay out of their way
  $('#zIn').disabled = $('#zOut').disabled = !can; $('#bFit').disabled = frame.hidden && !dia;
}
function zoom(d) { // d: 1 in · -1 out · 0 back to the fitted size
  if (!frame.hidden) return say(AB.zoom(d > 0 ? 1.35 : 1 / 1.35) + '%');
  const svg = pane.querySelector('.dia svg'); if (!svg) return;
  if (!svg.dataset.w) svg.dataset.w = svg.getBoundingClientRect().width; // its width when fitted to the pane — the diagram grows from there and the pane scrolls
  const z = d ? Math.min(4, Math.max(.5, (+svg.dataset.z || 1) * (d > 0 ? 1.25 : .8))) : 1;
  svg.dataset.z = z; svg.style.width = z === 1 ? '' : Math.round(svg.dataset.w * z) + 'px'; svg.parentNode.classList.toggle('z', z !== 1);
  if (z === 1) { delete svg.dataset.w; pane.scrollTo(0, 0); }
  say(Math.round(z * 100) + '%');
}
function fit() {
  if (frame.hidden) return zoom(0);
  go({s: st.s, m: st.m, on: st.on}); // the model as first opened — a step taken inside it stays one "back" away
}
function full(on) {
  shell.classList.toggle('full', on);
  const b = $('#bFull'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = ICON[on ? 'unfull' : 'full']; b.setAttribute('aria-label', t.full); b.title = on ? t.unfull : t.full;
  const el = document.documentElement; // the canvas takes the side panel's room; where the browser allows it the page also fills the screen. The step bar stays
  try { if (on && el.requestFullscreen && !document.fullscreenElement) { const p = el.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* the wider canvas alone still works */ }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && shell.classList.contains('full')) full(false); });
$('#zIn').addEventListener('click', () => zoom(1));
$('#zOut').addEventListener('click', () => zoom(-1));
$('#bFit').addEventListener('click', fit);
$('#bFull').addEventListener('click', () => full(!shell.classList.contains('full')));

// ── who is looking: the other two views are places only — pressing one says so ──
{
  const vw = $('#vw'), now = $('#vwNow'), shut = () => { vw.classList.remove('open'); now.setAttribute('aria-expanded', 'false'); };
  now.addEventListener('click', () => { const on = !vw.classList.contains('open'); vw.classList.toggle('open', on); now.setAttribute('aria-expanded', String(on)); if (on) { const b = vw.querySelector('.vb[aria-pressed="true"]'); if (b) b.focus(); } });
  $('#vwL').addEventListener('click', ev => { const b = ev.target.closest('.vb'); if (!b) return; if (b.getAttribute('aria-disabled') === 'true') return say(t.soon); const open = vw.classList.contains('open'); shut(); if (open) now.focus(); });
  document.addEventListener('pointerdown', ev => { if (vw.classList.contains('open') && !vw.contains(ev.target)) shut(); }, true);
  addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    if (vw.classList.contains('open')) { shut(); now.focus(); }
    else if (shell.classList.contains('full') && !document.fullscreenElement) full(false); // where the page could not fill the screen, Esc still leaves the wide canvas
  });
}

// ── input ──
$('#rail').addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (b) go({s: b.dataset.s, m: '', on: st.on}); });
const step = d => { const s = stepOf(st.s), n = s && PLAN[s.n - 1 + d]; if (n) go({s: n.id, m: '', on: st.on}); };
$('#bPrev').addEventListener('click', () => step(-1));
$('#bNext').addEventListener('click', () => step(1));
addEventListener('keydown', ev => {
  if (!ev.shiftKey || ev.altKey || ev.metaKey || ev.ctrlKey || ev.target.closest('input,textarea,select,[contenteditable]')) return;
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { ev.preventDefault(); step(ev.key === 'ArrowLeft' ? -1 : 1); }
});
$('#side').addEventListener('click', ev => {
  const m = ev.target.closest('.mb[data-m]'), on = ev.target.closest('[data-on]'), g = ev.target.closest('[data-go]');
  if (g) go({s: g.dataset.go, m: g.dataset.m, on: st.on});
  else if (m) go({s: st.s, m: m.dataset.m, on: st.on});
  else if (on) go({s: st.s, m: st.m, on: on.dataset.on === st.on ? '' : on.dataset.on});
});
pane.addEventListener('click', ev => {
  const on = ev.target.closest('[data-on]'), uc = ev.target.closest('[data-uc]'), box = ev.target.closest('[data-box]');
  if (on) go({s: st.s, m: st.m, on: on.dataset.on === st.on ? '' : on.dataset.on});
  else if (uc) go({s: 'order', m: 'uc:' + uc.dataset.uc, on: st.on});
  else if (box) { // open it on the board: a step inside this model (back returns to the list). The list is gone — keep focus on what is now shown
    const id = box.dataset.box, how = A.item(modelOf(), id, B); pane.hidden = true; frame.hidden = false; sync();
    if (NAV) { run(how.calls.filter(c => c[0] !== 'impact')); NAV.open('#imp=' + encodeURIComponent(id)); } else run(how.calls);
    frame.focus();
  }
});
})();
