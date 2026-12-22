#!/usr/bin/env node
// 가벼운 공개 페이지와 한 파일 사본의 시험 — 나중에 받는 것이 제때 오고, 빠진 기능이 없는지 본다. playwright-cli가 있을 때만 돈다(CI에는 브라우저가 없어 크기와 원본만 본다).
//   1) 첫 화면에 받는 것 — 쪽과 그 화면 글자의 글꼴뿐. 그림 · 메모 앱 · 영어 글 · 스튜디오 것은 안 받는다
//   2) 그림 — 발표 모드에서 지금 화면 색의 것만, 다음 걸음 것은 미리. 못 받으면 "그림을 못 받았다"와 캡션
//   3) 스튜디오 — 편집기의 글이 원본 파일과 글자까지 같다. 고치기 → 저장 → 다시 열기, 저장한 파일에 그림이 들어 있다. 내 보드
//   4) 한 파일 — 내려받은 것이 터미널에서 묶은 것과 같은 글이다. 인터넷을 끊고 file://로 열어 보드 · 발표 · 스튜디오 · 가이드 · 메모 앱 · 어두운 화면 · 두 말이 된다
//   5) 영어 링크 en/ — ?와 # 뒤를 이어 같은 보드가 영어로 · 스크립트를 꺼도 링크 한 줄
//   6) 폰 — 첫 창이 위 단추 바로 아래에서 열린다(처음 · 창 고르기) · 발표 모드의 옆 칸이 화면 안 · 객체 지도에 없는 줄이 든 순서도를 따라가도 오류 0
//   7) 처음 만진 뒤의 글꼴 — 나머지 글자만 30번 안으로, 발표를 끝까지 넘겨도 5번까지, 통째로 부르지 않는다(크롬 · 있으면 WebKit, 두 말). 나중 묶음을 못 받아도 그대로
//   8) 첫 끌기 — 손을 대고 있거나 굴리는 동안에는 글꼴을 부르지 않고, 멈춘 뒤 3초 안에 다 부른다(끌기 · 굴리기 · 곧바로 발표)
// 쓰는 법: node tools/test-light.mjs
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), fails = [], need = (ok, t) => { if (!ok) fails.push(t); return ok; };
let pw; try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()))('playwright'); } catch (_) { console.log('건너뜀 — playwright-cli가 없다'); process.exit(0); }
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' }, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-light-'));
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); r.end(fs.readFileSync(f)); }); // Pages와 같은 캐시
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const at = `http://127.0.0.1:${srv.address().port}`, b = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
const wk = await pw.webkit.launch().catch(() => null); if (!wk) console.log('WebKit이 없어 처음 만진 뒤의 글꼴은 크롬에서만 본다');
const open = async (url, o = {}) => {
  const c = await (o.br || b).newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, locale: o.locale || 'ko-KR', colorScheme: o.dark ? 'dark' : 'light', reducedMotion: 'reduce', offline: !!o.offline, hasTouch: !!o.touch, acceptDownloads: true }), p = await c.newPage(), got = [], errs = [];
  if (o.block) await p.route(o.block, r => r.abort());
  p.on('request', r => { if (!r.url().startsWith('data:')) got.push(r.url().replace(at, '')); }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(/^file:/.test(url) ? url : at + url); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang); await p.waitForTimeout(o.wait || 900);
  return { p, got, errs, close: async () => { need(!errs.length, `${url}${o.offline ? ' (인터넷 없이)' : ''}: 오류 — ${errs[0]}`); await c.close(); } };
};
const local = got => got.filter(u => u.startsWith('/')), save = async (p, sel) => { const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(s => document.querySelector(s).click(), sel)]), f = path.join(tmp, d.suggestedFilename()); await d.saveAs(f); return f; };
const picOk = p => p.evaluate(() => { const l = [...document.querySelectorAll('#pB img')].filter(i => i.offsetParent); return l.length && l.every(i => i.complete && i.naturalWidth > 0); });
const SELF = read('docs/board/board-data.js') + '\n' + read('docs/board/diagrams.js'), MEMO = read('examples/memo/board-data.js'), B = (() => { const w = {}; new Function('window', SELF)(w); return w.BOARD; })();

