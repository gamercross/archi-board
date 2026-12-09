/*! archi-board engine v2 (skeleton) — shell. MIT License
 * Step bar + canvas + side panel around an unchanged v1 board.
 * The board page is opened in a frame (same origin), its window.BOARD is read for the step table, and its window.ArchiBoard draws every board model.
 * Diagrams and lists are drawn in the shell's own pane (diagrams by engine/v1/diagram.js).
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
    noBoard: '열 보드가 없습니다', noBoardHelp: '주소에 보드 쪽을 붙여 엽니다.', cross: '보드를 읽지 못했습니다', crossHelp: '보드 쪽이 이 쪽과 같은 곳(같은 서버)에 있어야 합니다. 파일을 바로 열었다면 작은 서버로 여세요.',
    boardOnly: '이 보드에는 보여 줄 단계가 없습니다.', reqT: '요구 번호', reqL: '번호를 누르면 따라가기가 켜진다.', ucT: '유즈케이스', ucL: '누가 와서 무엇을 하나. 누르면 순서도로 따라간다.',
    impT: '바뀌면 다시 볼 곳', impL: '시작점을 누르면 보드에서 이어진 곳이 밝아진다.', boxT: '보드의 상자', boxL: '이 단계의 그림이나 창은 아직 없고, 이 층의 상자만 있다.',
    diaFail: '이 그림을 그리지 못했습니다', st: {done: '있음', part: '일부', todo: '없음', cand: '후보', gone: '뺌'}},
  en: {prev: 'Previous step', next: 'Next step', steps: 'Reading order', models: 'Models in this step', follow: 'Follow a requirement number', followHelp: 'Pick a number: models it reaches get a tag, and the places it reaches are listed in order below.',
    reaches: n => `Reaches ${n} places`, none: 'This board has no requirement numbers.', off: 'Stop following', open: 'Open on the board', loading: 'Opening the board…',
    noBoard: 'No board to open', noBoardHelp: 'Add the board page to the address.', cross: 'Could not read the board', crossHelp: 'The board page must be on the same server as this page. If you opened a file directly, use a small local server.',
    boardOnly: 'This board has no steps to show.', reqT: 'Requirement numbers', reqL: 'Press a number to follow it.', ucT: 'Use cases', ucL: 'Who comes and what they do. Press one to follow its flowchart.',
    impT: 'If this changes', impL: 'Press a starting point to light what it reaches on the board.', boxT: 'Boxes on the board', boxL: 'This step has no picture or frame yet, only boxes of its layer.',
    diaFail: 'Could not draw this diagram', st: {done: 'done', part: 'partly', todo: 'not yet', cand: 'candidate', gone: 'dropped'}}
};
const ICON = {prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>'};

const q = new URLSearchParams(location.search);
let lang = q.get('lang') === 'en' ? 'en' : 'ko', t = TEXT[lang];
let B = null, AB = null, PLAN = [], REQS = {}, st = {s: '', m: '', on: ''};
const frame = $('#board'), pane = $('#pane');

function message(h, p) { frame.hidden = true; pane.hidden = false; pane.innerHTML = `<div class="msg" role="status"><h2>${esc(h)}</h2><p>${p}</p></div>`; }

// ── open the board page in the frame ──
const raw = q.get('board');
if (!raw) { message(TEXT.ko.noBoard, `${esc(TEXT.ko.noBoardHelp)} <code>?board=…</code><br><a href="?board=../../examples/memo/index.html">메모 앱 보드로 열어 보기 · Open the memo example</a>`); return; }
const url = new URL(raw, location.href); url.searchParams.delete('engine'); url.hash = '';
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
  $('#rail').innerHTML = PLAN.map(s => `<li><button class="st" type="button" data-s="${esc(s.id)}" style="--lc:var(--l-${esc(s.layer)})"><span class="st-n">${s.n}</span><span class="st-l">${esc(s.title)}</span><span class="st-hit" hidden></span></button></li>`).join('');
  go(R.parse(location.hash), 'replace');
  addEventListener('popstate', () => go(R.parse(location.hash), 'none'));
  addEventListener('hashchange', () => go(R.parse(location.hash), 'none'));
}

// ── one way to change what is shown: go(state). push = a new history entry (back returns here), replace = fix the current one, none = already in the address ──
function go(next, how = 'push') {
  const was = st; st = R.fit(next, PLAN, REQS);
  const h = R.format(st);
  if (how !== 'none' && h !== location.hash) { try { history[how === 'push' && !R.same(was, {s: '', m: '', on: ''}) ? 'pushState' : 'replaceState'](null, '', location.pathname + location.search + h); } catch (e) { /* framed pages that cannot write history still work, without back */ } }
  render(was);
}
const stepOf = id => PLAN.find(s => s.id === id);
const modelOf = () => { const s = stepOf(st.s); return s && s.models.find(m => m.key === st.m); };

