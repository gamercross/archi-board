#!/usr/bin/env node
// archi-board 창 사진 찍기 — 보드를 브라우저로 열어 창마다 한 장씩 <창 id>.png로 남긴다. plan.mjs --shots가 이 사진을 계획서에 넣는다.
// 쓰는 법: node shots.mjs <보드 폴더 또는 board-data.js> <나갈 폴더> [--ids 창id,창id] [--pad 24] [--log]
// playwright-cli가 깔려 있어야 한다(없으면 알리고 2로 끝난다). 엔진은 이 저장소의 engine/v1을 쓰므로 인터넷이 없어도 찍힌다.
// 만드는 사람 쪽에서 창을 제 크기(배율 1)로 놓고, 귀퉁이 단추 · 옆 칸을 가린 뒤 그 창만 찍는다. 보드 파일은 고치지 않는다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [src, outArg, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null; };
if (!src || !outArg || outArg.startsWith('--')) { console.error('쓰는 법: node shots.mjs <보드 폴더 또는 board-data.js> <나갈 폴더> [--ids 창id,창id] [--pad 24] [--log]'); process.exit(2); }
const dataFile = fs.statSync(src).isDirectory() ? path.join(src, 'board-data.js') : src;
const boardDir = path.dirname(path.resolve(dataFile)), outDir = path.resolve(outArg), engDir = path.resolve(here, '../../../engine/v1');
const pad = Number(opt('--pad') || 24);

const win = {};
vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), { window: win }, { filename: dataFile });
const B = win.BOARD;
if (!B) { console.error('window.BOARD가 없다'); process.exit(1); }
const only = opt('--ids') ? opt('--ids').split(',') : null;
const want = (B.frames || []).map((f, i) => ({ id: f.id, title: f.title, i })).filter(f => !only || only.includes(f.id));   // i: 보드에 그려지는 차례 = frames 차례
if (!want.length) { console.error('찍을 창이 없다'); process.exit(1); }
try { execFileSync('playwright-cli', ['--version'], { stdio: 'ignore' }); }
catch (e) { console.error('playwright-cli가 없다 — 창을 손으로 찍어 <나갈 폴더>/<창 id>.png로 두면 plan.mjs --shots가 같은 방식으로 넣는다'); process.exit(2); }
// 서버가 같은 프로세스에서 답해야 하므로 기다리는 동안 멈추지 않게 부른다. 브라우저가 남기는 파일은 임시 폴더에 둔다
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-shots-'));
const cli = args => new Promise((ok, no) => execFile('playwright-cli', ['-s=archi-board-shots', ...args], { encoding: 'utf8', cwd: tmp, maxBuffer: 1 << 24 }, (e, out, err) => (e ? no(new Error((err || out || e.message).toString())) : ok(out))));

// 보드 폴더와 엔진만 내어 주는 작은 서버 (이 컴퓨터 안에서만)
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif' };
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>shots</title><link rel="stylesheet" href="/__engine/board.css"></head><body><script src="/${path.basename(dataFile)}"></script>${fs.existsSync(path.join(boardDir, 'diagrams.js')) ? '<script src="/diagrams.js"></script>' : ''}<script src="/__engine/board.js"></script></body></html>`;
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (u === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(html); }
  const base = u.startsWith('/__engine/') ? engDir : boardDir, file = path.resolve(base, '.' + u.replace(/^\/__engine/, ''));
  if (!file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': (TYPE[path.extname(file).toLowerCase()] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(file).pipe(r);
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/?lang=${/^\s*lang\s*:\s*['"]en['"]/m.test(fs.readFileSync(dataFile, 'utf8')) ? 'en' : 'ko'}`; // 글 표가 있는 보드도 보드의 말로 찍는다

