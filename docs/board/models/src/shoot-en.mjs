#!/usr/bin/env node
// 보드에 넣은 화면 사진의 영어판을 찍는다 — 한국어판과 같은 자리 · 같은 크기. 나온 것은 models/*.en.webp, 영어로 볼 때 쓰는 표는 docs/board/board-pics.en.js.
// 쓰는 법: node docs/board/models/src/shoot-en.mjs   (playwright-cli와 cwebp가 있어야 한다)
//   링크 미리보기 showcase/og.en.png도 함께 찍는다
//   scr-front · scr-impact: 보드를 영어로 열어 그 창만 찍는다 · screen: screen.svg의 글을 옮겨 뽑는다 · scr-doc: 분석서의 추적표. 분석서 뽑기(plan.mjs)는 한국어로만 나오므로 같은 줄을 보드의 영어 글로 채운 표를 찍는다
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), root = path.resolve(out, '../../..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-en-'));
const pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8' }).trim()))('playwright');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(p.endsWith('.html') ? fs.readFileSync(f, 'utf8').replaceAll('https://gamercross.github.io/archi-board/engine/', '/engine/') : fs.readFileSync(f)); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch()), at = `http://127.0.0.1:${srv.address().port}`;
const save = async (p, name) => { const png = path.join(tmp, name + '.png'); await p.screenshot({ path: png }); execFileSync('cwebp', ['-quiet', '-q', '88', '-m', '6', png, '-o', path.join(out, name + '.webp')]); console.log(name, (fs.statSync(path.join(out, name + '.webp')).size / 1024).toFixed(0) + 'KB'); };
const page = async (w, h, dark, k = 1) => (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: k, locale: 'en-US', colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' })).newPage();

for (const dark of [false, true]) {
  const p = await page(1600, 690, dark); await p.goto(at + '/docs/board/?lang=en'); await p.waitForFunction(() => window.ArchiBoard && document.getElementById('abFont').dataset.done);
  for (const [name, frame, go] of [['scr-front', 'v_arch', ''], ['scr-impact', 'v_design', "ArchiBoard.impact('fr3')"]]) {
    await p.evaluate(`ArchiBoard.openFrame('${frame}');${go}`); await p.waitForTimeout(600);
    await p.addStyleTag({ content: '.app>:not(.board),.board>:not(.world){display:none!important}' }); // 보드만 — 귀퉁이 단추와 옆 칸은 빼고
    await p.evaluate(id => { const f = document.querySelector(`.fr[data-fid="${id}"]`), k = 1568 / f.offsetWidth, w = document.getElementById('world'); w.style.transform = `translate(${16 - f.offsetLeft * k}px,${14 - f.offsetTop * k}px) scale(${k})`; document.getElementById('board').classList.remove('far', 'oz', 'vfar'); }, frame);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200); await save(p, name + (dark ? '.dark' : '') + '.en');
  }
  // 화면 그림 — 글만 옮기고, 어두운 판은 색만 바꾼다
  const SAY = { '처음 보는 사람': 'Newcomers', '만드는 사람': 'Builders', '쓰는 사람': 'User', 'Claude 스킬': 'Claude skill', '보드 내용 파일': 'Board content', '그림을 그려': 'Drawing', '주는 엔진': 'engine', '틀린 곳': 'Error', '찾는 도구': 'finder', '가시성': 'Visibility', '지금 상태가 보인다': 'You can see the current state', '눌린 단추 = 처음 보는 사람 쪽': 'Pressed button = newcomers’ side', '피드백': 'Feedback', '누르면 바로 알려 준다': 'It responds when you click', '이어진 선과 상자만 밝게 남는다': 'Only connected lines and boxes stay bright', '화면 그림': 'Screen drawing' };
  const DARK = { EEF2F8: '1C2129', F5F7FB: '242933', E2E8F2: '2C303D', '5BB8E8': '0D707A', F4EAD2: '625719', '1F6FB2': '7DB5F0', BBDCF3: '0A5B62', DCF0E7: '3A643B', E6E1F6: '484381', DCEBF8: '0F464D', '1A2766': 'EEF0F4', '46527F': 'CFD4DC' };
  let svg = fs.readFileSync(path.join(out, 'src/screen.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/>([^<>]*[가-힣][^<>]*)</g, (_, t) => { if (!SAY[t]) throw new Error('옮기지 않은 글: ' + t); return `>${SAY[t]}<`; }).replace(/font-size="30" class="mu"/g, 'font-size="27" class="mu"');
  if (dark) svg = svg.replace(/#([0-9A-F]{6})/g, (m, c) => '#' + (DARK[c] || c));
  const q = await page(1600, 648, dark); await q.setContent(`<!doctype html><style>body{margin:0}svg{display:block;width:1600px;height:auto}</style>${svg}`); await q.waitForTimeout(400); await save(q, 'screen' + (dark ? '.dark' : '') + '.en');
}
{ // 추적표 — 분석서(plan/요구사항분석서.md) 6절의 첫 줄들을 보드의 영어 글로
  const w = {}; new Function('window', fs.readFileSync(path.join(root, 'docs/board/board-text.en.js'), 'utf8'))(w); const T = w.BOARD_TEXT.en, en = t => T[t] || T[t.replace(/\.$/, '')] || ({ 시연: 'Demo', 시험: 'Test', 검사: 'Inspection', 있음: 'Done', 일부: 'Partial', 없음: 'Missing' })[t] || t;
  const md = fs.readFileSync(path.join(root, 'docs/board/plan/요구사항분석서.md'), 'utf8').split('## 6. 요구사항 추적표')[1], rows = md.split('\n').filter(l => /^\| N?FR-/.test(l)).map(l => l.slice(2, -2).split(' | ')).map(c => [...c.slice(0, 5), ...c.slice(-2)].map(en));   // 그림 · 순서도 칸(6 · 7번째)은 영어 사진에 넣지 않는다 — 사진의 칸은 그대로 일곱
  rows.flat().forEach(t => { if (/[가-힣]/.test(t)) throw new Error('옮기지 않은 글: ' + t); });
  const p = await page(800, 345, false, 2); await p.setContent(`<!doctype html><style>body{margin:0;padding:0 64px;font:11.5px/1.57 "Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#1F2A4D}h2{margin:0 0 12px;padding:4px 0 13px;border-bottom:2px solid #B9C3E6;font-size:19px;line-height:1.2}table{border-collapse:collapse;width:672px;table-layout:fixed}td,th{border:1px solid #C2CAE8;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:break-word}th{background:#E6EAF7}</style>
<h2>6. Requirements traceability</h2><table><colgroup><col style="width:50px"><col style="width:134px"><col style="width:192px"><col style="width:70px"><col style="width:92px"><col style="width:82px"><col></colgroup><tr>${['No.', 'Requirement', 'Acceptance criteria', 'Verified by', 'Satisfied by', 'Test', 'Status'].map(t => `<th>${t}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(t => `<td>${t.replace(/&/g, '&amp;')}</td>`).join('')}</tr>`).join('')}</table>`);
  await p.waitForTimeout(300); await save(p, 'scr-doc.en');
}
{ // 링크 미리보기 — showcase/og.png와 같은 창 · 같은 자리를 영어로
  const p = await page(1200, 630, false); await p.goto(at + '/docs/board/?lang=en'); await p.waitForFunction(() => window.ArchiBoard && document.getElementById('abFont').dataset.done); await p.evaluate(() => ArchiBoard.openFrame('v_flow')); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '.app>:not(.board),.board>:not(.world){display:none!important} #flows,[data-fid]:not([data-fid="v_flow"]){display:none!important}' }); // 이 창 하나만
  await p.evaluate(() => { const f = document.querySelector('.fr[data-fid="v_flow"]'), k = 1145 / f.offsetWidth; document.getElementById('world').style.transform = `translate(${28 - f.offsetLeft * k}px,${(630 - f.offsetHeight * k) / 2 - f.offsetTop * k}px) scale(${k})`; document.getElementById('board').classList.remove('far', 'oz', 'vfar'); });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(root, 'showcase/og.en.png') });
}
await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
