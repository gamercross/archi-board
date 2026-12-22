#!/usr/bin/env node
// engine v1 — the first frame of a "view" board, laid out top-down (engine/v1/board.js · board.css, the block named 위에서 아래로).
//   node tools/test-topdown.mjs [--no-browser] [--all] [--shots <dir>] [--board <dir with index.html and board-data.js>]
// ① what the files say (runs anywhere)  ② walked in a browser — Chrome, and WebKit where it is installed — needs playwright-cli; skipped where it is not installed.
//   1440×900: the frame fills the screen; a box name is 18px or more and its description 14px or more as drawn on screen; lines that run side by side keep 24px apart,
//   no line runs over a box or over letters, every line carries a word and the word sits by its own line; only trunk lines show and the number of the rest is written out.
//   A press opens the description and leaves the board where it was (ten boxes, place and zoom compared) — the boxes the pressed one is tied to are not dimmed, its hidden lines show.
//   "Follow the flow" may still move the board; a board that says still: false flies as it always did. Keys alone can pick a box, open and close the description.
//   From another frame, back and "to the first place" return the board; a link in the side panel keeps the board when its target is on screen and takes it there when it is outside the window.
//   The board may name its trunks and words (4th field {say, trunk}); topdown: false keeps the layout as it was.
//   1024 · 390: nothing runs off sideways; at 390 boxes stand in one column with names 16px or more and descriptions 13px or more, lines are told in words under the frame.
//   1440 · 768 · 390: no word of a name is cut in two (at 768 a frame too narrow for its names stands in one column), no frame head is cut.
//   Dark and light: letters stand 4.5:1 or more against what is behind them. With the network cut the shape is the same. Reduced motion: the same checks hold.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), args = process.argv.slice(2), flag = n => args.includes(n), opt = n => (args.includes(n) ? args[args.indexOf(n) + 1] : '');
let pass = 0, fail = 0;
const ALL = process.argv.includes('--all'); // --all: name every check that passed, too
const ok = (c, name, more) => { if (c) { pass++; if (ALL) console.log(`ok · ${name}`); } else { fail++; console.log(`FAIL · ${name}${more ? ' — ' + more : ''}`); } return !!c; };