// 브라우저 안에서 도는 차례. 아래 함수는 글로 바뀌어 playwright-cli run-code에 넘어간다 — 바깥 변수는 못 쓰고 __ARGS__ 자리만 채워진다
const inPage = async page => {
  const { want, pad, dir } = __ARGS__, done = [];
  await page.waitForFunction(() => window.ArchiBoard && document.querySelectorAll('section.fr').length > 0);
  await page.evaluate(() => { try { window.ArchiBoard.setMode('build'); } catch (e) {} });
  // 보드만 남긴다 — 귀퉁이 단추 · 옆 칸 · 안내 · 창 사이 굵은 흐름선 · 멀리서 보는 요약을 가리고 움직임을 끈다(위 귀퉁이는 보드 밖(.top)이지만 보드를 맨 위로 올려 덮는다)
  await page.addStyleTag({ content: '#board{position:fixed!important;inset:0!important;z-index:9999!important;margin:0!important}' +
    '#board>*:not(#world),#flows,#sums{display:none!important}*{animation:none!important;transition:none!important}' });
  await page.evaluate(() => { const s = document.createElement('style'); s.id = '__cam'; document.head.appendChild(s); });
  for (const w of want) {
    const box = await page.evaluate(i => {
      const el = document.querySelectorAll('section.fr')[i];
      document.querySelectorAll('section.fr.on').forEach(s => s.classList.remove('on'));
      return el && el.offsetHeight ? { x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: el.offsetWidth, h: el.offsetHeight } : null;
    }, w.i);
    if (!box) { done.push(w.id + ' — 보드에서 창을 못 찾음'); continue; }
    const W = Math.min(Math.ceil(box.w + pad * 2), 4000), H = Math.min(Math.ceil(box.h + pad * 2), 8000);
    await page.setViewportSize({ width: W, height: H });
    // 엔진은 화면 크기가 바뀔 때마다 제 배율로 되돌린다. 덮어쓰는 규칙으로 창을 왼쪽 위에 제 크기로 붙들어 둔다
    await page.evaluate(css => { document.getElementById('__cam').textContent = css; }, '#world{transform:translate(' + (pad - box.x) + 'px,' + (pad - box.y) + 'px) scale(1)!important}');
    await page.waitForTimeout(200);
    await page.evaluate(() => document.getElementById('board').classList.remove('far', 'oz', 'vfar'));
    // 한글 웹 글꼴은 글자가 보일 때마다 조각으로 내려온다 — 다 올 때까지(길어도 40초) 기다린 뒤 찍는다
    await page.waitForFunction(() => { const l = document.getElementById('abFont'); return !l || l.dataset.done; }, null, { timeout: 40000 }).catch(() => {});
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 40000))]));
    await page.waitForTimeout(150);
    await page.screenshot({ path: dir + '/' + w.id + '.png', clip: { x: 0, y: 0, width: W, height: H }, timeout: 90000 });
    done.push(w.id + ' ' + W + 'x' + H);
  }
  return done.join(' | ');
};
const codeFile = path.join(tmp, 'shots.js');
fs.writeFileSync(codeFile, inPage.toString().replace('__ARGS__', JSON.stringify({ want, pad, dir: tmp })));
let log = '';
try {
  await cli(['open', url]);
  log = await cli(['run-code', '--filename=' + codeFile]);
} catch (e) { console.error('찍지 못했다:', e.message.split('\n').slice(0, 6).join('\n')); process.exitCode = 1; }
finally { try { await cli(['close']); } catch (e) {} server.close(); }

fs.mkdirSync(outDir, { recursive: true });
let n = 0;
want.forEach(w => { const f = path.join(tmp, w.id + '.png'); if (fs.existsSync(f)) { fs.copyFileSync(f, path.join(outDir, w.id + '.png')); n++; } else console.error(`못 찍음 — ${w.id} (${w.title})`); });
console.log(`창 사진 ${n}/${want.length}장 → ${outDir}`);
if (rest.includes('--log') && log) console.error(log.split("### Ran Playwright code")[0].slice(0, 1500));
if (n < want.length) process.exitCode = 1;