function render(was) {
  const s = stepOf(st.s), m = modelOf(), hit = st.on ? REQS[st.on] : null;
  // step bar
  document.querySelectorAll('.st').forEach(b => { const on = b.dataset.s === st.s; if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    const p = stepOf(b.dataset.s); b.querySelector('.st-hit').hidden = !(hit && p.models.some(x => hit.keys.includes(x.key)));
    b.setAttribute('aria-label', `${p.n}. ${p.title} — ${p.q}`); });
  const cur = document.querySelector('.st[aria-current]'); if (cur && (!was || was.s !== st.s)) cur.scrollIntoView({block: 'nearest', inline: 'nearest'});
  $('#atN').textContent = `${s.n} / ${s.of} · ${s.title}`;
  $('#bPrev').disabled = s.n <= 1; $('#bNext').disabled = s.n >= s.of;
  document.title = `${B.title || 'archi-board'} · ${s.n}/${s.of} ${s.title}`;
  side(s, m, hit);
  canvas(m, was);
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

function canvas(m, was) {
  const how = A.show(m, {on: st.on, reqs: REQS, board: B});
  const changed = !was || was.m !== st.m || was.on !== st.on || was.s !== st.s;
  if (how.where === 'board') { pane.hidden = true; frame.hidden = false; if (changed) run(how.calls); return; }
  frame.hidden = true; pane.hidden = false;
  if (!changed && pane.dataset.m === st.m) return;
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
    pane.innerHTML = list(t.ucT, t.ucL, (B.usecases || []).filter(u => u && u.id).map(u => `<li><button class="row" type="button" data-uc="${esc(u.id)}"><span class="no">${esc(u.s || '')}</span><span><b>${esc(u.t || u.id)}</b><small>${esc((u.lanes || []).map(k => LN[k] ? LN[k][0] : k).join(' · '))}</small></span><span class="cnt">${(u.steps || []).length}</span></button></li>`));
  } else if (how.pane === 'impact' || how.pane === 'boxes') {
    const ids = m.ids || [];
    pane.innerHTML = list(how.pane === 'impact' ? t.impT : t.boxT, how.pane === 'impact' ? t.impL : t.boxL, ids.map(id => { const e = byId[id] || {}; const lit = hit && hit.boxes.includes(id);
      return `<li><button class="row" type="button" data-box="${esc(id)}"${lit ? ' aria-pressed="true"' : ''}><span class="no">${esc(e.no || '')}</span><span><b>${esc(e.n || id)}</b><small>${esc(e.d || '')}</small></span><span class="cnt">${esc(t.open)}</span></button></li>`; }));
  }
  pane.scrollTop = 0;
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
  else if (box) { const how = A.item(modelOf(), box.dataset.box, B); pane.hidden = true; frame.hidden = false; run(how.calls); frame.focus(); } // the list is gone — keep focus on what is now shown
});
})();