{ // 1) 첫 화면
  const { p, got, close } = await open('/'); await p.waitForTimeout(1500);
  need(local(got).every(u => u === '/' || /^\/engine\/v1\/(diagram|seal|seal-art)\.js\?v=/.test(u)), `첫 화면에 안 쓰는 것을 받았다 — ${local(got).slice(1)}`); // 그리개와 길잡이 물범은 첫 그림 뒤에 받는다(물범이 첫 그림 뒤인지는 tools/test-seal.mjs가 본다)
  const f = got.filter(u => /gstatic|googleapis/.test(u)); need(f.length <= 8 && !f.some(u => /Plex\+Mono/.test(u)), `첫 화면의 글꼴 요청이 ${f.length}개`);
  await close();
}
for (const lang of ['ko', 'en']) for (const dark of [false, true]) { // 2) 발표 모드의 그림
  const { p, got, close } = await open(`/?lang=${lang}`, { dark }); const pics = () => local(got).filter(u => /\.webp/.test(u)); need(!pics().length, '보드만 열었는데 그림을 받았다');
  await p.evaluate(() => ArchiBoard.startPres()); let seen = 0;
  for (let i = 0; i < B.pres.length; i++) {
    await p.waitForTimeout(250); if (await p.evaluate(() => [...document.querySelectorAll('#pB img')].some(x => x.offsetParent))) { seen++; need(await p.waitForFunction(() => [...document.querySelectorAll('#pB img')].filter(x => x.offsetParent).every(x => x.complete && x.naturalWidth), null, { timeout: 4000 }).then(() => true, () => false), `발표 ${i + 1}걸음의 그림이 비었다`); }
    const next = B.pres[i + 1], it = next && B.elements.find(e => e.id === next.open); if (it && it.rep && it.rep.img && B.images[it.rep.img].light) { await p.waitForTimeout(150); need(pics().some(u => u.includes(it.rep.img)), `발표 ${i + 1}걸음에서 다음 그림(${it.rep.img})을 미리 받지 않았다`); }
    await p.evaluate(() => document.querySelector('#pNext').click());
  }
  need(seen, '발표에서 그림을 하나도 못 봤다'); need(pics().every(u => /\.dark\./.test(u) === dark || /scr-doc/.test(u)), `${dark ? '어두운' : '밝은'} 화면인데 다른 색 그림을 받았다 — ${pics()}`); need(pics().every(u => /\?v=[0-9a-f]{8}$/.test(u)), '그림 주소에 표(?v=)가 없다');
  need(new Set(pics()).size === pics().length, '같은 그림을 두 번 받았다'); if (lang === 'en') need(pics().every(u => /\.en\./.test(u)), `영어로 보는데 한국어 화면 사진을 받았다 — ${pics()}`); await close();
}
{ // 못 받은 그림
  const { p, close } = await open('/', { block: /\.webp/ }); await p.evaluate(() => { ArchiBoard.setMode('build'); document.querySelectorAll('#els .el'); });
  const at1 = B.pres.findIndex(s => { const e = B.elements.find(x => x.id === s.open); return e && e.rep && e.rep.img && !e.rep.dia; }); await p.evaluate(i => ArchiBoard.present(i), at1); await p.waitForTimeout(700);
  const t = await p.evaluate(() => { const l = document.querySelector('#pB .lostp'); return l && l.offsetParent ? l.textContent + '|' + [...document.querySelectorAll('#pB figcaption')].filter(x => x.offsetParent).map(x => x.textContent).join() : ''; }); need(/그림을 못 받았다/.test(t) && t.split('|')[1], `못 받은 그림 자리가 비었다 — "${t}"`); await close();
}
{ // 3) 스튜디오 · 저장 · 다시 열기 · 내 보드
  const { p, got, close } = await open('/'); await p.evaluate(() => { document.querySelector('#navStudio').click(); }); await p.waitForTimeout(2500); const code = () => p.evaluate(() => document.querySelector('#studioCode').value);
  need(await code() === SELF, '스튜디오의 글이 원본 파일과 다르다(아키보드)'); need(await p.frames()[1].evaluate(() => !!(window.ArchiBoard && window.ArchiDiagram)), '스튜디오 미리보기가 안 그려졌다');
  need(!local(got).some(u => /memo/.test(u)), '안 고른 메모 앱을 받았다'); await p.click('[data-preset="memo"]'); await p.waitForTimeout(1500); need(await code() === MEMO, '스튜디오의 글이 원본 파일과 다르다(메모 앱)');
  await p.click('[data-preset="self"]'); await p.waitForTimeout(1800); const keep = ["title: '아키보드'", "title: '고친 보드'"]; need(SELF.includes(keep[0]), '시험이 고칠 제목을 못 찾았다');
  await p.evaluate(([a, z]) => { const c = document.querySelector('#studioCode'); c.value = c.value.replace(a, z); c.dispatchEvent(new Event('input')); }, keep); await p.waitForTimeout(2000);
  const one = await save(p, '#stExportSingle'), js = await save(p, '#stExportJs'); for (const f of [one, js]) { const t = fs.readFileSync(f, 'utf8'); need(/data:image\/webp;base64,[A-Za-z0-9+/]{1000}/.test(t) && !/'models\/[\w.-]+\.webp'/.test(t) && t.includes(keep[1]), `${path.basename(f)}: 고친 글이나 그림이 들어 있지 않다`); }
  await p.setInputFiles('#stFileInput', one); await p.waitForTimeout(1800); need((await code()).includes(keep[1]) && /^(틀린 곳 없음|살펴볼 곳 \d+)$/.test(await p.textContent('#stCheckBadge')), '저장한 파일을 다시 열지 못했다');
  await p.goto(at + '/?board=custom'); await p.waitForFunction(() => window.ArchiBoard); need(await p.evaluate(() => BOARD.title) === '고친 보드', '내 보드가 고친 것이 아니다'); await close();
  const o = await open('file://' + one, { offline: true }); need(await o.p.evaluate(() => BOARD.title === '고친 보드' && !!window.ArchiDiagram && !BOARD.texts), '스튜디오에서 저장한 한 파일이 안 열린다'); await o.p.evaluate(i => ArchiBoard.present(i), B.pres.findIndex(s => s.open === 'ui1')); await o.p.waitForTimeout(500); need(await picOk(o.p), '저장한 한 파일에서 그림이 안 나온다'); await o.close();
}
for (const u of ['/?board=memo', '/?board=memo&lang=en', '/?board=custom', '/?board=zzz']) { const { p, close } = await open(u), t = await p.evaluate(() => BOARD.title + '|' + BOARD.frames.length); need(t.split('|')[1] > 1, `${u}: ${t}`); if (/memo/.test(u)) { need(/memo|메모/i.test(t), `${u}: 메모 앱이 아니다 — ${t}`); await p.evaluate(() => document.querySelector('#navStudio').click()); await p.waitForTimeout(1500); if (!/en/.test(u)) need(await p.evaluate(() => document.querySelector('#studioCode').value) === MEMO, '메모 앱에서 연 스튜디오의 글이 다르다'); } await close(); }
{ // 4) 한 파일
  const { p, got, close } = await open('/'); await p.click('#bMore'); need(await p.locator('#mm .mm-i', { hasText: '한 파일로 내려받기' }).isVisible(), '더 보기에 한 파일로 내려받기가 없다');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#mm .mm-i:has-text("한 파일로 내려받기")')]), f = path.join(tmp, 'web.html'), g = path.join(tmp, 'cli.html'); await d.saveAs(f); execFileSync(process.execPath, [path.join(root, 'tools/build-showcase.mjs'), '--single', g], { stdio: 'ignore' });
  need(fs.readFileSync(f).equals(fs.readFileSync(g)), '브라우저에서 받은 한 파일이 터미널에서 묶은 것과 다르다'); const mb = fs.statSync(f).size / 1048576; need(mb < 3, `한 파일이 ${mb.toFixed(2)}MB`); await close();
  for (const lang of ['ko', 'en']) for (const dark of [false, true]) {
    const o = await open(`file://${f}?lang=${lang}`, { offline: true, dark }), q = o.p; need(await q.evaluate(() => ArchiBoard.lang) === lang, `한 파일: ${lang}로 안 열린다`); need(!o.got.slice(1).some(u => !/^https:\/\/fonts\./.test(u)), `한 파일: 밖에서 무엇을 부른다 — ${o.got.slice(1).find(u => !/fonts\./.test(u))}`);
    await q.evaluate(i => ArchiBoard.present(i), B.pres.findIndex(s => s.open === 'ui1')); await q.waitForTimeout(500); need(await picOk(q), `한 파일 ${lang}: 발표 모드의 그림이 안 나온다`); await q.evaluate(() => ArchiBoard.stopPres());
    await q.evaluate(() => document.querySelector('#navStudio').click()); await q.waitForTimeout(1800); if (lang === 'ko') need(await q.evaluate(() => document.querySelector('#studioCode').value) === SELF, '한 파일: 스튜디오의 글이 원본과 다르다'); need(await q.frames()[1].evaluate(() => !!(window.ArchiBoard && window.ArchiDiagram)), '한 파일: 스튜디오 미리보기가 안 그려졌다');
    await q.click('[data-preset="memo"]'); await q.waitForTimeout(1200); if (lang === 'ko') need(await q.evaluate(() => document.querySelector('#studioCode').value) === MEMO, '한 파일: 스튜디오의 메모 앱 글이 원본과 다르다'); const j = fs.readFileSync(await save(q, '#stExportSingle'), 'utf8'); need(/data:image\/svg\+xml;base64/.test(j), '한 파일: 스튜디오에서 저장한 파일에 그림이 없다');
    await q.evaluate(() => document.querySelector('#navDocs').click()); need(await q.locator('#docsView').isVisible(), '한 파일: 가이드가 안 열린다'); await q.goto(`file://${f}?board=memo&lang=${lang}`); await q.waitForFunction(() => window.ArchiBoard); need(/메모|memo/i.test(await q.evaluate(() => BOARD.title)), '한 파일: 메모 앱이 안 열린다'); await o.close();
  }
}
{ // 5) 영어 링크
  for (const [u, want] of [['/en/', '/?lang=en'], ['/en/?board=memo#x', '/?board=memo&lang=en#x'], ['/en/?lang=ko', '/?lang=en']]) { const { p, close } = await open(u); need(p.url() === at + want && await p.evaluate(() => ArchiBoard.lang) === 'en', `${u}: ${p.url().replace(at, '')}로 갔다`); await close(); }
  const c = await b.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(at + '/en/'); need(await p.getAttribute('a', 'href') === '../?lang=en' && !/[가-힣]/.test((await p.content()).replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/g, '')), '스크립트를 끈 en/에 링크가 없거나 한글이 있다'); await c.close();
}
for (const w of [320, 360, 390, 430]) { // 6) 폰
  const { p, close } = await open('/', { w, h: 780 }), top = id => p.evaluate(id => Math.round(document.querySelector(`.fr[data-fid="${id}"]`).getBoundingClientRect().top - Math.max(...['#abBrand', '#bMore'].map(q => document.querySelector(q).getBoundingClientRect().bottom))), id), now = () => p.textContent('#pickCnt');
  const t0 = await top(B.start); need(t0 >= 4 && t0 <= 24 && /^1 /.test(await now()), `${w}: 첫 창이 위 단추 아래 ${t0}px · ${await now()}`);
  await p.click('#bPick'); await p.waitForTimeout(250); await p.click('#wpList .wp-c >> nth=1'); await p.waitForTimeout(500); const id = await p.evaluate(() => document.querySelector('.wp-c[aria-current]').dataset.wf), t1 = await top(id); need(t1 >= 0 && t1 <= 24, `${w}: 고른 창(${id})이 위 단추 아래 ${t1}px`);
  await p.evaluate(() => ArchiBoard.startPres()); let over = 0; for (let i = 0; i < B.pres.length; i++) { await p.waitForTimeout(40); over = Math.max(over, await p.evaluate(() => { const x = document.querySelector('#panel'), r = x.getBoundingClientRect(); return x.hidden ? 0 : Math.max(r.right - innerWidth, -r.left); })); await p.evaluate(() => document.querySelector('#pNext').click()); } need(over <= 0, `${w}: 발표 모드의 옆 칸이 ${Math.round(over)}px 나간다`); await close();
}
{ const { p, close } = await open('/'); need(await p.evaluate(() => { const q = s => document.querySelector(s); ArchiBoard.setMode('build'); let n = 0; for (const u of BOARD.usecases) { ArchiBoard.openStory(u.id, -1); q('#pB [data-uc]').click(); q('#tSeq').click(); for (let i = document.querySelectorAll('#tD i').length; i--; n++) q('#tNext').click(); q('#tClose').click(); } return n; }) > 10, '순서도를 객체 지도에서 따라가지 못했다'); await close(); }
for (const [eng, br] of [['크롬', b], ['WebKit', wk]]) for (const lang of br ? ['ko', 'en'] : []) { // 7) 처음 만진 뒤의 글꼴
  const at7 = `${eng} ${lang}: `, { p, got, close } = await open(`/?lang=${lang}`, { w: 360, h: 740, br }), fonts = () => got.filter(u => /gstatic|googleapis/.test(u)), whole = () => p.evaluate(() => !!document.querySelector('#abFont'));
  const quiet = async () => { for (let n = -1, same = 0; same < 4;) { await p.waitForTimeout(400); same = fonts().length === n ? same + 1 : 0; n = fonts().length; } };
  await quiet(); const n0 = fonts().length; await p.mouse.click(180, 300); await quiet(); const n1 = fonts().length;
  need(n1 > n0, `${at7}보드를 만졌는데 나머지 글자를 안 불렀다`); need(!await whole(), `${at7}보드를 처음 만지자 글꼴을 통째로 불렀다`); need(n1 - n0 <= 30, `${at7}처음 만진 뒤 글꼴을 ${n1 - n0}번 불렀다(30번까지)`);
  await p.evaluate(() => ArchiBoard.startPres()); for (let i = 0; i < B.pres.length; i++) { await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('#pNext').click()); } await quiet();
  const late = fonts().slice(n1), txt = late.filter(u => /text=/.test(u)).map(u => decodeURIComponent(u.split('text=')[1])); need(late.length <= 5, `${at7}발표를 넘기는 동안 글꼴을 ${late.length}번 더 불렀다(5번까지) — ${txt.join(' / ').slice(0, 120)}`); need(!await whole(), `${at7}발표를 넘기다 글꼴을 통째로 불렀다`);
  const odd = fonts().filter(u => /text=/.test(u) && /[\p{Cc}\p{Cf}]/u.test(decodeURIComponent(u.split('text=')[1]))); need(!odd.length, `${at7}모양이 없는 글자의 글꼴을 불렀다`); await close();
}
for (const how of ['거절', '끊김']) { // 나중에 부른 작은 묶음을 못 받아도 통째로 부르지 않는다 · 첫 화면 것을 못 받으면 통째로 부른다
  const { p, got, close } = await open('/', { w: 360, h: 740 }); await p.waitForTimeout(1500); await p.mouse.click(180, 300); await p.waitForTimeout(4000);
  let hit = 0; await p.route(/googleapis/, r => { hit++; return how === '거절' ? r.fulfill({ status: 400, body: '' }) : r.abort(); }); await p.evaluate(() => { document.querySelector('#abBrand').append('鑿'); }); await p.mouse.click(180, 320); await p.waitForTimeout(1200);
  need(hit > 0, '새로 나온 글자의 글꼴을 안 불렀다'); need(!await p.evaluate(() => document.querySelector('#abFont')), `작은 묶음 하나가 ${how}되자 글꼴을 통째로 불렀다`); await close();
  const o = await open('/', { w: 360, h: 740, block: /googleapis|gstatic/ }); await o.p.mouse.click(180, 300); await o.p.waitForTimeout(800); need(await o.p.evaluate(() => !!document.querySelector('#abFont')), '첫 화면 글꼴을 못 받았는데 통째로 부르지 않았다'); await o.close();
}
for (const lang of ['ko', 'en']) for (const how of ['끌기', '굴리기', '발표']) { // 8) 손을 대고 있거나 보드가 움직이는 동안에는 글꼴을 부르지 않고, 멈춘 뒤 3초 안에 다 부른다
  const { p, got, close } = await open(`/?lang=${lang}`, { w: 360, h: 740, touch: true }), at8 = `${lang} ${how}: `, n = () => got.filter(u => /gstatic|googleapis/.test(u)).length; await p.waitForTimeout(2000); const n0 = n();
  if (how === '끌기') { const d = await p.context().newCDPSession(p), t = (type, l) => d.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y]) => ({ x, y, id: 1 })) }); await t('touchStart', [[200, 420]]); for (let i = 1; i <= 40; i++) { await p.waitForTimeout(16); await t('touchMove', [[200 - i * 3, 420 - i * 2]]); } await p.waitForTimeout(700); need(n() === n0, `${at8}손을 대고 있는 동안 글꼴을 ${n() - n0}번 불렀다`); await t('touchEnd', []); }
  else if (how === '굴리기') { await p.evaluate(async () => { const b = document.querySelector('#board'); for (let i = 0; i < 40; i++) { b.dispatchEvent(new WheelEvent('wheel', { deltaY: 6, clientX: 180, clientY: 400, bubbles: true, cancelable: true })); await new Promise(ok => setTimeout(ok, 20)); } }); need(n() === n0, `${at8}굴리는 동안 글꼴을 ${n() - n0}번 불렀다`); }
  else await p.evaluate(() => { document.querySelector('#board').dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true })); ArchiBoard.startPres(); });
  await p.waitForTimeout(3000); const n1 = n(); need(n1 - n0 >= 8, `${at8}멈춘 뒤 3초가 지나도 나머지 글자를 다 안 불렀다(${n1 - n0}번)`); await p.waitForTimeout(1500); need(n() === n1, `${at8}멈추고 3초가 지난 뒤에도 글꼴을 더 부른다`); need(!await p.evaluate(() => document.querySelector('#abFont')), `${at8}글꼴을 통째로 불렀다`); await close();
}
await b.close(); if (wk) await wk.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
if (fails.length) { console.error([...new Set(fails)].join('\n')); console.error(`가벼운 쪽 시험: 걸린 것 ${fails.length}`); process.exit(1); }
console.log('가벼운 쪽 시험: 걸린 것 0');