// ① the files
{
  const js = read('engine/v1/board.js'), css = read('engine/v1/board.css'), doc = read('skills/archi-board/references/data-format.md');
  const td = css.slice(css.indexOf('위에서 아래로'), css.indexOf('/* 유저 스토리'));
  ok(/function layoutView\(f\) \{ return f\.map \? layoutMap\(f\) : topDown\(f\) \? layoutTD\(f\) : layoutViewWas\(f\); \}/.test(js) && js.includes('const topDown = f => (f.topdown != null ? f.topdown : B.topdown) !== false;'), 'a view frame is laid out top-down; a map frame keeps its own layout, and topdown: false (board or frame) keeps the layout as it was');
  ok(/\.fr\.td \.fh\{[^}]*display:grid/.test(td) && !/(^|\n)\.fr\.td \.fh \.ft\{[^}]*ellipsis/.test(td) && js.includes('wide.tight') && js.includes('const tdHead = (f, M) =>'), 'a frame head wraps and is measured — it is not cut with dots; a frame too narrow for its names stands in one column');
  ok(read('engine/v2/chunks.js').includes('if (B.topdown == null) B.topdown = false;'), 'a board that arrives in chunks keeps its frames as they were (chunks.js sets topdown: false)');
  ok(js.includes('const STILL = B.still !== false;') && js.includes('const held = () => STILL && !moveOk;') && js.includes('const stay = t => held() && !(panelAsk && away(t));') && /function fly\(t\) \{\n  if \(stay\(t\)\) return;/.test(js), 'a press does not move the board unless the board says still: false — a link in the side panel takes the board only to what is outside the window');
  ok(js.includes('const dockLeft = () => {') && js.includes("panel.classList.toggle('lt', dockLeft())") && js.includes("panel.classList.remove('dgw', 'lt')") && /@media \(min-width:721px\)\{\.panel\.lt\{right:auto;left:/.test(css), 'the side panel may open on the left when that covers the pressed box less — the board itself stays (wide screens only)');
  ok(js.includes('kTop = kAt(0) ? TDS.kr : 0') && js.includes('const yOk = y => !f.td ||'), 'a line that skips boxes gets its own room above the top row and below the bottom row, and does not run over the frame head or the colour table');
  ok((js.match(/tdMeasure\(/g) || []).length === 3 && js.includes('tdHead(f, M) + tdFootBox(M, foot)') && js.includes('tdPlan(f, K, M0.narrow ? tdDims(1440, 900) : M0, M0.narrow)') && js.includes('const tdTWs = new Map()'), 'light on a slow phone — a frame is measured once (boxes, head and colour table together), a narrow screen does not draw the wide shape to measure it, and a text width is measured once');
  { const yml = read('.github/workflows/check.yml'), names = yml.split('\n').filter(l => /^\s+- name: /.test(l)).map(l => l.replace(/^\s+- name: /, ''));
    ok(/run: node tools\/test-topdown\.mjs/.test(yml) && names.every(n => /^['"]/.test(n) || !/: |:$| #/.test(n)), 'the workflow runs this test, and no step name carries a colon-space that would break the file (YAML)', names.filter(n => !/^['"]/.test(n) && /: |:$| #/.test(n)).map(n => n.slice(0, 40)).join(' | ')); }
  ok(/const R = arr\(B\.relations\)\.map\(r => Array\.isArray\(r\) \? r : \[r\.from, r\.to, r\.type, \{say: r\.say, trunk: r\.trunk\}\]\);/.test(js), 'a relation may carry its word (say) and whether it is a trunk');
  ok(/:root\{--f-sys:[^}]*\}/.test(td) && !/IBM Plex|fonts\.g/.test(td) && /\.el\.vw\.td\{font-family:var\(--f-sys\)/.test(td) && /\.vl\{font-family:var\(--f-sys\)/.test(td), 'the top-down frame uses the fonts of the device only — nothing is fetched for it');
  ok(!/#fff\b|#ffffff|#000\b|#000000|\bwhite\b(?!-space)|\bblack\b/i.test(td), 'the top-down block paints no pure white and no pure black');
  ok(/\.e\.vw\.td:is\(\.hid,\.ch,\.nr\)\{display:none\}/.test(td) && /\.board\.focus \.e\.vw\.td\.hid\.on\{display:inline\}/.test(td), 'lines that are not trunks are hidden until their box is pressed');
  ok(['이룬다', '돕는다', '선 {}개는 상자를 누르면 나옵니다', '색과 선의 뜻'].every(k => js.includes(`'${k}': '`)), 'the new words are in the English table');
  ok(js.includes('id="tourTip"') && js.includes('class="tour" id="tour"') && !fs.readdirSync(path.join(root, 'engine/v1')).some(f => /^seal/.test(f) && js.includes(f)), 'the tour tip and the tour panel are as they were');
  ok(/`still`[^\n]*`false`/.test(doc) && /`say`/.test(doc) && /`trunk`/.test(doc) && /`topdown`/.test(doc), 'data-format.md tells still · say · trunk · topdown');
}

// ② in a browser
let seen = '';
{
  let pw = null;
  if (!flag('--no-browser')) try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], {encoding: 'utf8'}).trim()))('playwright'); } catch (e) { pw = null; }
  if (!pw) seen = ' (browser walk skipped — playwright-cli is not installed, or --no-browser)';
  else {
    const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2'};
    const extra = opt('--board') ? path.resolve(opt('--board')) : '';
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = extra && p.startsWith('/_extra/') ? path.join(extra, p.slice(8)) : path.join(root, p);
      if (!(f.startsWith(root + path.sep) || (extra && f.startsWith(extra + path.sep))) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, {'content-type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(fs.readFileSync(f));
    });
    await new Promise(done => srv.listen(0, '127.0.0.1', done));
    const host = `http://127.0.0.1:${srv.address().port}/`, shots = opt('--shots');
    if (shots) fs.mkdirSync(shots, {recursive: true});
    const BOARDS = ['examples/memo', 'docs/board'].concat(extra ? ['_extra'] : []);
    // what is on screen — sizes as drawn, lines as runs of points, words and the line each belongs to
    const look = () => {
      const fr = document.querySelector('.fr.td'); if (!fr) return null;
      const fid = fr.dataset.fid, R = e => e.getBoundingClientRect(), W = innerWidth, H = innerHeight, shown = e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
      const px = e => parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement ? e.getScreenCTM().a : R(e.closest('.el,.fr,.vfoot') || e).width / ((e.closest('.el,.fr,.vfoot') || e).offsetWidth || 1));
      const els = [...document.querySelectorAll(`#els .el.vw.td[data-fid="${CSS.escape(fid)}"]`)], leaf = els.filter(e => !e.classList.contains('vbox'));
      const box = e => { const r = R(e); return {id: e.dataset.id, n: [...e.querySelector('.vn').childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join('').trim(), l: r.left, t: r.top, r: r.right, b: r.bottom, nf: px(e.querySelector('.vn')), df: e.querySelector('.vs') ? px(e.querySelector('.vs')) : null, op: +getComputedStyle(e).opacity, on: e.classList.contains('on') || e.classList.contains('sel'),
        cut: [...e.querySelectorAll('.vn,.vs')].some(t => { const g = document.createRange(); g.selectNodeContents(t); return [...g.getClientRects()].some(q => q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1); })}; };
      const paths = [...document.querySelectorAll(`#edges path.e.vw.td[data-fid="${CSS.escape(fid)}"]`)];
      const lines = paths.filter(shown).map(p => {
        const m = p.getScreenCTM(), len = p.getTotalLength(), P = []; for (let i = 0; i <= len; i += 1 / Math.max(m.a, .01)) { const a = p.getPointAtLength(i); P.push([a.x * m.a + m.e, a.y * m.d + m.f]); }
        const S = []; let c = null; for (let i = 1; i < P.length; i++) { const dx = Math.abs(P[i][0] - P[i - 1][0]), dy = Math.abs(P[i][1] - P[i - 1][1]), o = dy < .06 ? 'h' : dx < .06 ? 'v' : 'd'; if (c && c.o === o && o !== 'd') c.b = P[i]; else { c = {o, a: P[i - 1], b: P[i]}; S.push(c); } }
        const t = p.nextElementSibling, lab = t && t.classList.contains('vl') && shown(t) ? (q => ({s: t.textContent, f: px(t), l: q.left, t: q.top, r: q.right, b: q.bottom}))(R(t)) : null;
        return {ab: p.dataset.ab.split(' '), P, S: S.filter(s => s.o !== 'd' && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) >= 8), lab, op: +getComputedStyle(p).opacity};
      });
      let gap = 1e9; for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) for (const a of lines[i].S) for (const c of lines[j].S) {
        if (a.o !== c.o) continue; const k = a.o === 'h' ? 0 : 1, lo = Math.max(Math.min(a.a[k], a.b[k]), Math.min(c.a[k], c.b[k])), hi = Math.min(Math.max(a.a[k], a.b[k]), Math.max(c.a[k], c.b[k]));
        if (hi - lo >= 8) gap = Math.min(gap, Math.abs(a.a[1 - k] - c.a[1 - k])); }
      const B = leaf.map(box), inside = (p, q, m) => p[0] > q.l + m && p[0] < q.r - m && p[1] > q.t + m && p[1] < q.b - m;
      const overBox = lines.filter(l => B.some(q => l.P.some(p => inside(p, q, 3)))).length;
      const words = [...fr.querySelectorAll('.fh .ft,.fh .fk,.fh .fm,.vband span'), ...leaf.flatMap(e => [...e.querySelectorAll('.vn,.vs')])].map(R).concat(lines.filter(l => l.lab).map(l => l.lab)).map(q => ({l: q.left ?? q.l, t: q.top ?? q.t, r: q.right ?? q.r, b: q.bottom ?? q.b}));
      const overWord = lines.filter(l => words.some(q => l.P.some(p => inside(p, q, 2)))).length;
      const dist = (q, l) => Math.min(...l.P.map(p => Math.hypot(Math.max(q.l - p[0], 0, p[0] - q.r), Math.max(q.t - p[1], 0, p[1] - q.b))));
      const astray = lines.filter(l => l.lab && lines.some(o => o !== l && dist(l.lab, o) < dist(l.lab, l) - .5)).map(l => l.lab.s), far = lines.filter(l => l.lab && dist(l.lab, l) > 14).length;
      const foot = document.querySelector(`.vfoot`), fc = foot && foot.querySelector('.vfc');
      const frR = R(fr);
      return {fid, cam: document.querySelector('#world').style.transform, wide: document.documentElement.scrollWidth - W, fr: [frR.left, frR.top, frR.right, frR.bottom], boxes: B, cont: els.length - leaf.length,
        lines: lines.map(l => ({ab: l.ab, lab: l.lab && l.lab.s, f: l.lab && l.lab.f, op: l.op})), all: paths.length, hid: paths.filter(p => p.classList.contains('hid')).length, gap: gap === 1e9 ? null : gap, overBox, overWord, astray, far,
        keys: foot ? foot.querySelectorAll('.vk').length : 0, count: fc ? fc.textContent : '', links: foot ? foot.querySelectorAll('.vlinks ul > li').length : 0, footF: foot ? px(foot) : null, footB: foot ? R(foot).bottom : 0, panel: !document.querySelector('#panel').hidden, title: document.querySelector('#pT').textContent};
    };
    // every top-down frame of the page: names whose word is cut in two, frame heads that are cut, frames standing in one column
    const whole = () => { let brk = 0, cut = 0, nr = 0, n = 0;
      for (const f of document.querySelectorAll('.fr.td')) { n++; if (f.classList.contains('nr')) nr++;
        const h = f.querySelector('.fh'), hb = h.getBoundingClientRect();
        for (const t of h.querySelectorAll('.ft,.fk,.fm')) { const r = t.getBoundingClientRect(); if (t.scrollWidth > t.clientWidth + 1 || r.bottom > hb.bottom + 1 || r.right > hb.right + 1 || r.left < hb.left - 1) cut++; } }
      for (const e of document.querySelectorAll('#els .el.vw.td')) { const t = e.querySelector('.vn'); if (!t) continue;
        for (const x of t.childNodes) if (x.nodeType === 3) for (const m of x.data.matchAll(/[^\s·→\/()-]{2,}/g)) { const r = document.createRange(); r.setStart(x, m.index); r.setEnd(x, m.index + m[0].length); if (new Set([...r.getClientRects()].map(c => Math.round(c.top))).size > 1) brk++; } }
      return {n, nr, brk, cut}; };
    // letters against what is behind them — the colours the page computed
    const contrast = () => {
      const c = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
      const rgba = v => { c.clearRect(0, 0, 1, 1); c.fillStyle = '#000'; c.fillStyle = v; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
      const back = e => { let col = [0, 0, 0, 0]; const st = []; for (let x = e; x; x = x.parentElement) st.push(rgba(getComputedStyle(x).backgroundColor)); st.push(rgba(getComputedStyle(document.documentElement).backgroundColor), [255, 255, 255, 1]); return st.reduceRight((b, f) => over(f, b), [255, 255, 255, 1]); };
      const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, lum = k => .2126 * lin(k[0]) + .7152 * lin(k[1]) + .0722 * lin(k[2]);
      const fr = document.querySelector('.fr.td'), fid = fr.dataset.fid, out = [];
      const add = (e, fg, bg) => { const f = over(rgba(fg), bg), a = lum(f), b = lum(bg); out.push([+((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2), e.textContent.trim().slice(0, 20)]); };
      document.querySelectorAll(`#els .el.vw.td[data-fid="${CSS.escape(fid)}"] :is(.vn,.vs,.vno,.chip)`).forEach(e => add(e, getComputedStyle(e).color, back(e)));
      fr.querySelectorAll('.fh .ft,.fh .fk,.fh .fm,.vband span').forEach(e => add(e, getComputedStyle(e).color, back(e)));
      document.querySelectorAll('.vfoot .vk,.vfoot .vfc,.vfoot .vlinks b,.vfoot .vlinks li').forEach(e => add(e, getComputedStyle(e).color, back(fr)));
      document.querySelectorAll(`#edges path.e.vw.td[data-fid="${CSS.escape(fid)}"] + .vl`).forEach(e => { if (getComputedStyle(e).display !== 'none') add(e, getComputedStyle(e).fill, back(fr)); });
      return out.sort((a, b) => a[0] - b[0]);
    };
    const engines = [['Chrome', () => pw.chromium.launch({channel: 'chrome'}).catch(() => pw.chromium.launch())], ['WebKit', () => pw.webkit.launch()]];
    const ran = [];
    try {
      for (const [EN, launch] of engines) {
        let b; try { b = await launch(); } catch (e) { if (EN === 'Chrome') throw e; continue; }
        ran.push(EN);
        const open = async (dir, o = {}) => {
          const ctx = await b.newContext({viewport: {width: o.w || 1440, height: o.h || 900}, locale: 'ko-KR', colorScheme: o.dark ? 'dark' : 'light', reducedMotion: o.calm ? 'reduce' : 'no-preference'});
          const p = await ctx.newPage(), errs = [];
          p.on('pageerror', e => errs.push(String(e)));
          p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource|net::ERR_/.test(m.text())) errs.push(m.text()); });
          // the engine of this checkout, whatever address the page asks for; with o.cut every other outside address is refused
          await ctx.route(u => !String(u.href || u).startsWith(host), r => {
            const m = r.request().url().match(/\/engine\/v1\/(board\.js|board\.css|diagram\.js)(?:[?#]|$)/);
            return m ? r.fulfill({path: path.join(root, 'engine/v1', m[1])}) : o.cut ? r.abort() : r.continue();
          });
          const more = (o.fly ? ';window.BOARD.still = false;' : '') + (o.patch || ''); // a line added after the board's data — the files stay as they are
          if (more) await ctx.route(u => /\/board-data\.js$/.test(String(u.pathname || u)), async r => { const res = await r.fetch(); await r.fulfill({response: res, body: (await res.text()) + '\n' + more}); });
          await p.goto(host + dir + '/', {waitUntil: 'load'}); await p.waitForTimeout(o.cut ? 1500 : 900);
          if (await p.locator('#bTipX').isVisible().catch(() => false)) await p.locator('#bTipX').click();
          return {ctx, p, errs};
        };
        for (const dir of BOARDS) {
          const T = `${EN} · ${dir === '_extra' ? 'the board given with --board' : dir}`;
          // 1440×900
          const {ctx, p, errs} = await open(dir);
          const a = await p.evaluate(look);
          if (!ok(!!a, `${T}: the first frame is a top-down frame`)) { await ctx.close(); continue; }
          if (shots) await p.screenshot({path: path.join(shots, `${EN}-${dir.replace(/\W+/g, '_')}-1440.png`)});
          const nf = Math.min(...a.boxes.map(x => x.nf)), df = Math.min(...a.boxes.filter(x => x.df).map(x => x.df), 99), lf = Math.min(...a.lines.filter(l => l.f).map(l => l.f), 99);
          ok(nf >= 17.95 && df >= 13.95 && lf >= 13.95 && a.footF >= 13.95, `${T} 1440: names 18px or more, descriptions · words on lines · the colour table 14px or more`, `name ${nf.toFixed(1)} · description ${df.toFixed(1)} · line word ${lf.toFixed(1)} · table ${a.footF && a.footF.toFixed(1)}`);
          ok(a.wide <= 0 && a.fr[0] >= -1 && a.fr[2] <= 1441 && a.fr[2] - a.fr[0] >= 1440 * .9, `${T} 1440: the frame fills the width and nothing runs off sideways`, JSON.stringify(a.fr.map(Math.round)));
          if (dir !== '_extra') ok(a.boxes.every(x => x.t >= 0 && x.b <= 900) && a.footB <= 900, `${T} 1440: every box and the colour table are on the first screen`, `lowest box ${Math.round(Math.max(...a.boxes.map(x => x.b)))} · table ${Math.round(a.footB)}`);
          ok(a.boxes.every(x => !x.cut), `${T} 1440: no letters spill out of a box`, a.boxes.filter(x => x.cut).map(x => x.n).join(' · '));
          { const w = await p.evaluate(whole); ok(w.brk === 0 && w.cut === 0 && w.nr === 0, `${T} 1440: every frame keeps its columns, no word of a name is cut in two, every frame head is whole`, `words cut ${w.brk} · heads cut ${w.cut} · standing ${w.nr} of ${w.n}`); }
          ok((a.gap == null || a.gap >= 24) && a.overBox === 0 && a.overWord === 0, `${T} 1440: lines side by side keep 24px apart, none runs over a box or over letters`, `gap ${a.gap} · over a box ${a.overBox} · over letters ${a.overWord}`);
          ok(a.lines.every(l => l.lab) && a.astray.length === 0 && a.far === 0, `${T} 1440: every line shown carries a word, and the word sits by its own line`, `${a.lines.filter(l => !l.lab).length} without · astray ${a.astray.join(' · ')} · far ${a.far}`);
          const n = +(a.count.match(/\d+/) || [0])[0];
          ok(a.keys >= 2 && a.count.length > 0 && n === a.hid && a.lines.length + a.hid <= a.all, `${T} 1440: a colour table is on the screen and it says how many lines are hidden`, `"${a.count}" · hidden ${a.hid} · shown ${a.lines.length} of ${a.all}`);
          // ten presses — the board stays, the description opens, tied boxes are not dimmed, the lines of the pressed box show
          const rel = await p.evaluate(() => (window.BOARD.relations || []).map(r => Array.isArray(r) ? [r[0], r[1]] : [r.from, r.to]));
          let moved = 0, shut = 0, wrong = 0, dim = 0, stray = 0, missing = 0, pressed = 0, behind = 0, side = 0, stuck = 0, lt = 0, over = 0;
          for (const x of a.boxes.slice(0, 10)) {
            const before = (await p.evaluate(look)).cam;
            await p.mouse.click((x.l + x.r) / 2, (x.t + x.b) / 2); await p.waitForTimeout(450);
            const s = await p.evaluate(look); pressed++;
            if (s.cam !== before) moved++;
            if (!s.panel) shut++; else if (!s.title.replace(/\s+/g, '').includes(x.n.replace(/\s+/g, ''))) wrong++;
            const tied = new Set(rel.filter(r => r.includes(x.id)).flat());
            dim += s.boxes.filter(q => tied.has(q.id) && q.op < .99).length;
            stray += s.lines.filter(l => l.op > .5 && !l.ab.includes(x.id)).length;
            missing += s.lines.filter(l => l.ab.includes(x.id) && l.op < .99).length;
            const pn = await p.evaluate(([l, r, fid]) => { // where the side panel stands, and whether a line shown runs over the frame head or the colour table
              const P = document.querySelector('#panel'), q = P.getBoundingClientRect(), W = document.querySelector('#board').clientWidth, pw = P.offsetWidth + 24, ov = (a, b) => Math.max(0, Math.min(r, b) - Math.max(l, a));
              const fr = document.querySelector(`.fr[data-fid="${fid}"]`), words = [...fr.querySelectorAll('.fh .ft,.fh .fk,.fh .fm,.vfoot')].filter(e => e.textContent.trim()).map(e => e.getBoundingClientRect());
              const over = [...document.querySelectorAll('path.e.vw.td')].filter(e => e.dataset.fid === fid && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .5).filter(e => { const b = e.getBoundingClientRect(); return words.some(w => b.left < w.right && b.right > w.left && b.top < w.bottom + 3 && b.bottom > w.top - 3); }).length;
              return {lt: P.classList.contains('lt'), ov: ov(q.left, q.right), ovL: ov(0, pw), ovR: ov(W - pw, W), over};
            }, [x.l, x.r, a.fid]);
            if (s.panel) { if (pn.ov > (x.r - x.l) / 2) behind++; if (pn.lt !== (pn.ovL < pn.ovR)) side++; if (pn.lt) lt++; } over += pn.over;
            await p.keyboard.press('Escape'); await p.waitForTimeout(250);
            if (await p.evaluate(() => document.querySelector('#panel').classList.contains('lt'))) stuck++;
            if ((await p.evaluate(look)).cam !== before) moved++;
          }
          ok(pressed > 0 && moved === 0, `${T}: ${pressed} boxes pressed — the board keeps its place and zoom`, `moved ${moved} times`);
          ok(shut === 0 && wrong === 0, `${T}: each press opens the description of that box`, `not opened ${shut} · other title ${wrong}`);
          ok(dim === 0 && stray === 0 && missing === 0, `${T}: the boxes tied to the pressed one stay clear, only its lines stand out`, `dimmed ${dim} · other lines ${stray} · own lines faint ${missing}`);
          ok(behind === 0 && side === 0 && stuck === 0, `${T}: the side panel opens on the side that covers the pressed box less (left ${lt} · right ${pressed - lt}) — no pressed box is more than half behind it`, `behind ${behind} · other side ${side} · left after closing ${stuck}`);
          ok(over === 0, `${T}: the lines of a pressed box do not run over the frame head or the colour table`, `${over} lines`);
          // keys alone
          const k0 = (await p.evaluate(look)).cam;
          await p.locator(`#els .el.vw.td[data-fid="${a.fid}"]:not(.vbox)`).first().evaluate(e => e.focus({preventScroll: true}));
          await p.keyboard.press('Enter'); await p.waitForTimeout(400); const k1 = await p.evaluate(look);
          await p.keyboard.press('Escape'); await p.waitForTimeout(300); const k2 = await p.evaluate(look);
          ok(k1.panel && !k2.panel && k1.cam === k0 && k2.cam === k0, `${T}: keys alone — Enter opens the description, Escape closes it, the board stays`, `${k1.panel} ${k2.panel}`);
          { // keys alone, the box furthest right: the side panel must not open over it (Space presses on key up)
            const far = a.boxes.reduce((m, x) => x.r > m.r ? x : m, a.boxes[0]), seen = [];
            for (const key of ['Enter', 'Space']) {
              await p.locator(`#els .el.vw.td[data-id="${far.id}"]`).evaluate(e => e.focus({preventScroll: true}));
              await p.keyboard.press(key); await p.waitForTimeout(400);
              seen.push(await p.evaluate(([l, r]) => { const P = document.querySelector('#panel'), q = P.getBoundingClientRect(); return {open: !P.hidden, lt: P.classList.contains('lt'), ov: Math.max(0, Math.min(r, q.right) - Math.max(l, q.left))}; }, [far.l, far.r]));
              await p.keyboard.press('Escape'); await p.waitForTimeout(300);
            }
            ok(seen.every(q => q.open && q.lt && q.ov <= (far.r - far.l) / 2) && (await p.evaluate(look)).cam === k0, `${T}: keys alone — Enter or Space on the box furthest right opens the side panel on the left, the box stays in sight`, seen.map(q => `${q.open} ${q.lt} ${Math.round(q.ov)}`).join(' · '));
          }
          // a person asks for it: another window, then back · "to the first place" — the board returns to where it was
          await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(1300); const n1 = (await p.evaluate(look)).cam;
          if (n1 !== k0) {
            await p.keyboard.press('Backspace'); await p.waitForTimeout(1300); const n2 = (await p.evaluate(look)).cam;
            await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(1300);
            await p.locator('#bMore').click(); await p.waitForTimeout(300); await p.locator('#bHome').click(); await p.waitForTimeout(1300); const n3 = (await p.evaluate(look)).cam;
            ok(n2 === k0 && n3 === k0, `${T}: from another window, back and "to the first place" bring the board back where it was`, `${k0} · back ${n2} · first place ${n3}`);
          }
          // links inside the side panel: what is already on screen keeps the board; what is outside the window takes the board there, and back returns it
          { let kept = 0, went = 0, odd = [];
            const seen = id => p.evaluate(id => { const e = document.querySelector(`#els .el[data-id="${id}"]`); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return r.width > 0 && x > 0 && x < innerWidth && y > 0 && y < innerHeight; }, id);
            for (const x of a.boxes.slice(0, 6)) {
              await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.mouse.click((x.l + x.r) / 2, (x.t + x.b) / 2); await p.waitForTimeout(450);
              const gos = await p.evaluate(() => [...new Set([...document.querySelectorAll('#panel [data-go]')].filter(e => e.getClientRects().length).map(e => e.dataset.go))].slice(0, 3));
              for (const go of gos) { const l = p.locator(`#panel [data-go="${go}"]`).first(); if (!await l.count() || !await l.isVisible()) continue;
                const c0 = (await p.evaluate(look)).cam, s0 = await seen(go); if (s0 === null) continue;
                await l.click({timeout: 3000}).catch(() => {}); await p.waitForTimeout(1200); const c1 = (await p.evaluate(look)).cam, s1 = await seen(go);
                if (c1 === c0) { kept++; if (!s0) odd.push(`${go}: outside, not followed`); } else { went++; if (s0) odd.push(`${go}: on screen, yet moved`); if (!s1) odd.push(`${go}: followed, not shown`); }
                await p.keyboard.press('Backspace'); await p.waitForTimeout(1200); if ((await p.evaluate(look)).cam !== c0) odd.push(`${go}: back did not return`); } }
            await p.keyboard.press('Escape'); await p.waitForTimeout(200);
            ok(odd.length === 0, `${T}: links in the side panel — on screen keeps the board (${kept}), outside the window takes it there and back returns (${went})`, odd.slice(0, 6).join(' · ')); }
          // follow the flow may move
          await p.locator('#bTour').click(); await p.waitForTimeout(1300);
          const tour = await p.evaluate(() => !document.querySelector('#tour').hidden);
          if (tour) { for (let i = 0; i < 3; i++) { await p.locator('#tNext').click(); await p.waitForTimeout(900); } }
          ok(tour, `${T}: "follow the flow" opens`, '');
          const t1 = (await p.evaluate(look)).cam; ok(!tour || t1 !== k0, `${T}: "follow the flow" may move the board`, `${k0} → ${t1}`);
          ok(errs.length === 0, `${T}: no script error, nothing in the console`, errs.join(' · '));
          await ctx.close();
          // a board that says still: false flies as before
          { const {ctx, p} = await open(dir, {fly: true}); const s0 = await p.evaluate(look), x = s0.boxes[s0.boxes.length - 1];
            await p.mouse.click((x.l + x.r) / 2, (x.t + x.b) / 2); await p.waitForTimeout(1200); const s1 = await p.evaluate(look);
            ok(s1.panel && s1.cam !== s0.cam, `${T}: still: false — the board flies to the pressed box as it always did`, `${s0.cam} → ${s1.cam}`); await ctx.close(); }
          // the board names its trunks and its words: only the named lines show, each with its word; trunk: false stays hidden
          if (a.all >= 3) { const pick = "(() => { const B = window.BOARD, f = (B.frames.find(x => x.layout === 'view' && !x.map) || {}).id, inF = id => (B.elements.find(e => e.id === id) || {}).f === f, kid = new Set(B.elements.flatMap(e => e.kids || []));" +
              " const rs = B.relations.map((r, i) => [r, i]).filter(([r]) => Array.isArray(r) && inF(r[0]) && inF(r[1]) && !kid.has(r[0]) && !kid.has(r[1])); if (rs.length < 3) return; B.relations.forEach(r => { if (Array.isArray(r) && r[3] && typeof r[3] === 'object') delete r[3].trunk; });" +
              " B.relations[rs[0][1]] = [...rs[0][0].slice(0, 3), {say: '알려 준다', trunk: true}]; B.relations[rs[1][1]] = [...rs[1][0].slice(0, 3), {trunk: true}]; B.relations[rs[2][1]] = [...rs[2][0].slice(0, 3), {trunk: false}]; B.__td = rs.slice(0, 3).map(([r]) => r[0] + ' ' + r[1]); })();";
            const {ctx, p, errs} = await open(dir, {patch: pick}); const s = await p.evaluate(look), named = await p.evaluate(() => window.BOARD.__td || null);
            if (named) { const shownAb = s.lines.map(l => l.ab.join(' ')), said = s.lines.find(l => l.ab.join(' ') === named[0]);
              ok(shownAb.length === 2 && shownAb.includes(named[0]) && shownAb.includes(named[1]) && !shownAb.includes(named[2]) && said && said.lab === '알려 준다' && s.astray.length === 0 && s.far === 0 && s.overBox === 0 && errs.length === 0,
                `${T}: the board names two trunks — only those two lines show, "알려 준다" sits by its own line, the line marked trunk: false stays hidden`, `shown ${shownAb.join(' | ')} · word ${said && said.lab} · astray ${s.astray.join(' ')} · ${errs.join(' · ')}`); }
            await ctx.close(); }
          // topdown: false — the frame is laid out as it was: fixed box sizes, every line of the frame drawn, no colour table
          { const {ctx, p, errs} = await open(dir, {patch: ';window.BOARD.topdown = false;'}); const was = await p.evaluate(() => { const f = document.querySelector('.fr'), fid = f.dataset.fid; return {td: document.querySelectorAll('.fr.td, .el.vw.td, .vfoot').length, lines: [...document.querySelectorAll('#edges path.e.vw')].filter(x => x.dataset.fid === fid && getComputedStyle(x).display !== 'none').length, h: [...new Set([...document.querySelectorAll('#els .el.vw:not(.vbox)')].filter(e => e.dataset.fid === fid && !e.closest('.x')).map(e => e.offsetHeight))]}; });
            ok(was.td === 0 && was.lines >= a.lines.length && was.h.length <= 2 && errs.length === 0, `${T}: topdown: false — the frame is laid out as it was (fixed box heights, its lines drawn, nothing of the top-down sheet)`, JSON.stringify(was) + errs.join(' · ')); await ctx.close(); }
          // the network cut: the same shape
          { const {ctx, p, errs} = await open(dir, {cut: true}); const s = await p.evaluate(look), geo = v => JSON.stringify([v.boxes.map(q => [q.n, q.l, q.t, q.r, q.b].map(z => typeof z === 'number' ? Math.round(z) : z)), v.lines.map(l => l.lab)]);
            ok(s && geo(s) === geo(a) && errs.length === 0, `${T}: with the network cut the shape is the same`, s ? `${s.boxes.length} boxes · ${errs.join(' · ')}` : 'no frame'); await ctx.close(); }
          // dark and light: contrast
          for (const dark of [false, true]) { const {ctx, p} = await open(dir, {dark}); const c = await p.evaluate(contrast);
            ok(c.length > 0 && c[0][0] >= 4.5, `${T} ${dark ? 'dark' : 'light'}: letters stand 4.5:1 or more against what is behind them`, c.slice(0, 3).map(x => x.join(' ')).join(' · '));
            if (shots && dark) await p.screenshot({path: path.join(shots, `${EN}-${dir.replace(/\W+/g, '_')}-1440-dark.png`)}); await ctx.close(); }
          // reduced motion
          { const {ctx, p, errs} = await open(dir, {calm: true}); const s0 = await p.evaluate(look), x = s0.boxes[0];
            await p.mouse.click((x.l + x.r) / 2, (x.t + x.b) / 2); await p.waitForTimeout(400); const s1 = await p.evaluate(look);
            ok(s1.panel && s1.cam === s0.cam && errs.length === 0 && Math.min(...s0.boxes.map(q => q.nf)) >= 17.95, `${T}: reduced motion — the same frame, a press opens the description where the board stands`, errs.join(' · ')); await ctx.close(); }
          // 768: no word of a name is cut in two — a frame whose columns are too narrow for its names stands in one column; a frame head is never cut
          { const {ctx, p, errs} = await open(dir, {w: 768, h: 900}); const s = await p.evaluate(whole);
            ok(s.brk === 0 && s.cut === 0 && errs.length === 0, `${T} 768: no word of a name is cut in two (frames too narrow stand in one column — ${s.nr} of ${s.n}), every frame head is whole`, `words cut ${s.brk} · heads cut ${s.cut} · ${errs.join(' · ')}`); await ctx.close(); }
          // 1024
          { const {ctx, p, errs} = await open(dir, {w: 1024, h: 768}); const s = await p.evaluate(look);
            if (shots) await p.screenshot({path: path.join(shots, `${EN}-${dir.replace(/\W+/g, '_')}-1024.png`)});
            ok(s.wide <= 0 && s.fr[0] >= -1 && s.fr[2] <= 1025 && s.boxes.every(q => !q.cut) && Math.min(...s.boxes.map(q => q.nf)) >= 15.95 && Math.min(...s.boxes.filter(q => q.df).map(q => q.df), 99) >= 12.95 && (s.gap == null || s.gap >= 24) && s.overBox === 0 && s.overWord === 0 && errs.length === 0,
              `${T} 1024: readable, nothing off sideways, lines apart and off the boxes and letters`, `wide ${s.wide} · name ${Math.min(...s.boxes.map(q => q.nf)).toFixed(1)} · gap ${s.gap} · over ${s.overBox}/${s.overWord} · ${errs.join(' · ')}`);
            await ctx.close(); }
          // 390
          { const {ctx, p, errs} = await open(dir, {w: 390, h: 844}); const s = await p.evaluate(look);
            if (shots) await p.screenshot({path: path.join(shots, `${EN}-${dir.replace(/\W+/g, '_')}-390.png`)});
            const lefts = new Set(s.boxes.map(q => Math.round(q.l / 12))), first = s.boxes[0];
            ok(s.wide <= 0 && s.fr[0] >= -1 && s.fr[2] <= 391 && s.boxes.every(q => q.l >= 0 && q.r <= 390 && !q.cut), `${T} 390: nothing runs off sideways`, `wide ${s.wide}`);
            ok(Math.min(...s.boxes.map(q => q.nf)) >= 15.95 && Math.min(...s.boxes.filter(q => q.df).map(q => q.df), 99) >= 12.95 && first.t < 844 && first.t > 0, `${T} 390: readable from the start — names 16px or more, descriptions 13px or more, the first box in sight`, `name ${Math.min(...s.boxes.map(q => q.nf)).toFixed(1)} · first box at ${Math.round(first.t)}`);
            ok(lefts.size <= 2 && s.boxes.every((q, i) => !i || q.t >= s.boxes[i - 1].b - 1 || s.cont), `${T} 390: boxes stand in one column`, [...lefts].join(' '));
            ok(s.lines.length === 0 && (s.all === 0 || s.links > 0) && s.keys >= 2, `${T} 390: lines are told in words — a real list under the frame — with the colour table`, `${s.lines.length} lines drawn · ${s.links} rows`);
{ const w = await p.evaluate(whole); ok(w.brk === 0 && w.cut === 0 && w.nr === w.n, `${T} 390: every frame stands in one column, no word of a name is cut in two, every frame head is whole`, `words cut ${w.brk} · heads cut ${w.cut} · standing ${w.nr} of ${w.n}`); }
            const b0 = s.cam; await p.mouse.click((first.l + first.r) / 2, (first.t + first.b) / 2); await p.waitForTimeout(500); const s1 = await p.evaluate(look);
            ok(s1.panel && s1.cam === b0 && errs.length === 0, `${T} 390: a press opens the description and the board stays`, errs.join(' · '));
            await ctx.close(); }
        }
        await b.close();
      }
      seen = ` (browser walk included — ${ran.join(' · ')}${ran.includes('WebKit') ? '' : ' · WebKit is not installed here'})`;
    } finally { srv.close(); }
  }
}

console.log(`engine v1 top-down — ${pass} passed · ${fail} failed${seen}`);
process.exit(fail ? 1 : 0);
