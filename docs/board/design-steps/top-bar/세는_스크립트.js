async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(500);
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.top < innerHeight && r.right > 0.5 && r.left < innerWidth - 0.5 && !el.closest('[hidden]'); };
  const skip = el => el.closest('#world,.panel,.tour,.legend,.lightbox,.wp,.mm,.more-pop,#studioView,#docsView,.pres,.tcta');
  const name = el => (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 14);
  const one = () => {
    const all = [...document.querySelectorAll('a[href],button,summary')].filter(el => vis(el) && !skip(el));
    const zoom = all.filter(el => el.closest('.zoom')), moved = all.filter(el => !el.closest('.zoom'));
    const bd = document.getElementById('board').getBoundingClientRect(), two = document.querySelector('.app[data-bar="2"]');
    const topH = two ? Math.round(Math.max(...[...document.querySelectorAll('.tb > *:not(.tb-sp)')].filter(vis).map(el => el.getBoundingClientRect().bottom))) : Math.round(bd.top);
    const inTop = moved.filter(el => el.getBoundingClientRect().bottom <= topH + 1);
    // 가로로 밀어야 보이는 것(지금의 칩 줄): 줄 안에 있지만 화면 밖
    const hiddenByScroll = [...document.querySelectorAll('.acts button, .chips button')].filter(el => el.offsetParent && !el.closest('[hidden]') && !vis(el)).length;
    const u44 = all.filter(el => { const r = el.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).length;
    return {위쪽_높이: topH, 위쪽_단추: inTop.length, 옮긴_단추_모두: moved.length, 확대_단추: zoom.length, 밀어야_보이는_단추: hiddenByScroll, '44px_못_미침': u44, 이름: moved.map(name)};
  };
  const out = {너비: innerWidth, 안: document.getElementById('app').dataset.bar || '지금'};
  for (const m of ['view', 'build']) { window.ArchiBoard.setMode(m); await wait(700); out[m === 'view' ? '처음_보는_사람' : '만드는_사람'] = one(); }
  // 창까지 몇 번: 안 1 · 2는 고르기 단추 → 창(2번). 지금은 칩이 보이면 1번, 밀어야 하면 밀기 + 1번
  const p = document.getElementById('tbPick');
  if (p) { p.click(); await wait(350); const w = document.getElementById('wp'), cs = [...w.querySelectorAll('.wp-c')].filter(c => c.offsetParent); out.창_고르기 = {열림: w.matches(':popover-open'), 창: cs.length, 스크롤_없이_보이는_창: cs.filter(c => { const r = c.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }).length, 누름_수: 2}; w.shut(); }
  window.ArchiBoard.setMode('view');
  return out;
}
