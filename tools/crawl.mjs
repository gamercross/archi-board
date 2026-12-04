// 보드의 모든 화면을 열어 보며 화면 글을 모은다 — 브라우저 안에서 도는 함수. tools/test-english.mjs가 쓴다.
// 하는 일: 보는 쪽 둘 × (창 · 상자 · 객체 · 데이터 · 판단 · 유즈케이스 · 이야기 · 흐름 · 따라가기 · 발표 걸음 · 창 고르기 · 더 보기 · 읽는 법 · 크게 보기)를 차례로 열고,
// 옆 칸에 새로 나온 단추도 끝까지 눌러 본다. 열 때마다 visit(이름)을 부른다 — 글을 세거나, 넘친 글을 찾거나, 그대로인지 견주는 일은 부르는 쪽이 정한다.
export async function crawl(visit, opt) {
  const o = Object.assign({parts: true}, opt), AB = window.ArchiBoard, B = window.BOARD, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], tick = () => new Promise(r => setTimeout(r, 0));
  const KEYS = ['go', 'fr', 'uc', 'app', 'scr', 'cd', 'obj', 'ucx', 'dm', 'dmobj', 'dflow', 'ustory', 'ins', 'imp', 'chg', 'in', 'journey', 'img', 'pic', 'objuc'];
  const seen = new Set(), sig = b => { const k = KEYS.find(k => b.dataset[k] !== undefined); return k ? `${k}=${b.dataset[k]}${k === 'img' ? b.dataset.big || '' : k === 'uc' || k === 'pic' ? ':' + (b.dataset.k || $('#pT').textContent) : ''}` : ''; };
  const step = async name => { await tick(); await visit(name); };
  // 옆 칸에 나온 단추 가운데 아직 안 눌러 본 것을 끝까지 따라간다
  const deep = async () => {
    for (let n = 0; n < 3000; n++) {
      const b = $$('#pB button, #pK button, #pB [role="button"]').find(x => { const s = sig(x); return s && !seen.has(s); });
      if (!b) return; const s = sig(b); seen.add(s); b.click(); await step('누름 ' + s);
      if (!$('#lightbox').hidden) $('#lightbox').click();
      if ($('#panel').hidden) { if (!$('#tour').hidden) $('#tClose').click(); return; }
    }
  };
  await step('처음');
  for (const id of ['bMore', 'bPick']) { $('#' + id).click(); await new Promise(r => setTimeout(r, 60)); await step(id === 'bMore' ? '더 보기' : '창 고르기'); $('#' + id).click(); await new Promise(r => setTimeout(r, 60)); }
  $('#bLegend').click(); await step('읽는 법'); $('#lX').click();
  for (const mode of $$('[data-audm]').length ? ['view', 'build'] : ['']) {
    if (mode) AB.setMode(mode); await step('보는 쪽 ' + mode);
    for (const f of B.frames) if (mode !== 'view' || f.layout === 'view' || f.aud === 'view') { AB.openFrame(f.id); await step('창 ' + f.id); await deep(); }
    for (const b of $$('#els .el')) if (mode !== 'view' || b.dataset.aud === 'view') { b.click(); await step('상자 ' + b.textContent.slice(0, 24)); await deep(); }
    if (!$('#bTour').hidden) { $('#bTour').click(); const n = $$('#tD i').length; for (let i = 0; i < n; i++) { await step(`따라가기 ${i + 1}`); $('#tNext').click(); } $('#tPlay').click(); await step('따라가기 저절로'); $('#tPlay').click(); $('#tClose').click(); }
    AB.startPres(); dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyN', key: 'n'}));
    { const n = B.pres && B.pres.length > 1 ? B.pres.length : $$('#els').length && B.frames.length; for (let i = 0; i < n; i++) { await step(`발표 ${i + 1}`); if (o.parts) for (const p of $$('#pB [data-pic]')) { p.click(); await step(`발표 ${i + 1} 그림`); } $('#pNext').click(); } }
    AB.stopPres();
  }
  const O = (B.objectMap || {}).objects || {}, kids = (id, p, path) => [].concat((p || {}).parts || []).filter(x => x && x.id).flatMap(x => [[id, [...path, x.id].join('/')], ...kids(id, x, [...path, x.id])]);
  for (const id in O) { AB.openObj(id); await step('객체 ' + id); await deep(); for (const [a, p] of kids(id, O[id], [])) { AB.openInside(a, p); await step(`객체 안 ${a}/${p}`); } }
  for (const d of (B.dataMap || {}).data || []) { AB.openData(d.id); await step('데이터 ' + d.id); await deep(); }
  for (const x of B.insights || []) { AB.openInsight(x.id); await step('판단 ' + x.id); await deep(); }
  for (const u of B.usecases || []) { const n = (u.story && u.story.scenes || u.steps).length; for (let i = -1; i <= n; i++) { AB.openStory(u.id, i); await step(`이야기 ${u.id} ${i}`); } await deep(); }
  for (const u of B.usecases || []) { AB.openStory(u.id, -1); $('#pB [data-uc]').click(); const n = $$('#tD i').length; for (let i = 0; i < n; i++) { await step(`순서 ${u.id} ${i + 1}`); $('#tNext').click(); } if (!$('#tSeq').hidden) { $('#tSeq').click(); await step(`순서 ${u.id} 객체`); } $('#tClose').click(); }
  for (const id of ['bIns', 'bUC']) if (!$('#' + id).hidden) { $('#' + id).click(); await step('목록 ' + id); await deep(); }
  for (const e of B.elements || []) { const id = Array.isArray(e) ? e[1] : e.id; AB.impact(id); await step('영향 ' + id); }
  AB.changed(); await step('바뀐 상자');
}
// 화면에 있는 글과 읽어 주는 이름을 모두 — 말 이름(lang이 붙은 단추)은 뺀다
export function texts(root) {
  const out = [], skip = n => n.closest && n.closest('script,style,button[lang="ko"]'), w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.currentNode; n; n = w.nextNode()) {
    if (n.nodeType === 3) { if (n.data.trim() && !skip(n.parentElement)) out.push(n.data.trim()); }
    else if (!skip(n)) { for (const a of ['aria-label', 'title', 'alt', 'placeholder', 'data-cap', 'aria-description', 'data-copy']) { const v = n.getAttribute && n.getAttribute(a); if (v) out.push(v); } if (n.tagName === 'TEXTAREA' && n.value) out.push(n.value); }
  }
  return out;
}
// 잘린 글 — 글자가 제 상자(단추 · 카드 · 칸)나 넘침을 감추는 상자 밖으로 나간 곳. 스크롤로 볼 수 있는 곳은 잘린 것이 아니다
export function cut(root) {
  const out = [], BOX = 'button,a,article,section,td,th,.el,.chip,.band,.vband,.pkg,.seq,.dmc,.dst,.hud,.coach,.tour,.panel,.legend,.wp,.mm,.pres', R = root || document.body, k = e => { const r = e.getBoundingClientRect(); return e.offsetWidth ? r.width / e.offsetWidth : 1; };
  const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement; if (!n.data.trim() || !el || el.closest('script,style,textarea,.sr,.ofile') || !el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true})) continue;
    r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(x => x.width > .5); if (!rs.length) continue;
    const b = {l: Math.min(...rs.map(x => x.left)), r: Math.max(...rs.map(x => x.right)), t: Math.min(...rs.map(x => x.top)), b: Math.max(...rs.map(x => x.bottom))};
    const svg = el.closest('svg'); if (svg) { if (svg.closest('.dg,.skw')) { const a = svg.getBoundingClientRect(); if (b.l < a.left - 1 || b.r > a.right + 1 || b.t < a.top - 1 || b.b > a.bottom + 1) out.push(['그림 밖', '', n.data.trim()]); } continue; }
    if (rs.length > 1 && !el.closest('code,pre,.files') && !/mono/i.test(getComputedStyle(el).fontFamily.split(',')[0])) for (const m of n.data.matchAll(/(?<![\w./@·-])[A-Za-z]{4,}(?![\w./()-])/g)) { const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); const t = [...q.getClientRects()].filter(x => x.width > .5); if (t.length > 1 && Math.abs(t[0].top - t[t.length - 1].top) > 2) { out.push(['낱말 끊김', `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`, m[0]]); break; } }
    let X = true, Y = true, box = false, p = el, fs = parseFloat(getComputedStyle(el).fontSize) * k(el);
    for (; p && p !== document.documentElement && (X || Y); p = p.parentElement) {
      if (p.id === 'board' && el.closest('#world')) break; // 보드는 끌어서 본다
      const c = getComputedStyle(p), a = p.getBoundingClientRect(), tol = 1.5, name = `${p.tagName.toLowerCase()}.${[...p.classList].slice(0, 3).join('.')}`;
      const roll = v => /auto|scroll/.test(v) && !el.closest('#world'), clip = v => /hidden|clip/.test(v) || (/auto|scroll/.test(v) && el.closest('#world')); if (roll(c.overflowX)) X = false; if (roll(c.overflowY)) Y = false; // 보드 위의 카드는 휠이 보드를 움직여 안에서 못 민다
      if (a.width <= 2 || a.height <= 2) break; // 읽어 주기만 하는 글(눈에는 안 보이게 접어 둔 것)
      const hx = X && (b.l < a.left - tol || b.r > a.right + tol), hy = Y && (b.t < a.top - fs * .35 || b.b > a.bottom + fs * .35); // 글줄의 위아래에는 빈 높이가 있다
      if (c.display !== 'inline' && c.display !== 'contents') {
        if ((hx && clip(c.overflowX)) || (hy && clip(c.overflowY))) { out.push(['잘림 ' + (hx ? '가로' : '세로'), name, n.data.trim()]); break; }
        if (!box && p.matches(BOX)) { box = true; if (hx || hy) { out.push(['넘침 ' + (hx ? '가로' : '세로'), name, n.data.trim()]); break; } }
      }
      if (c.position === 'fixed') break;
    }
  }
  return out;
}
