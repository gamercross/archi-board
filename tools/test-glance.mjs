#!/usr/bin/env node
// engine v2 glance — the cards view of a board that arrives in chunks (engine/v2/glance.js · glance.css).
//   node tools/test-glance.mjs [--no-browser] [--shots <dir>]
// ① what the files say (runs anywhere)  ② walked in a browser at 1440 · 1024 and on phones (390×844 · 360×800 · 320×568 · on its side 844×390) — needs playwright-cli; skipped where it is not installed.
//   Every block of the example is opened. Wide screens: its drawing sits whole in its cell (four corners inside, nothing to scroll), "Larger" zooms until the smallest letters are 14px or more.
//   Phones: a drawing is readable the moment it shows — its smallest letters are 14px or more as drawn on screen, in the cell and in the large view, and its start is in sight;
//   a drawing wider than its cell slides sideways while the cell slides up and down, and a line above it says so. The pills that point at cards out of sight never cover
//   the title, the counts or "How to use", nor each other. After closing, the cards stand where they stood — same place, same zoom, same scroll.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), EX = 'examples/blocks';
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), args = process.argv.slice(2), flag = n => args.includes(n), opt = n => (args.includes(n) ? args[args.indexOf(n) + 1] : '');
let pass = 0, fail = 0;
const ok = (c, name, more) => { if (c) pass++; else { fail++; console.log(`FAIL · ${name}${more ? ' — ' + more : ''}`); } };

