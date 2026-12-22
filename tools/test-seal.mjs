#!/usr/bin/env node
// 길잡이 물범(engine/v1/seal.js · seal-art.js + board.js의 길잡이 묶음) 시험.
// 브라우저 없이(CI):
//   가) 두 파일이 읽히고 자세 아홉이 다 있다 · 출처("AI로 그린 그림")가 적혀 있다 · 물범 코드가 밖으로 보내거나 소리를 내는 것이 없다
//   나) 한 파일로 묶으면 물범이 들어가고, guide: false인 보드는 빠진다 · 꺼냈다 다시 묶어도 같은 파일
//   다) 공개 페이지(index.html)는 물범을 쪽 안에 넣지 않고 주소만 갖는다(첫 화면 무게) · 한 파일로 묶을 목록에는 들어 있다
//   라) 발표 · 인쇄 · 다른 화면 틀에서 감추는 규칙 · 움직임 줄이기 규칙 · 정해 둔 문장의 영어 줄이 있다
// 브라우저로(playwright-cli가 있을 때 — 크롬, 있으면 WebKit · 파이어폭스. 고칠 때마다 손으로 돌린다):
//   1) 두 보드(docs/board · examples/memo)에서 처음 온 사람에게 물범이 나오고, 누르면 흐름 따라가기가 시작되고, 끝까지 가면 맺는 말을 한다 · 콘솔 오류 0
//   2) 1440 · 1280 · 1024 · 768 · 390에서 물범 · 말풍선 · 끄기 단추가 보이는 글자와 귀퉁이 단추 · 조작 안내 줄을 가리는 넓이 0 · 옆 넘침 0 (첫 화면 · 걸음마다 · 닫은 뒤 · 말이 없을 때)
//   2-1) 자리 규칙 — 흐름 따라가기 칸 곁에 있을 때를 빼면 물범은 늘 오른쪽 아래 귀퉁이에 있다(그림의 가운데가 화면 오른쪽 아래 4분의 1 안 · 오른쪽 끝에서 24px · 아래에서 80px 안 · 엔진이 자리를 옮기지 않음).
//        귀퉁이에 글자가 꽉 차면 자리를 옮기지 않고 말풍선을 접는다(「…」 단추) · 접힌 말풍선은 자판과 누르기로 펴진다
//   3) 물범이 나오거나 자세를 바꿀 때 판의 자리와 배율이 그대로다 · 가만히 두면 화면이 바뀌지 않는다
//   4) 끄기 → 예전 말풍선이 나온다 → 다시 열어도 꺼져 있고 물범 파일을 받지 않는다 → 더 보기에서 켠다. guide: false인 보드는 받지도 않고 켜는 줄도 없다
//   5) 물범 파일은 첫 그림 뒤에 받는다 · 못 받으면 예전 말풍선
//   6) 움직임 줄이기면 도는 움직임 0 · 말은 role="status" 한 곳에만 · 그림은 aria-hidden · 자판으로 끄고 켠다 · 글자 대비 4.5:1 이상(밝은 판 · 어두운 판)
//   7) 한 파일로 묶은 것을 인터넷 없이 file://로 열어도 물범이 나온다 · 발표 모드 · 인쇄 · 창 사진(shots.mjs)에는 안 나온다 · 영어 보드는 영어로 말한다 · 바뀐 상자를 물으면 모아 보기가 열린다
// 쓰는 법: node tools/test-seal.mjs
import fs from 'node:fs';
import os from 'node:os';
import vm from 'node:vm';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), fails = [], need = (ok, t) => { if (!ok) fails.push(t); return ok; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-seal-')), node = (...a) => execFileSync(process.execPath, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const ENG = read('engine/v1/board.js'), CSS = read('engine/v1/board.css'), SEAL = read('engine/v1/seal.js'), ART = read('engine/v1/seal-art.js');
const LINES = ['처음이라면 핵심 흐름부터 차례로 짚어 줄게요.', '바뀐 상자 {}개를 모아서 볼까요?', '여기까지 핵심 흐름 {}걸음을 다 짚었어요.', '시작', '볼게요', '나중에', '길잡이 끄기', '길잡이 물범 켜기', '길잡이 물범 끄기'];

{ // 가) 파일
  const w = {}; try { vm.runInNewContext(ART, w); } catch (e) { need(false, `seal-art.js를 읽지 못했다 — ${e.message}`); }
  const poses = Object.keys(Object(w.seal && w.seal.art && w.seal.art.poses));
  need(['rest', 'walk', 'peek', 'point', 'curious', 'jump', 'work', 'sleep', 'hello'].every(p => poses.includes(p)), `자세 아홉이 다 있지 않다 — ${poses}`);
  for (const [f, s] of [['seal.js', SEAL], ['seal-art.js', ART]]) need(/AI로 그린 그림/.test(s.slice(0, 400)), `${f} 머리에 출처(AI로 그린 그림)가 없다`);
  need(/AI로 그린 그림/.test(read('README.ko.md')) && /AI-generated/i.test(read('README.md')), 'README에 물범 그림의 출처가 없다');
  need(!/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|Audio|speechSynthesis|localStorage|cookie)\b/.test(SEAL + ART), '물범 파일이 밖으로 보내거나 소리를 내거나 저장하는 것을 쓴다');
  need(/prefers-reduced-motion:reduce\)\{\.seal \*\{animation:none!important/.test(SEAL), 'seal.js에 움직임 줄이기 규칙이 없다');
}
{ // 나) 한 파일
  const one = path.join(tmp, 'memo.html'); node('skills/archi-board/scripts/inline.mjs', path.join(root, 'examples/memo'), one); const html = fs.readFileSync(one, 'utf8');
  const guard = s => s.replace(/<\/script/gi, '<\\/script');
  for (const [f, s] of [['seal-art.js', ART], ['seal.js', SEAL]]) need(html.includes(`<script type="text/plain" data-file="engine/v1/${f}">\n${guard(s)}\n</script>`), `한 파일에 ${f}가 원본 그대로 들어 있지 않다`);
  need(html.indexOf('data-file="engine/v1/seal.js"') < html.lastIndexOf('<script>\n/*! archi-board engine'), '물범 글이 엔진보다 뒤에 있다 — 엔진이 돌 때 쪽 안에서 찾을 수 있어야 한다');
  node('skills/archi-board/scripts/unpack.mjs', one, path.join(tmp, 'rt')); need(fs.readdirSync(path.join(tmp, 'rt')).every(f => !/seal/.test(f)), '꺼낼 때 물범 파일이 보드 폴더에 나왔다');
  node('skills/archi-board/scripts/inline.mjs', path.join(tmp, 'rt'), path.join(tmp, 'rt.html')); need(fs.readFileSync(path.join(tmp, 'rt.html'), 'utf8') === html, '꺼냈다 다시 묶은 것이 다르다');
  const off = path.join(tmp, 'off'); fs.mkdirSync(off); fs.writeFileSync(path.join(off, 'board-data.js'), read('examples/memo/board-data.js') + '\nwindow.BOARD.guide = false;\n');
  node('skills/archi-board/scripts/inline.mjs', off, path.join(tmp, 'off.html')); need(!/data-file="engine\/v1\/seal/.test(fs.readFileSync(path.join(tmp, 'off.html'), 'utf8')), 'guide: false인 보드를 묶었는데 물범이 들어갔다');
  // ab inline(Rust)은 inline.mjs와 글자까지 같은 파일을 내야 한다(rust/tests/same.sh가 견준다) — 물범 두 파일을 싣고 guide를 읽는지만 여기서 본다
  const RS = read('rust/src/inline.rs'); need(/include_str!\("\.\.\/\.\.\/engine\/v1\/seal-art\.js"\)/.test(RS) && /include_str!\("\.\.\/\.\.\/engine\/v1\/seal\.js"\)/.test(RS) && /o\.get\("guide"\)/.test(RS), 'ab inline(rust/src/inline.rs)이 물범 파일을 싣지 않거나 guide를 읽지 않는다 — inline.mjs와 달라진다');
}
{ // 다) 공개 페이지
  const idx = read('index.html'), L = JSON.parse(idx.match(/<script id="archiLight">window\.ARCHI_LIGHT = (\{.*?\});<\/script>/)[1]);
  need(Array.isArray(L.seal) && L.seal.length === 2 && L.seal.every(u => /^engine\/v1\/seal(-art)?\.js\?v=[0-9a-f]{8}$/.test(u)), `공개 페이지가 물범의 주소를 갖고 있지 않다 — ${L.seal}`);
  need(!idx.includes(ART.slice(200, 400)), '공개 페이지 안에 물범 그림이 들어 있다 — 첫 화면에는 넣지 않는다');
  need(L.files['engine/v1/seal.js'] && L.files['engine/v1/seal-art.js'], '한 파일로 묶을 목록에 물범이 없다');
}
{ // 라) 규칙과 글
  need(/\.app\[data-pres="1"\] \.sealg,\.app\[data-chrome="off"\] \.sealg\{display:none!important\}/.test(CSS), '발표 · 다른 화면 틀에서 물범을 감추는 규칙이 없다');
  need(/@media print\{\.sealg\{display:none!important\}\}/.test(CSS), '인쇄에서 물범을 감추는 규칙이 없다');
  // 창 사진(shots.mjs — 계획서에 넣는 그림)은 보드 안에서 판(#world)만 남기고 찍는다. 물범은 보드(#board)의 바로 아래에 있어야 그 규칙에 함께 가려진다
  need(read('skills/archi-board/scripts/shots.mjs').includes('#board>*:not(#world)') && /<main class="board[^>]*id="board"[\s\S]*?\n    <div class="sealg" id="sealG">[\s\S]*?\n    <div class="world" id="world">/.test(ENG), '창 사진(shots.mjs)이 물범을 가리지 못한다 — 물범이 보드 바로 아래에 있지 않거나 가리는 규칙이 바뀌었다');
  const EN = vm.runInNewContext('(' + ENG.match(/const TEXT_EN = (\{[\s\S]*?\n\});/)[1] + ')');
  for (const l of LINES) need(ENG.includes(l.split('{}')[0]) && typeof EN[l] === 'string' && EN[l] && !/[가-힣]/.test(EN[l]), `정해 둔 문장의 영어 줄이 없다 — ${l}`);
  need(/SEALCAN = B\.guide !== false/.test(ENG), '보드에서 빼는 칸(guide: false)을 읽는 곳이 없다');
  need(/guide/.test(read('skills/archi-board/references/data-format.md')), '내용 파일 형식 문서에 guide 칸이 없다');
}

let pw; try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()))('playwright'); } catch (_) { pw = null; }
if (!pw) { done('브라우저로 여는 갈래는 건너뜀 — playwright-cli가 없다'); }
else {
  const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = p.startsWith('/__tmp/') ? path.join(tmp, p.slice(7)) : path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${srv.address().port}`;
  const kinds = [['크롬', await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch())]];
  for (const [n, k] of [['WebKit', 'webkit'], ['파이어폭스', 'firefox']]) { const b = await pw[k].launch().catch(() => null); if (b) kinds.push([n, b]); else console.log(`${n}가 깔려 있지 않아 건너뛴다`); }
  // 쪽 안에서 따로 세는 겹침 — 엔진의 셈을 쓰지 않는다. 물범 그림 · 말풍선 · 끄기 단추가 보이는 글자 · 귀퉁이 단추 · 흐름 칸의 글과 겹치는 넓이(px²)
  const overlap = () => {
    const vis = e => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : !!e.offsetParent, W = innerWidth, H = innerHeight, mine = [], rocks = [];
    const g = document.querySelector('#sealG'), tour = document.querySelector('#tour'), tr = tour.hidden ? null : tour.getBoundingClientRect();
    if (!g.classList.contains('up') || !g.classList.contains('ok') || !g.offsetParent) return { shown: false };
    for (const [n, q] of [['fig', '#sealFig .seal-svg'], ['bub', '#sealBub:not(.off)'], ['x', '#sealX svg'], ['more', '#sealMore svg']]) { const e = document.querySelector(q); if (e && vis(e) && !(n === 'bub' && g.dataset.bub === 'fold')) { const r = e.getBoundingClientRect(); mine.push([n, r.left, r.top, r.right, n === 'fig' && tr && g.dataset.pose === 'peek' ? Math.min(r.bottom, tr.top) : r.bottom]); } }
    const tw = document.createTreeWalker(document.querySelector('#world'), NodeFilter.SHOW_TEXT), rg = document.createRange();
    for (let n; (n = tw.nextNode());) { if (!n.nodeValue.trim()) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width && r.height && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H && vis(n.parentElement)) rocks.push([n.nodeValue.trim().slice(0, 12), r.left, r.top, r.right, r.bottom]); }
    document.querySelectorAll('#app button, #app a[href], #app output').forEach(e => { if (g.contains(e) || e.closest('#world') || e.closest('[hidden]') || !vis(e)) return; const r = e.getBoundingClientRect(); if (r.width && r.height) rocks.push([e.id || e.textContent.trim().slice(0, 12), r.left, r.top, r.right, r.bottom]); });
    if (tr) for (const e of tour.querySelectorAll('h2,p:not([hidden]),.tn')) { const r = e.getBoundingClientRect(); rocks.push(['흐름 칸의 글', r.left, r.top, r.right, r.bottom]); }
    { const e = document.querySelector('#hint'), cs = e && getComputedStyle(e); if (e && cs.display !== 'none' && cs.visibility !== 'hidden') { const r = e.getBoundingClientRect(); rocks.push(['조작 안내 줄', r.left, r.top, r.right, r.bottom]); } }
    const fr = document.querySelector('#sealFig').getBoundingClientRect(), cx = fr.left + fr.width / 2, cy = fr.top + fr.height / 2;
    const corner = cx >= W / 2 && cy >= H / 2 && W - fr.right <= 24 && H - fr.bottom <= 80 && !g.style.right && !g.style.bottom; // 2-1) 귀퉁이에 있고, 엔진이 자리를 옮기지 않았다
    let area = 0; const hit = [];
    for (const [mn, a, b, c, d] of mine) for (const [rn, x1, y1, x2, y2] of rocks) { const w = Math.min(c, x2) - Math.max(a, x1), h = Math.min(d, y2) - Math.max(b, y1); if (w > .5 && h > .5) { area += w * h; hit.push(`${mn}×${rn}`); } }
    return { shown: true, corner, where: `가운데 (${Math.round(cx)},${Math.round(cy)}) · 오른쪽 ${Math.round(W - fr.right)}px · 아래 ${Math.round(H - fr.bottom)}px`, bub: g.dataset.bub || '', size: Math.round(fr.width), area: Math.round(area), hit: hit.slice(0, 3).join(' · '), out: mine.filter(([, a, b, c, d]) => a < 0 || b < 0 || c > W || d > H).length, wide: document.documentElement.scrollWidth - W, at: g.dataset.at, pose: g.dataset.pose, line: document.querySelector('#sealT').textContent, cam: document.querySelector('#world').style.transform };
  };
  const state = p => p.evaluate(() => ({ g: ArchiBoard.guide(), tip: !document.querySelector('#tourTip').hidden, up: document.querySelector('#sealG').classList.contains('up'), menu: !document.querySelector('#bSeal').hidden, cam: document.querySelector('#world').style.transform }));
  const ready = p => p.waitForFunction(() => document.querySelector('#sealG').classList.contains('ok'), null, { timeout: 8000 }).then(() => p.waitForTimeout(250), () => {});
  for (const [kn, br] of kinds) {
    const open = async (url, o = {}) => {
      const c = await br.newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, locale: o.locale || 'ko-KR', colorScheme: o.dark ? 'dark' : 'light', reducedMotion: o.motion ? 'no-preference' : 'reduce', offline: !!o.offline, hasTouch: !!o.touch, ...(o.keep ? { storageState: o.keep } : {}) }), p = await c.newPage(), got = [], errs = [];
      await c.route(/gamercross\.github\.io\/archi-board\/engine\//, r => { const f = path.join(root, new URL(r.request().url()).pathname.replace(/^\/archi-board\//, '')); if (o.block && o.block.test(f)) return r.abort(); r.fulfill({ status: 200, contentType: TYPE[path.extname(f)], body: fs.readFileSync(f) }); }); // 공개 보드가 부르는 공용 엔진 주소를 이 폴더의 엔진으로
      await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
      if (o.block) await c.route(o.block, r => r.abort());
      p.on('request', r => got.push(r.url())); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !(o.block && /Failed to load resource/.test(m.text()))) errs.push(m.text()); });
      await p.goto(/^file:/.test(url) ? url : at + url); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.guide); if (o.wait !== 0) await ready(p);
      return { p, c, got, seal: () => got.filter(u => /seal(-art)?\.js/.test(u)), close: async () => { need(!errs.length, `[${kn}] ${url}: 오류 — ${errs[0]}`); await c.close(); } };
    };
    const T = (ok, t) => need(ok, `[${kn}] ${t}`);
    for (const [name, url] of [['docs/board', '/docs/board/'], ['examples/memo', '/examples/memo/']]) for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844]]) { // 1) 2) 2-1) 3)
      const { p, close, seal } = await open(url, { w, h, touch: w < 500 }), tag = `${name} ${w}`, cam0 = await p.evaluate(() => ArchiBoard.guide().shown ? null : document.querySelector('#world').style.transform);
      const look = async where => { const m = await p.evaluate(overlap); if (T(m.shown, `${tag} ${where}: 물범이 없다`)) { T(!m.area, `${tag} ${where}: 물범이 글자나 단추를 ${m.area}px² 가린다 — ${m.hit}`); T(!m.out && m.wide <= 0, `${tag} ${where}: 화면 밖으로 나갔다(밖 ${m.out} · 옆 넘침 ${m.wide})`); if (m.at === 'home') T(m.corner, `${tag} ${where}: 물범이 오른쪽 아래 귀퉁이를 떠났다 — ${m.where}`); } return m; };
      const m0 = await look('첫 화면'); T(m0.at === 'home' && m0.pose === 'hello' && /처음이라면/.test(m0.line), `${tag}: 처음 온 사람에게 하는 말이 다르다 — ${m0.pose} 「${m0.line}」`);
      T(seal().length === 2, `${tag}: 물범 파일을 ${seal().length}번 받았다`); T((await state(p)).tip === false, `${tag}: 물범과 예전 말풍선이 함께 떠 있다`);
      await p.waitForTimeout(1200); T((await p.evaluate(overlap)).cam === m0.cam && (cam0 === null || cam0 === m0.cam), `${tag}: 가만히 두었는데 판이 바뀌었다`); // 3) 누르지 않으면 그대로
      const n = await p.evaluate(() => { document.querySelector('#sealB .pri').click(); return +document.querySelector('#tN').textContent.split('/')[1]; }); T(n > 0 && !(await p.evaluate(() => document.querySelector('#tour').hidden)), `${tag}: 물범을 눌러도 흐름 따라가기가 시작되지 않는다`);
      for (let i = 1; i <= n; i++) {
        await p.waitForTimeout(350); const m = await look(`걸음 ${i}`), end = await p.evaluate(() => { const e = document.querySelector('#tEnd'); return e.hidden ? '' : e.textContent; });
        T(m.at === 'tour' && m.pose === (i === n ? 'jump' : 'peek'), `${tag} 걸음 ${i}: 자세가 ${m.pose}`); T(i === n ? end === `여기까지 핵심 흐름 ${n}걸음을 다 짚었어요.` : !end, `${tag} 걸음 ${i}: 맺는 말이 「${end}」`);
        if (i < n) await p.evaluate(() => document.querySelector('#tNext').click());
      }
      const camT = await p.evaluate(() => document.querySelector('#world').style.transform); await p.evaluate(() => document.querySelector('#tClose').click()); await p.waitForTimeout(120); await ready(p);
      const m9 = await look('닫은 뒤'); T(m9.at === 'home' && m9.cam === camT, `${tag}: 닫은 뒤 물범이 제자리에 없거나 판이 바뀌었다`); T(/바뀐 상자 \d+개를 모아서 볼까요\?/.test(m9.line) && m9.pose === 'curious', `${tag}: 바뀐 상자를 묻지 않는다 — 「${m9.line}」`);
      await p.mouse.click(w / 2, 4); await p.waitForTimeout(150); T((await p.evaluate(() => document.querySelector('#sealT').textContent)) === '', `${tag}: 다른 곳을 눌러도 물음이 남아 있다`);
      await ready(p); await look('말이 없을 때');
      const bt = await p.evaluate(() => [...document.querySelectorAll('#sealG button')].filter(b => b.checkVisibility()).map(b => { const r = b.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); })); // 말이 없을 때 물범이 늘 보이는 단추는 끄기 하나, 44px
      T(bt.length === 1 && bt[0] >= 44, `${tag}: 말이 없을 때 물범의 단추가 ${bt.length}개 · 크기 ${bt}`);
      await close();
    }
    { // 4) 끄기 · 다시 열기 · 더 보기에서 켜기
      const a = await open('/examples/memo/'); await a.p.evaluate(() => document.querySelector('#sealX').click()); await a.p.waitForTimeout(150); let s = await state(a.p);
      T(!s.up && s.tip && !s.g.on, '끄면 예전 말풍선이 그대로 나와야 한다'); const keep = await a.c.storageState(); await a.close();
      const b = await open('/examples/memo/', { keep, wait: 0 }); await b.p.waitForTimeout(900); s = await state(b.p);
      T(!s.up && !b.seal().length, `다시 열었는데 물범이 나오거나 파일을 받았다(${b.seal().length})`); T(s.tip && s.menu, '끈 화면에 예전 말풍선과 더 보기의 켜는 줄이 있어야 한다');
      T(await b.p.evaluate(() => document.querySelector('#bSeal').firstChild.nodeValue) === '길잡이 물범 켜기', '더 보기의 줄이 "켜기"가 아니다');
      await b.p.evaluate(() => { document.querySelector('#bMore').click(); document.querySelector('#bSeal').click(); }); await ready(b.p); s = await state(b.p);
      T(s.up && s.g.on && b.seal().length === 2 && !s.tip, '더 보기에서 켰는데 물범이 나오지 않는다'); T(await b.p.evaluate(() => localStorage.getItem('archi-board:seal')) === null, '켠 것이 저장되지 않았다');
      await b.close();
      fs.mkdirSync(path.join(tmp, 'noguide'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'noguide/index.html'), read('examples/memo/index.html').replace('<script src="board-data.js"></script>', '<script src="/examples/memo/board-data.js"></script><script>window.BOARD.guide = false;</script>').replace(/\.\.\/\.\.\//g, '/'));
      const g = await open('/__tmp/noguide/', { wait: 0 }); await g.p.waitForTimeout(900); s = await state(g.p); T(!s.up && !g.seal().length && s.tip && !s.menu && !s.g.can, 'guide: false인 보드에 물범이 나오거나, 파일을 받거나, 켜는 줄이 있다'); await g.close();
    }
    { // 5) 첫 그림 뒤에 받는다 · 못 받으면 예전 말풍선
      const a = await open('/examples/memo/'); const t = await a.p.evaluate(() => { const f = performance.getEntriesByName('first-contentful-paint')[0], s = performance.getEntriesByType('resource').filter(e => /seal(-art)?\.js/.test(e.name)).map(e => e.startTime); return { fcp: f ? f.startTime : -1, seal: Math.min(...s) }; });
      T(t.fcp < 0 || t.seal > t.fcp, `물범 파일을 첫 그림(${Math.round(t.fcp)}ms)보다 먼저 불렀다(${Math.round(t.seal)}ms)`); await a.close();
      const b = await open('/examples/memo/', { block: /seal-art\.js/, wait: 0 }); await b.p.waitForTimeout(1200); const s = await state(b.p); T(!s.up && s.tip, '물범을 못 받았는데 예전 말풍선이 나오지 않는다'); await b.close();
    }
    for (const dark of [false, true]) { // 6) 움직임 줄이기 · 읽어 주는 프로그램 · 자판 · 대비
      const a = await open('/examples/memo/', { dark }), v = await a.p.evaluate(() => {
        const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const bg = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return 'rgb(255,255,255)'; };
        const t = document.querySelector('#sealT'), line = t.textContent, all = document.querySelector('#app').innerText.split(line).length - 1;
        return { anim: document.querySelector('#sealG').getAnimations({ subtree: true }).filter(x => x.playState === 'running').length, role: t.getAttribute('role'), once: all, hid: document.querySelector('#sealFig').getAttribute('aria-hidden'), svg: !!document.querySelector('#sealFig svg'),
          cr: [t, ...document.querySelectorAll('#sealB button')].map(e => +cr(getComputedStyle(e).color, bg(e)).toFixed(2)), x: document.querySelector('#sealX').getAttribute('aria-label'), rim: getComputedStyle(document.querySelector('#sealFig .seal-svg')).filter };
      });
      T(v.anim === 0, `움직임 줄이기인데 도는 움직임이 ${v.anim}개`); T(v.role === 'status' && v.once === 1, `물범의 말이 ${v.once}곳에 있다(한 곳이어야 한다)`); T(v.hid === 'true' && v.svg, '물범 그림이 장식(aria-hidden)이 아니다');
      T(v.cr.every(x => x >= 4.5), `${dark ? '어두운' : '밝은'} 판의 글자 대비가 4.5:1에 못 미친다 — ${v.cr}`); T(v.x === '길잡이 끄기', '끄기 단추의 이름이 없다'); T(dark ? /drop-shadow/.test(v.rim) : v.rim === 'none', `${dark ? '어두운 판인데 옅은 테가 없다' : '밝은 판인데 테가 있다'} — ${v.rim}`);
      if (!dark) { // 자판으로: 말풍선의 단추 → 끄기 단추로 Tab, Enter로 끈다 → 더 보기에서 Enter로 켠다
        await a.p.evaluate(() => document.querySelector('#sealB button').focus()); await a.p.keyboard.press(kn === 'WebKit' ? 'Alt+Tab' : 'Tab'); T(await a.p.evaluate(() => document.activeElement.id) === 'sealX', 'Tab으로 끄기 단추에 닿지 않는다'); // 사파리 엔진은 Option + Tab이 단추까지 간다
        await a.p.keyboard.press('Enter'); await a.p.waitForTimeout(100); let s = await state(a.p); T(!s.up && await a.p.evaluate(() => document.activeElement && document.activeElement.id) === 'bTour', '자판으로 끈 뒤 초점이 흐름 따라가기 단추로 가지 않는다');
        await a.p.evaluate(() => document.querySelector('#bMore').click()); await a.p.waitForTimeout(250); await a.p.evaluate(() => document.querySelector('#bSeal').focus()); await a.p.keyboard.press('Enter'); // 더 보기가 열리며 첫 줄로 초점을 옮긴 다음에 await ready(a.p); s = await state(a.p); T(s.up, '자판으로 더 보기에서 켜지지 않는다');
      }
      await a.close();
    }
    { // 6-1) 움직임을 줄이지 않으면 제자리에서 움직인다 — 자리는 그대로, 판도 그대로
      const a = await open('/examples/memo/', { motion: true }); await a.p.waitForTimeout(400); const v = await a.p.evaluate(() => { const r = document.querySelector('#sealFig').getBoundingClientRect(); return { anim: document.querySelector('#sealG').getAnimations({ subtree: true }).filter(x => x.playState === 'running').length, at: [r.left, r.top, r.width].join(), cam: document.querySelector('#world').style.transform }; });
      await a.p.waitForTimeout(1500); const w = await a.p.evaluate(() => { const r = document.querySelector('#sealFig').getBoundingClientRect(); return { at: [r.left, r.top, r.width].join(), cam: document.querySelector('#world').style.transform }; });
      T(v.anim > 0, '움직임을 줄이지 않았는데 물범이 가만히 있다'); T(v.at === w.at && v.cam === w.cam, '가만히 두었는데 물범의 자리나 판이 바뀌었다'); await a.close();
    }
    { // 2-1) 귀퉁이에 글자가 꽉 차면 — 자리를 옮기지 않고 말풍선을 접는다. 접힌 말풍선은 「…」 단추(자판 · 누르기)로 펴진다
      const { p, close } = await open('/examples/memo/', { w: 1024, h: 768 }), tag = '귀퉁이가 꽉 찬 보드';
      const wall = () => { // 판 위에, 화면의 오른쪽 아래 귀퉁이를 덮는 글 벽을 세운다(판의 자리 · 배율을 거꾸로 셈해서)
        const w = document.querySelector('#world'), m = new DOMMatrixReadOnly(getComputedStyle(w).transform), o = document.querySelector('#board').getBoundingClientRect(), d = document.createElement('div');
        const x = innerWidth - 460 - o.left, y = innerHeight - 330 - o.top; d.id = 'wall';
        d.style.cssText = `position:absolute;left:${(x - m.e) / m.a}px;top:${(y - m.f) / m.d}px;width:${460 / m.a}px;height:${330 / m.d}px;font:${12 / m.a}px/1.25 sans-serif;overflow:hidden;word-break:break-all;color:#111`;
        d.textContent = '글자가 꽉 찬 귀퉁이 '.repeat(260); w.append(d); dispatchEvent(new Event('resize'));
      };
      await p.evaluate(wall);
      await p.waitForFunction(() => ArchiBoard.guide().bub === 'fold', null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(250);
      const f = await p.evaluate(overlap), st = await p.evaluate(() => { const m = document.querySelector('#sealMore'), r = m.getBoundingClientRect(), b = document.querySelector('#sealB .btn'); return { more: m.checkVisibility() ? Math.round(Math.min(r.width, r.height)) : 0, name: m.getAttribute('aria-label'), exp: m.getAttribute('aria-expanded'), btn: b ? b.checkVisibility({ visibilityProperty: true }) : null, said: document.querySelector('#sealT').textContent, g: ArchiBoard.guide() }; });
      T(st.g.bub === 'fold' && f.corner, `${tag}: 말풍선을 접지 않았거나 귀퉁이를 떠났다 — ${st.g.bub} · ${f.where}`); T(st.g.size <= 36, `${tag}: 가장 작은 모양까지 줄지 않았다 — ${st.g.size}px`);
      T(st.more >= 44 && st.name && st.exp === 'false', `${tag}: 「…」 단추가 없거나 작다 — ${st.more}px · ${st.name} · ${st.exp}`); T(st.btn === false && /처음이라면/.test(st.said), `${tag}: 접힌 말풍선의 단추가 자판에 닿거나, 읽어 줄 글이 없다`);
      const hitAt = await p.evaluate(() => { const at = q => { const r = document.querySelector(q).getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && e.closest('button') ? e.closest('button').id : (e && e.id) || ''; }; return { x: at('#sealX svg'), more: at('#sealMore svg'), fig: at('#sealFig') }; });
      T(hitAt.x === 'sealX' && hitAt.more === 'sealMore' && hitAt.fig !== 'sealX', `${tag}: 누르는 자리가 겹친다 — 끄기 ${hitAt.x} · 말 보기 ${hitAt.more} · 물범 ${hitAt.fig}`); // 작은 물범을 누르려다 끄면 안 된다
      await p.click('#sealMore'); await p.waitForTimeout(250); T((await p.evaluate(() => ArchiBoard.guide())).bub === 'wide' && (await p.evaluate(() => ArchiBoard.guide().on)), `${tag}: 「…」를 눌러도 펴지지 않거나 물범이 꺼졌다`);
      await p.click('#sealMore'); await p.waitForTimeout(250); const back = await p.evaluate(() => ({ bub: ArchiBoard.guide().bub, exp: document.querySelector('#sealMore').getAttribute('aria-expanded'), on: ArchiBoard.guide().on, tour: !document.querySelector('#tour').hidden })); T(back.bub === 'fold' && back.exp === 'false' && back.on && !back.tour, `${tag}: 편 말풍선을 다시 접을 수 없다 — ${JSON.stringify(back)}`); // 펴면 글을 덮으니 접는 길이 있어야 한다
      await p.click('#sealMore'); await p.waitForTimeout(250);
      await p.evaluate(() => dispatchEvent(new Event('resize'))); await p.waitForTimeout(600); T((await p.evaluate(() => ArchiBoard.guide())).bub === 'wide', `${tag}: 편 말풍선이 창 크기가 바뀌자 저절로 접혔다`);
      await p.reload(); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang); await ready(p); await p.evaluate(wall); await p.waitForFunction(() => ArchiBoard.guide().bub === 'fold', null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(250);
      await p.focus('#sealMore'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
      const op = await p.evaluate(() => { const b = document.querySelector('#sealBub'), r = b.getBoundingClientRect(); return { bub: ArchiBoard.guide().bub, w: Math.round(r.width), exp: document.querySelector('#sealMore').getAttribute('aria-expanded'), focus: !!document.activeElement.closest('#sealB'), fr: document.querySelector('#sealFig').getBoundingClientRect().right, W: innerWidth, inline: document.querySelector('#sealG').style.right + document.querySelector('#sealG').style.bottom }; });
      T(op.bub === 'wide' && op.w > 100 && op.exp === 'true' && op.focus, `${tag}: 「…」를 눌러도 말풍선이 펴지지 않는다 — ${JSON.stringify(op)}`); T(op.W - op.fr <= 24 && !op.inline, `${tag}: 말풍선을 펴며 물범이 자리를 옮겼다`);
      await p.keyboard.press('Enter'); await p.waitForTimeout(300); T(!(await p.evaluate(() => document.querySelector('#tour').hidden)), `${tag}: 편 말풍선의 「시작」으로 흐름 따라가기가 시작되지 않는다`);
      await close();
    }
    { // 7) 한 파일(인터넷 없이) · 발표 · 인쇄 · 영어 · 바뀐 상자
      const one = path.join(tmp, 'memo.html'), a = await open('file://' + one, { offline: true }); let s = await state(a.p); T(s.up && s.g.line === 'first', '한 파일을 인터넷 없이 열었는데 물범이 나오지 않는다');
      const shown = () => a.p.evaluate(() => getComputedStyle(document.querySelector('#sealG')).display !== 'none');
      await a.p.evaluate(() => ArchiBoard.startPres()); await a.p.waitForTimeout(200); T(!(await shown()), '발표 모드에 물범이 나온다'); await a.p.evaluate(() => ArchiBoard.stopPres()); await a.p.waitForTimeout(200); T(await shown(), '발표를 끝냈는데 물범이 돌아오지 않는다');
      await a.p.emulateMedia({ media: 'print' }); T(!(await shown()), '인쇄에 물범이 나온다'); await a.p.emulateMedia({ media: 'screen' });
      await a.p.addStyleTag({ content: '#board>*:not(#world){display:none!important}' }); T(!(await shown()), '창 사진(shots.mjs의 가리는 규칙)에 물범이 찍힌다'); await a.close();
      const e = await open('/examples/memo/?lang=en'), en = await e.p.evaluate(() => [document.querySelector('#sealT').textContent, document.querySelector('#sealB button').textContent, document.querySelector('#sealX').getAttribute('aria-label'), document.querySelector('#bSeal').firstChild.nodeValue].join(' | '));
      T(en === "If you're new, I'll walk you through the core flow step by step. | Start | Turn off the guide | Turn off the seal guide", `영어 보드의 말이 다르다 — ${en}`);
      await e.p.evaluate(() => { document.querySelector('#bTour').click(); document.querySelector('#tClose').click(); }); await e.p.waitForTimeout(300);
      T(/^Want to see the \d+ changed box(es)? together\?$/.test(await e.p.evaluate(() => document.querySelector('#sealT').textContent)), '영어 보드에서 바뀐 상자를 묻는 말이 다르다');
      await e.p.evaluate(() => document.querySelector('#sealB .pri').click()); await e.p.waitForTimeout(300); T(await e.p.evaluate(() => !document.querySelector('#panel').hidden && document.querySelectorAll('#pB .go').length > 0), '"Show me"를 눌렀는데 바뀐 상자 모아 보기가 열리지 않는다');
      await e.p.evaluate(() => { document.querySelector('#pX').click(); document.querySelector('#bTour').click(); document.querySelector('#tClose').click(); }); await e.p.waitForTimeout(300); T(await e.p.evaluate(() => document.querySelector('#sealT').textContent) === '', '이미 모아 본 바뀐 상자를 다시 묻는다'); await e.close();
    }
    await br.close();
  }
  srv.close(); done(`브라우저 ${kinds.map(k => k[0]).join(' · ')}`);
}
function done(how) {
  fs.rmSync(tmp, { recursive: true, force: true });
  if (fails.length) { console.error(fails.join('\n')); console.error(`길잡이 물범: 어긋난 곳 ${fails.length} (${how})`); process.exit(1); }
  console.log(`길잡이 물범: 통과 (${how})`);
}
