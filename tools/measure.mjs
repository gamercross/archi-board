#!/usr/bin/env node
// 공개 페이지(index.html)가 느린 폰에서 얼마 만에 눌리는지 잰다.
// 조건: 360x740 · CPU 4배 느리게 · 느린 4G(받기 1.6Mbps · 올리기 750kbps · 지연 150ms) · 캐시 끔 · GitHub Pages처럼 gzip으로 내주는 서버. 다섯 번의 가운데 값.
// 쓰는 법: node tools/measure.mjs                      → 이 폴더를 잰다
//          node tools/measure.mjs --root <다른 폴더>    → 다른 판을 같은 조건으로(전후 견주기)
//          node tools/measure.mjs --url <주소>          → 올라가 있는 주소를 그대로
//          --touch                               → 첫 손길 뒤도 잰다: 다 멈춘 다음 보드를 한 번 누르고 글꼴이 다 올 때까지(부름 · 받은 양 · 다 올 때까지 · 막힌 시간 · 통째로 불렀나). 새로 열어 처음 끄는 동안 가장 긴 일도 잰다. 한국어와 영어를 차례로
//          --path '?lang=en' · --runs 5 · --json · --files(무엇을 받았나)
//          node tools/measure.mjs --size                → 브라우저 없이 크기만. index.html이 압축 300KB를 넘으면 1로 끝난다(CI)
// 재는 것: 첫 그림(FCP) · 눌림(보드가 그려지고 스크립트가 다 돈 때 = DOMContentLoaded) · 다 멈춤(글꼴까지 받고 마지막 긴 일이 끝난 때) · 막힌 시간(긴 일마다 50ms를 넘은 몫) · 받은 양(압축)
// 저장소에 설치해 두는 것은 없다 — playwright-cli가 있으면 그 안의 playwright를 쓴다.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, has = n => process.argv.includes(n);
const root = path.resolve(arg('--root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
const MAX_KB = 300;

if (has('--size')) {
  const raw = fs.readFileSync(path.join(root, 'index.html')), kb = zlib.gzipSync(raw, { level: 6 }).length / 1024; // Pages와 같은 세기
  console.log(`index.html: ${(raw.length / 1024).toFixed(0)}KB · 압축 ${kb.toFixed(0)}KB (${MAX_KB}KB까지)`);
  if (kb > MAX_KB) { console.error(`첫 화면에 받는 쪽이 압축 ${MAX_KB}KB를 넘었다 — 그림이나 안 쓰는 글이 쪽 안에 들어갔는지 본다`); process.exit(1); }
  process.exit(0);
}

let pw; try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8' }).trim()))('playwright'); } catch (_) { console.error('playwright-cli가 있어야 잰다(크기만 보려면 --size)'); process.exit(2); }
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p), t = TYPE[path.extname(f)] || 'application/octet-stream'; if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const zip = /text|svg/.test(t), raw = fs.readFileSync(f), b = zip ? zlib.gzipSync(raw, { level: 6 }) : raw;
  r.writeHead(200, { 'content-type': t, 'content-length': b.length, ...(zip ? { 'content-encoding': 'gzip' } : {}) }); r.end(b);
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const base = arg('--url', `http://127.0.0.1:${srv.address().port}/`), RUNS = +arg('--runs', 5), TOUCH = has('--touch');
const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], b = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
const watch = () => { const l = window.__l = { end: 0, block: 0, n: 0, shift: 0, at: Infinity, to: Infinity, late: 0, long: 0 }; new PerformanceObserver(x => { for (const e of x.getEntries()) { l.n++; l.end = Math.max(l.end, e.startTime + e.duration); l.block += Math.max(0, e.duration - 50); if (e.startTime + e.duration >= l.at && e.startTime < l.to) { l.late += Math.max(0, e.duration - 50); l.long = Math.max(l.long, e.duration); } } }).observe({ type: 'longtask', buffered: true }); new PerformanceObserver(x => { for (const e of x.getEntries()) if (!e.hadRecentInput) l.shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); };
const slow = async () => { // 느린 폰 한 대
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: arg('--locale', 'ko-KR') }), p = await ctx.newPage(), c = await ctx.newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  return { ctx, p, c };
};
for (const q of has('--path') || !TOUCH ? [arg('--path', '')] : ['?lang=ko', '?lang=en']) {
const url = base + q, runs = [];
for (let i = 0; i < RUNS; i++) {
  const { ctx, p, c } = await slow();
  const of = {}, files = []; c.on('Network.responseReceived', e => { of[e.requestId] = [e.response.url, e.type, e.timestamp]; }); c.on('Network.loadingFinished', e => { const x = of[e.requestId]; if (x && !x[0].startsWith('data:')) files.push({ url: x[0], type: x[1], kb: e.encodedDataLength / 1024, at: e.timestamp }); });
  await p.addInitScript(watch);
  await p.goto(url, { waitUntil: 'load', timeout: 90000 });
  const quiet = async () => { for (let n = -1, same = 0; same < 4;) { await p.waitForTimeout(500); same = files.length === n ? same + 1 : 0; n = files.length; } }; await quiet(); // 2초 동안 새로 받은 것이 없을 때까지
  const v = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], f = performance.getEntriesByName('first-contentful-paint')[0], fonts = performance.getEntriesByType('resource').filter(e => /\.woff2|gstatic|googleapis/.test(e.name)).map(e => e.responseEnd); return { fcp: f ? f.startTime : 0, ready: n.domContentLoadedEventEnd, font: Math.max(0, ...fonts), end: window.__l.end, block: window.__l.block, shift: window.__l.shift, drawn: !!document.querySelector('#board') }; });
  const kb = t => files.filter(t).reduce((a, x) => a + x.kb, 0), isFont = x => /gstatic|googleapis|\.woff2/.test(x.url);
  if (!v.drawn) throw new Error('보드가 그려지지 않았다');
  runs.push({ fcp: v.fcp, ready: v.ready, still: Math.max(v.ready, v.font, v.end), block: v.block, shift: v.shift, page: kb(x => x.type === 'Document'), font: kb(isFont), all: kb(() => true), fonts: files.filter(isFont).length, files });
  if (TOUCH) { // 첫 손길 뒤
    const n = files.length; await p.evaluate(() => { window.__l.at = performance.now(); }); const t0 = Date.now(); let last = t0; c.on('Network.loadingFinished', () => { last = Date.now(); });
    await p.touchscreen.tap(180, 300); await quiet(); const l = files.slice(n).filter(isFont);
    Object.assign(runs[i], { tN: l.length, tKb: l.reduce((a, x) => a + x.kb, 0), tEnd: l.length ? last - t0 : 0, tBlock: await p.evaluate(() => window.__l.late), tWhole: +await p.evaluate(() => !!document.querySelector('#abFont')) });
  }
  await ctx.close();
  if (TOUCH) { // 새로 열어 0.7초 동안 처음 끌기 — 손끝에서 걸리는지
    const { ctx, p, c } = await slow(); await p.addInitScript(watch); await p.goto(url, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(9000);
    const touch = (type, l) => c.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y]) => ({ x, y, id: 1 })) }); await p.evaluate(() => { addEventListener('touchstart', () => { window.__l.at = performance.now(); }, { capture: true, once: true }); addEventListener('touchend', () => { window.__l.to = performance.now(); }, { capture: true, once: true }); });
    await touch('touchStart', [[200, 420]]); for (let s = 1; s <= 40; s++) { await p.waitForTimeout(16); await touch('touchMove', [[200 - s * 3, 420 - s * 2]]); } await touch('touchEnd', []); await p.waitForTimeout(500);
    runs[i].tDrag = await p.evaluate(() => window.__l.long); await ctx.close();
  }
}
const m = Object.fromEntries(['fcp', 'ready', 'still', 'block', 'shift', 'page', 'font', 'all', 'fonts', ...(TOUCH ? ['tN', 'tKb', 'tEnd', 'tBlock', 'tWhole', 'tDrag'] : [])].map(k => [k, +med(runs.map(r => r[k])).toFixed(k === 'shift' ? 3 : 0)]));
if (has('--files')) runs[0].files.sort((x, y) => x.at - y.at).forEach(x => console.log(`${x.kb.toFixed(1).padStart(8)}KB  ${x.type.padEnd(10)} ${x.url.slice(0, 160)}`));
if (has('--json')) console.log(JSON.stringify({ url, runs: RUNS, ...m }));
else { const s = x => (x / 1000).toFixed(1) + '초'; console.log(`첫 그림 ${s(m.fcp)} · 눌림 ${s(m.ready)} · 다 멈춤 ${s(m.still)} · 막힌 시간 ${m.block}ms · 쪽 ${m.page}KB · 글꼴 ${m.font}KB(${m.fonts}개) · 전부 ${m.all}KB · 밀림 ${m.shift}  [${runs.map(r => (r.ready / 1000).toFixed(1) + '/' + (r.still / 1000).toFixed(1)).join(' ')}]`);
  if (TOUCH) console.log(`  첫 손길 뒤: 부름 ${m.tN}번 · ${m.tKb}KB · 다 올 때까지 ${s(m.tEnd)} · 막힌 시간 ${m.tBlock}ms · 글꼴을 통째로 ${m.tWhole ? '부름' : '부르지 않음'} · 끄는 동안 가장 긴 일 ${m.tDrag}ms(50ms가 안 되면 0)`); }
}
await b.close(); srv.close();