// ① the files
{
  const gl = read('engine/v2/glance.js'), css = read('engine/v2/glance.css'), sum = read(`${EX}/board-data.js`), html = read(`${EX}/index.html`), code = gl.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  ok(!/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|cookie|sendBeacon/.test(code), 'glance.js sends nothing and stores nothing');
  ok(!/location\.(assign|reload)\(|location\.href\s*=/.test(code) && (code.match(/location\.replace\(/g) || []).length === 1 && /root\.location\.replace\(shell\.href\)/.test(code), 'glance.js never loads the page again — chunk files come as script tags (the one hand-over is ?engine=2, to the v2 shell)');
  ok(/script\(dir \+ String\(K\.of\[id\]\)/.test(gl) && /script\(V1 \+ 'diagram\.js'\)/.test(gl), 'glance.js: a chunk file and the drawer are fetched when a card is opened');
  ok(/<script src="board-data\.js"><\/script>\s*<script src="[^"]*v2\/glance\.js"><\/script>/.test(html) && !/board\.css|chunks\.js|board\.js"/.test(html.replace(/<!--[\s\S]*?-->/g, '')), 'page: the summary and glance.js, nothing else');
  // the same words in three places — the screen (both views), the data ab blocks writes, and the texts that explain it
  ok(/say\('있음', 'Done'\)/.test(gl) && /say\('채울 것', 'To fill'\)/.test(gl) && /say\('없음', 'Missing'\)/.test(gl) && !/'일부'|'아직'/.test(code), 'glance.js: the three states are 있음 · 채울 것 · 없음');
  ok(/states: \{done: "있음", part: "채울 것", todo: "없음"\}/.test(sum), 'the summary names the states for the board view: 있음 · 채울 것 · 없음');
  ok(/채울 것/.test(read(`${EX}/README.md`)) && !/「일부」|「아직」/.test(read(`${EX}/README.md`)) && /states/.test(read('skills/archi-board/references/data-format.md')), 'the texts use the same words and tell where they are set');
  // the look is the approved sample's: its colours and sizes are in glance.css as they were
  ok(['--bg: #0e1524', '--face: #141c2e', '--ok: #7fcf9f', '--do: #e3a857', 'width: 1440px; height: 728px'].every(t => css.includes(t)) && ["'#6ea8e8'", "'#b59be8'", "'#5cc3c3'", "'#e88a80'", "'#e59ac6'", "'#b9c27a'"].every(t => gl.includes(t)), 'the sample\'s colours and board size are kept');
  ok(/var PAD = 42, TW = 340, pwBase = 420, phBase = 240;/.test(gl) && /var MAXW = 12|MAXW = 12/.test(gl) && /MINF = 14/.test(gl), 'the sample\'s measures are kept (cell padding · text column · 12 lines · 14px)');
  // "How to use" tells what a narrow screen does, in both languages, and only one of the two lines shows
  ok(/<li class="roomy">/.test(gl) && /<li class="tight">' \+ say\('[^']*글자가 읽히는 크기[^']*옆으로 밀어요[^']*', '[^']*a size you can read[^']*sideways[^']*'\)/.test(gl) && /function helpFit\(\)/.test(gl), 'glance.js: "How to use" has a line for narrow screens (Korean and English) beside the one for wide screens');
  // one sentence says a drawing slides sideways — the same in the cell and in the large view, above the drawing; pills keep below the header on narrow screens; an address is opened as a press is
  ok((gl.match(/say\('그림을 옆으로 밀면 나머지가 보여요\.', 'Swipe the drawing sideways for the rest\.'\)/g) || []).length === 2 && /id="big-hint" hidden>[^\n]*\n\s*'<div class="dv dia" id="big-v"/.test(gl) && /id="dslide" hidden>[\s\S]{0,200}data-big>/.test(gl) && /#panel \.dbar \.dhint \{/.test(css) && /#big \.dhint \{/.test(css), 'glance.js: "slide sideways" is one sentence in two places — beside "Larger" in the cell, above the drawing in the large view');
  ok(/if \(tight\) free\.t = Math\.max\(free\.t, headB\(\)\);/.test(gl) && /var topGap = function/.test(gl) && /render\(false\);\s*bigFirst\(\);/.test(gl), 'glance.js: on narrow screens pills are placed below the header, the bottom panel leaves them a row, and a block\'s address opens as a press does');
  ok(/\.dv\.over \{[^}]*overflow-x: auto; overflow-y: hidden;[^}]*touch-action: pan-x pan-y;/.test(css) && /#panel\.slide \{ overflow-x: hidden; \}/.test(css), 'glance.css: a drawing wider than its cell slides sideways only; its panel slides up and down only');
}

// ② in a browser
let seen = '';
{
  let pw = null;
  if (!flag('--no-browser')) try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], {encoding: 'utf8'}).trim()))('playwright'); } catch (e) { pw = null; }
  if (!pw) seen = ' (browser walk skipped — playwright-cli is not installed, or --no-browser)';
  else {
    const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2'};
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, {'content-type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(fs.readFileSync(f));
    });
    await new Promise(done => srv.listen(0, '127.0.0.1', done));
    const host = `http://127.0.0.1:${srv.address().port}/`, base = host + EX + '/', shots = opt('--shots');
    if (shots) fs.mkdirSync(shots, {recursive: true});
    const b = await pw.chromium.launch({channel: 'chrome'}).catch(() => pw.chromium.launch());
    try {
      for (const [w, h] of [[1440, 900], [1024, 768], [390, 844], [360, 800], [320, 568], [844, 390]]) {
        const touch = w < 500 || h < 500, small = w < 700 || h < 500, T = `${w}×${h}`;
        const ctx = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: touch ? 2 : 1, isMobile: touch, hasTouch: touch, locale: 'ko-KR'});
        const p = await ctx.newPage(), got = [], errs = [];
        p.on('request', q => got.push(decodeURIComponent(new URL(q.url()).pathname)));
        p.on('pageerror', e => errs.push(String(e)));
        p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
        const rest = () => p.waitForTimeout(260);
        const st = () => p.evaluate(() => window.ArchiGlance.state());
        const place = s => [s.mode, s.x, s.y, s.k, s.sx, s.sy, s.sl, s.st, s.wl, s.wt].join(' ');
        // a drawing sits whole in its cell: four corners inside the cell and the screen, nothing to scroll (a cell that is not the large view must also be in sight without scrolling its panel)
        const whole = sel => p.evaluate(sel => {
          const box = document.querySelector(sel), svg = box && box.querySelector('svg');
          if (!svg) return 'no drawing in ' + sel;
          const a = svg.getBoundingClientRect(), c = box.getBoundingClientRect(), e = 1, pan = sel === '#dv' ? document.querySelector('#panel') : null, q = pan ? pan.getBoundingClientRect() : c;
          const bad = [];
          if (!(a.left >= c.left - e && a.top >= c.top - e && a.right <= c.right + e && a.bottom <= c.bottom + e)) bad.push('outside its cell');
          if (!(a.left >= -e && a.top >= -e && a.right <= innerWidth + e && a.bottom <= innerHeight + e)) bad.push('outside the screen');
          if (!(a.top >= q.top - e && a.bottom <= q.bottom + e && a.left >= q.left - e && a.right <= q.right + e)) bad.push('outside the panel');
          if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) bad.push('the cell scrolls');
          if (a.width < 40 || a.height < 40) bad.push('too small to be a drawing');
          return bad.length ? bad.join(' · ') + ' ' + JSON.stringify({svg: [a.left, a.top, a.right, a.bottom].map(Math.round), cell: [c.left, c.top, c.right, c.bottom].map(Math.round)}) : '';
        }, sel);
        // the smallest letters of a drawing, in px on screen
        const letters = sel => p.evaluate(sel => { const box = document.querySelector(sel), svg = box.querySelector('svg'), k = svg.getBoundingClientRect().width / Number(box.dataset.w); let min = 99; svg.querySelectorAll('text').forEach(t => { const f = parseFloat(t.getAttribute('font-size')); if (f && f < min) min = f; }); return Math.round(min * k * 100) / 100; }, sel);
        // the same, as drawn: the height of the smallest letters' own box on screen against the box of the same letters at scale 1 — never rounded up
        const drawnPx = sel => p.evaluate(sel => {
          const box = document.querySelector(sel), svg = box && box.querySelector('svg'); if (!svg) return 0;
          const k = Math.min(svg.getBoundingClientRect().width / svg.viewBox.baseVal.width, svg.getBoundingClientRect().height / svg.viewBox.baseVal.height);
          let min = 99; svg.querySelectorAll('text').forEach(t => { const f = parseFloat(getComputedStyle(t).fontSize); if (f && f < min) min = f; });
          return Math.floor(min * k * 1000) / 1000;
        }, sel);
        // where a drawing starts is in sight: a flow's start dot, else the node nearest the top left (a sequence's first name) — inside its cell, its panel and the screen
        const startAt = sel => p.evaluate(sel => {
          const box = document.querySelector(sel), svg = box && box.querySelector('svg'); if (!svg) return 'no drawing in ' + sel;
          const leaf = [...svg.querySelectorAll('[data-n]')].filter(g => !g.querySelector('[data-n]')), s = svg.getBoundingClientRect();
          let el = leaf.find(g => g.querySelectorAll('circle').length === 1 && g.querySelector('circle.g-dot') && !g.querySelector('text, rect, path')), what = 'start dot';
          if (!el) { what = 'top-left node'; el = leaf.map(g => [g, g.getBoundingClientRect()]).sort((a, b) => (a[1].left + a[1].top) - (b[1].left + b[1].top))[0]; el = el && el[0]; }
          if (!el) return 'no node in the drawing';
          const r = el.getBoundingClientRect(), c = box.getBoundingClientRect(), pan = sel === '#dv' ? document.querySelector('#panel').getBoundingClientRect() : c;
          const vis = {l: Math.max(c.left, pan.left, 0), t: Math.max(c.top, pan.top, 0), r: Math.min(c.left + box.clientWidth, pan.right, innerWidth), b: Math.min(c.top + box.clientHeight, pan.bottom, innerHeight)};
          // a node is in sight whole; of one taller than a box (a lifeline with its line, an actor) or wider than a phone, its top-left part (64px down, 240px across)
          const m = {l: r.left, t: r.top, r: Math.min(r.right, r.left + 240), b: r.height <= 80 ? r.bottom : r.top + 64}, e = 1;
          return m.l >= vis.l - e && m.t >= vis.t - e && m.r <= vis.r + e && m.b <= vis.b + e ? '' : what + ' out of sight ' + JSON.stringify({node: [m.l, m.t, m.r, m.b].map(Math.round), sight: [vis.l, vis.t, vis.r, vis.b].map(Math.round), drawing: [s.left, s.top].map(Math.round)});
        }, sel);
        // on a phone a drawing may be wider than its cell: then it alone slides sideways — never up and down — and neither its panel nor the page slides sideways
        const slides = () => p.evaluate(() => {
          const box = document.querySelector('#dv'), pan = document.querySelector('#panel'), svg = box.querySelector('svg'), bad = [];
          if (box.scrollHeight > box.clientHeight + 1) bad.push('the drawing slides up and down in its cell');
          if (svg.getBoundingClientRect().width > box.clientWidth + 1 && getComputedStyle(box).overflowX !== 'auto') bad.push('a drawing wider than its cell cannot slide');
          if (box.getBoundingClientRect().right > pan.getBoundingClientRect().right + 1 || pan.scrollWidth > pan.clientWidth + 1) bad.push('the panel slides sideways');
          if (document.documentElement.scrollWidth > innerWidth) bad.push('the page slides sideways');
          return bad.join(' · ');
        });

        // the pills (cards that are out of sight or under the panel): none covers the title, the counts or "How to use", none covers another, none is off the screen or on the panel
        const pills = () => p.evaluate(() => {
          const R = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5, bad = [];
          const ms = [...document.querySelectorAll('#marks .mark')], pan = document.querySelector('#panel'), nm = m => m.textContent.trim();
          ms.forEach((m, i) => {
            const a = R(m);
            for (const q of ['#top h1', '#sum', '#b-help']) if (hit(a, R(document.querySelector(q)))) bad.push(nm(m) + ' covers ' + q);
            if (a.left < -0.5 || a.right > innerWidth + 0.5 || a.top < -0.5 || a.bottom > innerHeight + 0.5) bad.push(nm(m) + ' is off the screen');
            if (!pan.hidden && hit(a, R(pan))) bad.push(nm(m) + ' is on the panel');
            ms.slice(i + 1).forEach(o => { if (hit(a, R(o))) bad.push(nm(m) + ' covers ' + nm(o)); });
          });
          return {n: ms.length, bad: bad.join(' · ')};
        });
        // the line that says a drawing slides sideways: above the drawing and in sight when the drawing is wider than its cell — and absent when the drawing fits
        const tip = sel => p.evaluate(sel => {
          const big = sel === '#big-v', box = document.querySelector(sel), svg = box && box.querySelector('svg'), t = document.querySelector(big ? '#big-hint' : '#dslide');
          if (!svg) return '';
          const wide = svg.getBoundingClientRect().width > box.clientWidth + 1, r = t ? t.getBoundingClientRect() : null, shown = !!r && r.height > 0 && getComputedStyle(t).visibility !== 'hidden';
          if (!wide) return shown ? 'a hint though the drawing fits' : '';
          if (!shown) return 'no hint above a drawing wider than its cell';
          const pan = big ? {top: 0, bottom: innerHeight} : document.querySelector('#panel').getBoundingClientRect();
          const inSight = r.top >= Math.max(0, pan.top) - 1 && r.bottom <= Math.min(innerHeight, pan.bottom) + 1 && r.left >= -1 && r.right <= innerWidth + 1;
          return /옆으로 밀면|sideways/.test(t.textContent) && inSight && r.bottom <= box.getBoundingClientRect().top + 1 ? '' : 'the hint is out of sight or not above the drawing ' + JSON.stringify([r.top, r.bottom, box.getBoundingClientRect().top].map(Math.round));
        }, sel);

        await p.goto(base, {waitUntil: 'load'}); await rest();
        await p.evaluate(() => { window.__same = 1; });
        ok(got.some(u => u.endsWith('/board-data.js')) && got.some(u => u.endsWith('/glance.css')) && !got.some(u => /\/chunk\/|diagram\.js|board\.js|board\.css|chunks\.js/.test(u)), `${T}: the first load is the summary, glance.js and glance.css — no chunk file, no drawer, no v1 engine`, got.join(' '));
        ok(await p.locator('.card').count() === 4 && await p.locator('#panel').isHidden(), `${T}: four cards, nothing open`);
        const names = await p.$$eval('.card .nm', l => l.map(x => x.textContent));
        ok(names.join() === '쓰기,찾기,맞추기,지키기', `${T}: the cards are the chunks, in order`, names.join());
        const chips = await p.$$eval('.card', l => l.map(c => [...c.querySelectorAll('.chip')].map(x => x.textContent.trim()).join('+')));
        ok(chips[0] === '되돌리기+자동 저장+사진 붙이기' && chips[3] === '잠금', `${T}: a card shows what is left to do (three at most)`, chips.join(' | '));
        ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `${T}: nothing overflows sideways`);
        const mode0 = (await st()).mode;
        ok(mode0 === (w >= 1440 ? 'board' : 'flow'), `${T}: ${w >= 1440 ? 'a board with lines between the cards' : 'cards in a column'}`, mode0);
        if (mode0 === 'board') ok(await p.locator('#wires .wire.lab text').allTextContents().then(t => t.sort().join()) === '1,2', `${T}: two lines between cards, with the number of block lines`);
        if (shots) await p.screenshot({path: path.join(shots, `glance-${w}x${h}-first.png`)});

        // every block of every chunk
        const first = await st();
        let blocks = 0, drawn = 0, large = 0, chunks = 0;
        const moved = [], cut = [], tiny = [], notBig = [], lost = [], drift = [], knobs = [], covered = [], untold = [];
        let pillsSeen = 0, told = 0;
        const look = async (sel, name) => { const x = await pills(); pillsSeen += x.n; if (x.bad) covered.push(`${name}: ${x.bad}`); const t = await tip(sel); if (t) untold.push(`${name}: ${t}`); else if (await p.evaluate(sel => { const t = document.querySelector(sel === '#big-v' ? '#big-hint' : '#dslide'); return !!t && t.getBoundingClientRect().height > 0 && getComputedStyle(t).visibility !== 'hidden'; }, sel)) told++; };
        // phones: what shows right after a press is readable (14px or more as drawn) and starts in sight
        const readable = async (sel, name) => { const f = await drawnPx(sel); if (f < 14) tiny.push(`${name}: ${f}px`); const s = await startAt(sel); if (s) lost.push(`${name}: ${s}`); if (sel === '#dv') { const x = await slides(); if (x) cut.push(`${name}: ${x}`); } };
        for (let g = 0; g < 4; g++) {
          const card = p.locator('.card').nth(g);
          await card.scrollIntoViewIfNeeded(); await rest();
          let before = await st();
          got.length = 0;
          await card.click(); await rest(); await rest();
          if (place(before) !== place(await st())) moved.push(`card ${names[g]}: ${place(before)} → ${place(await st())}`);
          if (g === 0) {
            const files = got.filter(u => /\/chunk\/|diagram\.js/.test(u)).map(u => path.basename(u)).sort().join();
            ok(files === 'diagram.js,맞추기.js,쓰기.js,찾기.js', `${T}: opening 쓰기 fetches its file, the two chunks it has lines with, and the drawer — not 지키기`, files);
            ok(await p.evaluate(() => window.__same === 1), `${T}: the page was not loaded again`);
            const cd = small ? '' : await whole('#dv');
            if (!small) ok(cd === '', `${T}: the chunk's own drawing (blocks and what they exchange) sits whole in its cell`, cd);
            ok(/컴포넌트/.test(await p.locator('#dcap').textContent()) && await p.locator('#dv .jump').count() >= 5, `${T}: it is a component diagram, and its boxes open their blocks`);
            if (shots) await p.screenshot({path: path.join(shots, `glance-${w}x${h}-chunk.png`)});
          }
          if (await p.evaluate(() => !!document.querySelector('#panel #dv svg'))) { chunks++; if (small) await readable('#dv', `card ${names[g]}`); }
          await look('#dv', `card ${names[g]}`);
          const n = await p.locator('#panel [data-b]').count();
          for (let j = 0; j < n; j++) {
            const row = p.locator('#panel [data-b]').nth(j), name = (await row.locator('.nm').textContent()).trim();
            await row.scrollIntoViewIfNeeded();
            before = await st();
            await row.click(); await rest();
            blocks++;
            let now = await st();
            const has = await p.evaluate(() => !!document.querySelector('#panel #dv'));
            if (has) {
              drawn++;
              if (small) { if (!now.big) notBig.push(name); }
              else { if (now.big) notBig.push(name + ' (opened large on a wide screen)'); const c = await whole('#dv'); if (c) cut.push(`${name}: ${c}`); await p.locator('#panel [data-big]').click(); await rest(); now = await st(); }
              if (now.big && small) {
                // a phone: the large view is readable at once, from its start, and stays as it opened until a person moves it
                large++;
                await readable('#big-v', `${name} (large)`);
                await look('#big-v', `${name} (large)`);
                const z0 = now.bigZoom, knob = () => p.$$eval('#big-out, #big-fit', l => l.map(x => x.getAttribute('aria-disabled')).join());
                if (shots && name === '자동 저장') await p.screenshot({path: path.join(shots, `glance-${w}x${h}-large.png`)});
                await p.waitForTimeout(500);
                if (JSON.stringify((await st()).bigZoom) !== JSON.stringify(z0)) drift.push(`${name}: ${JSON.stringify(z0)} → ${JSON.stringify((await st()).bigZoom)}`);
                if (z0.k > z0.whole + 0.001) {
                  // opened larger than whole: − and "Whole" can be pressed from the start; "Whole" shows all of it; + from there is the size and place it opened at
                  if (await knob() !== 'false,false') knobs.push(`${name}: − and Whole are ${await knob()} at the start`);
                  await p.locator('#big-fit').click(); await rest();
                  const c = (await whole('#big-v')).replace(/^too small to be a drawing .*$/, ''); if (c) knobs.push(`${name}: Whole — ${c}`); // on the smallest phones a long drawing shown whole is a thin strip
                  await p.locator('#big-in').click(); await rest();
                  const z2 = (await st()).bigZoom;
                  if ([z2.k, z2.l, z2.t].join() !== [z0.k, z0.l, z0.t].join()) knobs.push(`${name}: + after Whole — ${[z0.k, z0.l, z0.t].join()} → ${[z2.k, z2.l, z2.t].join()}`);
                  const f2 = await drawnPx('#big-v'); if (f2 < 14) knobs.push(`${name}: + after Whole — ${f2}px`);
                } else { const c = await whole('#big-v'); if (c) cut.push(`${name} (large, whole): ${c}`); if (await knob() !== 'true,true') knobs.push(`${name}: opened whole, yet − and Whole are ${await knob()}`); }
                await p.locator('#big-x').click(); await rest();
                now = await st();
                if (now.big) notBig.push(name + ' (did not close)');
                await readable('#dv', `${name} (after closing)`);
              } else if (now.big) {
                large++;
                const c = await whole('#big-v'); if (c) cut.push(`${name} (large): ${c}`);
                const f0 = await letters('#big-v');
                if (f0 < 14) { await p.locator('#big-in').click(); await rest(); }
                const f1 = await letters('#big-v');
                if (f1 < 14 - 0.01) tiny.push(`${name}: ${f0} → ${f1}px`);
                if (shots && name === '자동 저장') await p.screenshot({path: path.join(shots, `glance-${w}x${h}-large.png`)});
                await p.locator('#big-x').click(); await rest();
                now = await st();
                if (now.big) notBig.push(name + ' (did not close)');
              }
              // what the drawing says stays in sight under it (a phone's drawing may be taller than its panel: then the line is a slide of the panel away)
              const cap = await p.evaluate(small => { const c = document.querySelector('#dcap'), pn = document.querySelector('#panel'), q = pn.getBoundingClientRect(), r = c.getBoundingClientRect(); return r.height > 0 && ((r.bottom <= Math.min(q.bottom, innerHeight) + 1 && r.top >= q.top - 1) || (small && pn.scrollHeight > pn.clientHeight + 1 && getComputedStyle(pn).overflowY === 'auto')) ? '' : JSON.stringify({cap: [r.top, r.bottom].map(Math.round), panel: [q.top, q.bottom].map(Math.round)}); }, small);
              if (cap) cut.push(`${name}: the line under the drawing is cut ${cap}`);
              if (shots && name === '자동 저장') await p.screenshot({path: path.join(shots, `glance-${w}x${h}-block.png`)});
            } else if (!/그림 아직/.test(await p.locator('#panel .dnone').textContent().catch(() => ''))) cut.push(`${name}: neither a drawing nor "그림 아직"`);
            await look('#dv', name);
            if (place(before) !== place(now)) moved.push(`${name}: ${place(before)} → ${place(now)}`);
            if (now.pick.block !== name) moved.push(`${name}: picked ${JSON.stringify(now.pick)}`);
            await p.locator('#panel [data-back]').click(); await rest();
          }
          await p.locator('#panel [data-root]').first().click(); await rest();
        }
        ok(blocks === 14 && drawn === 7, `${T}: all fourteen blocks opened — seven have a drawing, the rest say "그림 아직"`, `${blocks} · ${drawn}`);
        ok(moved.length === 0, `${T}: all fourteen blocks pressed — the cards' place, zoom and scroll stay`, moved.join(' | '));
        ok(covered.length === 0 && pillsSeen > 0, `${T}: all four chunks and all fourteen blocks — no pill covers the title, the counts or "How to use", none covers another, none is off the screen or on the panel`, `${pillsSeen} pills · ` + covered.join(' | '));
        ok(untold.length === 0 && (small ? told > 0 : told === 0), small ? `${T}: every drawing wider than its cell has "slide sideways" above it, in sight — in the cell and in the large view; a drawing that fits has none` : `${T}: no "slide sideways" line on a wide screen — every drawing fits`, `${told} told · ` + untold.join(' | '));
        if (small) {
          ok(chunks === 4 && large === 7 && tiny.length === 0, `${T}: all four chunks and all fourteen blocks — the drawing that shows right after a press has letters of 14px or more as drawn (the cell, the large view, the cell after closing)`, `${chunks} · ${large} · ` + tiny.join(' | '));
          ok(lost.length === 0, `${T}: every drawing starts in sight — a flow's start dot, else the top-left node`, lost.join(' | '));
          ok(cut.length === 0, `${T}: a drawing wider than its cell slides sideways alone; the panel and the page do not; its caption is in the panel`, cut.join(' | '));
          ok(drift.length === 0, `${T}: after the large view opens nothing moves by itself`, drift.join(' | '));
          ok(knobs.length === 0, `${T}: − and "Whole" work from the start; "Whole" shows the drawing whole, + from there is the size and place it opened at`, knobs.join(' | '));
        } else {
          ok(cut.length === 0, `${T}: every drawing sits whole in its cell — four corners inside, nothing to scroll, its caption in sight`, cut.join(' | '));
          ok(large === 7 && tiny.length === 0, `${T}: "Larger" reaches letters of 14px or more for every drawing`, tiny.join(' | '));
        }
        ok(notBig.length === 0, small ? `${T}: a block with a drawing opens large at once, and closing leaves its panel` : `${T}: a block opens beside the cards; the large view opens when asked`, notBig.join(' | '));
        const last = await st();
        ok(last.pick === null && last.mode === first.mode && [last.x, last.y, last.k].join() === [first.x, first.y, first.k].join(), `${T}: back at the start the cards stand where they stood`, `${place(first)} → ${place(last)}`);

        if (small) {
          // "How to use" answers wherever it is pressed — its left end, its middle, its right end — while a panel is open (where the panel does not lie over it)
          await p.evaluate(() => scrollTo(0, 0)); await p.locator('.card').first().click(); await rest(); await rest();
          const pts = await p.evaluate(() => {
            const r = document.querySelector('#b-help').getBoundingClientRect(), pan = document.querySelector('#panel'), q = pan.getBoundingClientRect(), y = (r.top + r.bottom) / 2;
            const at = [r.left + 3, (r.left + r.right) / 2, r.right - 3].map(x => ({x, y}));
            return r.bottom <= 0 || (!pan.hidden && at.some(t => t.x >= q.left && t.x <= q.right && t.y >= q.top && t.y <= q.bottom)) ? null : at;
          });
          let opened = 0;
          for (const t of pts || []) { await p.touchscreen.tap(t.x, t.y); await rest(); if (await p.locator('#help').isVisible()) { opened++; await p.keyboard.press('Escape'); await rest(); } }
          if (w <= 390 && h >= 800) ok(!!pts && opened === 3, `${T}: with a card open, "How to use" opens from its left end, its middle and its right end`, pts ? `${opened} of 3` : 'the button is under the panel');
          else ok(!pts || opened === 3, `${T}: where the panel leaves "How to use" in sight, it opens from its left end, its middle and its right end`, `${opened} of 3`);
          await p.goto(base, {waitUntil: 'load'}); await rest();
        }
        // a block with two drawings: the tabs change the drawing only
        await p.locator('.card').first().click(); await rest();
        await p.locator('#panel [data-b]', {hasText: '자동 저장'}).click(); await rest();
        if ((await st()).big) { await p.locator('#big-x').click(); await rest(); }
        ok(await p.locator('#panel .dtabs button').count() === 2, `${T}: 자동 저장 has two drawings to pick from`);
        if (small) {
          // two slides that do not block each other: a finger moved sideways on the drawing slides the drawing, the same finger moved up slides the panel — and the page stays
          const cdp = await ctx.newCDPSession(p), pos = () => p.evaluate(() => { const d = document.querySelector('#dv'), q = document.querySelector('#panel'); return {dv: d.scrollLeft, dt: d.scrollTop, pan: q.scrollTop, pl: q.scrollLeft, x: scrollX, y: scrollY}; });
          const at = await p.evaluate(() => { const r = document.querySelector('#dv').getBoundingClientRect(); return {x: Math.round(r.left + Math.min(r.width, innerWidth - r.left) / 2), y: Math.round(r.top + r.height / 2)}; });
          const swipe = (dx, dy) => cdp.send('Input.synthesizeScrollGesture', {x: at.x, y: at.y, xDistance: dx, yDistance: dy, gestureSourceType: 'touch', speed: 1200}).then(rest);
          const a = await pos(); await swipe(-140, 0);
          const b1 = await pos(); await swipe(0, -90);
          const c1 = await pos();
          ok(b1.dv > a.dv + 50 && b1.pan === a.pan && b1.dt === 0 && b1.pl === 0 && b1.x === a.x && b1.y === a.y, `${T}: a finger moved sideways on a wide drawing slides that drawing alone`, JSON.stringify([a, b1]));
          ok(c1.pan > b1.pan + 30 && c1.dv === b1.dv && c1.dt === 0 && c1.pl === 0 && c1.x === a.x && c1.y === a.y, `${T}: a finger moved up on the same drawing slides the panel alone`, JSON.stringify([b1, c1]));
          ok(!(await st()).big && JSON.stringify((await st()).pick) === '{"chunk":"쓰기","block":"자동 저장"}', `${T}: sliding opens nothing and picks nothing`);
          await cdp.detach();
        }
        await p.locator('#panel .dtabs button').nth(1).click(); await rest();
        if (small) ok(/시퀀스/.test(await p.locator('#dcap').textContent()) && await drawnPx('#dv') >= 14 && await startAt('#dv') === '' && await slides() === '', `${T}: the second drawing (a sequence) is readable as well — 14px or more, its first name in sight`, `${await drawnPx('#dv')}px · ${await startAt('#dv')} · ${await slides()}`);
        else ok(/시퀀스/.test(await p.locator('#dcap').textContent()) && await whole('#dv') === '', `${T}: the second drawing (a sequence) fits whole as well`, await whole('#dv'));
        // the state words on screen
        const words = (await p.$$eval('#sum, .card .stats, #panel .st, #panel .rows', l => l.map(x => x.textContent).join(' ')));
        ok(/채울 것/.test(words) && /없음/.test(words) && !/일부|아직/.test(words), `${T}: states read 있음 · 채울 것 · 없음 (never 일부 · 아직)`);
        // the address says what is open, and the back button undoes one step at a time
        ok(decodeURIComponent(new URL(p.url()).hash) === '#쓰기/자동 저장', `${T}: the address names the block`, p.url());
        await p.goBack(); await rest();
        ok(JSON.stringify((await st()).pick) === '{"chunk":"쓰기","block":null}', `${T}: back closes the block`, JSON.stringify((await st()).pick));
        await p.goBack(); await rest();
        ok((await st()).pick === null && await p.locator('#panel').isHidden(), `${T}: back again closes the card`);
        await p.goto('about:blank'); await p.goto(base + '#' + encodeURIComponent('쓰기/자동 저장'), {waitUntil: 'load'}); await rest(); await rest(); // a fresh arrival by address
        if (small) {
          // a phone that arrives by a block's address sees what a press shows: the large view first, readable; closing it leaves the block's panel
          ok(JSON.stringify((await st()).pick) === '{"chunk":"쓰기","block":"자동 저장"}' && (await st()).big && await drawnPx('#big-v') >= 14 && await startAt('#big-v') === '', `${T}: an address with a block opens that block as a press does — the large view first, 14px or more, from its start`, JSON.stringify(await st()));
          await p.locator('#big-x').click().catch(() => {}); await rest();
          ok(!(await st()).big && JSON.stringify((await st()).pick) === '{"chunk":"쓰기","block":"자동 저장"}' && await p.locator('#panel').isVisible() && await p.locator('#panel .crumb').textContent().then(t => /전체/.test(t) && /쓰기/.test(t) && /자동 저장/.test(t)) && decodeURIComponent(new URL(p.url()).hash) === '#쓰기/자동 저장', `${T}: closing it leaves the block's panel — its name, where it is, and the same address`, JSON.stringify(await st()));
          // the same when the address changes under an open page (typed or followed): the large view first; back closes it; coming back to that step later shows the panel only
          await p.locator('#panel [data-root]').first().click(); await rest();
          await p.evaluate(h => { location.hash = h; }, '#' + encodeURIComponent('찾기/낱말 찾기')); await rest(); await rest();
          const typed = await st();
          await p.goBack(); await rest();
          const closed = await st();
          await p.goBack(); await rest(); await p.goForward(); await rest();
          const again = await st();
          ok(typed.big && typed.pick.block === '낱말 찾기' && !closed.big && closed.pick.block === '낱말 찾기' && !again.big && again.pick.block === '낱말 찾기', `${T}: an address changed under an open page opens the large view once — back closes it, and returning to that step shows the panel`, JSON.stringify([typed.big, typed.pick, closed.big, closed.pick, again.big, again.pick]));
        } else ok(JSON.stringify((await st()).pick) === '{"chunk":"쓰기","block":"자동 저장"}' && !(await st()).big, `${T}: an address with a block opens that block`, JSON.stringify(await st()));
        ok(errs.length === 0, `${T}: no script error, nothing in the console`, errs.join(' · '));
        await ctx.close();
      }

      // other boards on the same engine open as before — a press leaves the board where it was, unless the board says still: false (tools/test-topdown.mjs walks that one)
      const ctx = await b.newContext({viewport: {width: 1440, height: 900}, locale: 'ko-KR'});
      // a page may name the engine at its public address — hand it the engine of this checkout, so the walk checks what is here
      await ctx.route(u => /^https?:\/\/[^/]+\/archi-board\/engine\/v1\/(board\.js|board\.css|diagram\.js)$/.test(String(u.href || u).split(/[?#]/)[0]), r => r.fulfill({path: path.join(root, 'engine/v1', r.request().url().split(/[?#]/)[0].split('/').pop())}));
      for (const dir of ['examples/memo', 'docs/board', 'examples/blocks/?view=board&c=all']) {
        const p = await ctx.newPage(), errs = [];
        p.on('pageerror', e => errs.push(String(e)));
        p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errs.push(m.text()); });
        await p.goto(host + dir + (dir.includes('?') ? '' : '/'), {waitUntil: 'load'}); await p.waitForTimeout(900);
        const cam = () => p.evaluate(() => document.querySelector('#world').style.transform);
        const n = await p.locator('#els .el').count(), before = await cam();
        const el = p.locator('#els .el').first(); await el.evaluate(e => e.focus({preventScroll: true})); await p.keyboard.press('Enter'); await p.waitForTimeout(1100);
        const open = await p.$eval('#panel', x => !x.hidden), after = await cam(), still = await p.evaluate(() => window.BOARD.still !== false);
        ok(n > 0 && open && errs.length === 0, `${dir}: opens on the same engine, a box opens its description, no error`, `${n} boxes · ${errs.join(' · ')}`);
        ok(still ? before === after : before !== after, still ? `${dir}: the press does not move the board` : `${dir}: still: false — the board flies to the box as it always did`, `${before} → ${after}`);
        await p.close();
      }
      await ctx.close();
      seen = ' (browser walk at 1440 · 1024 · 390 · 360 · 320 · 844×390 included)';
    } finally { await b.close(); srv.close(); }
  }
}

console.log(`engine v2 glance — ${pass} passed · ${fail} failed${seen}`);
process.exit(fail ? 1 : 0);
