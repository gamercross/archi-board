#!/usr/bin/env node
// engine/v2/chunks.js tests — a board that arrives in parts (examples/blocks, drawn from a folder of block files by `ab blocks`):
//   ① the address: ?c= · ?left=1 round-trip, unknown ids are dropped, other parameters stay
//   ② laying chunk files over the summary: count boxes give way to the chunk's boxes, a line shows once both ends have arrived,
//      "left to do only" drops the done boxes and their lines, and the board opens on the chunk just opened
//   ③ every chunk opened is the same board as `ab blocks --one` (when an ab binary is given)
//   ④ a narrow screen: one column of chunks, two boxes per band, band names kept
//   ⑤ the first load: the page reads the summary, then chunks.js, then the engine — the summary holds no block and stays under 150KB
//   ⑥ what chunks.js leans on in the v1 engine, read as text (box classes, slots, the fit button)
//   ⑦ the same, opened (only when playwright-cli is installed · skipped with --no-browser, so CI reads ①–⑥ only): at 1440 and 390 —
//      the first load fetches no chunk file, a count box fetches its chunk, a box opens "checked · to fill", the toggle hides the done boxes, back returns,
//      and nothing moves the board by itself: every block is pressed and the board's place and zoom stay; the pages that load after a count box,
//      the toggle and "open all" start at the place and zoom the board had
// Usage: node tools/test-chunks.mjs [ab binary] [--no-browser] [--shots <folder>]
import fs from 'node:fs';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const C = require(path.join(root, 'engine/v2/chunks.js'));
const args = process.argv.slice(2), flag = n => args.includes(n), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const AB = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--shots');
const EX = 'examples/blocks', FIRST_MAX = 150000;

let pass = 0, fail = 0;
const ok = (cond, name, more) => { if (cond) pass++; else { fail++; console.log(`FAIL · ${name}${more ? ' — ' + more : ''}`); } };
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// the summary and every chunk file, as a browser would have them
const load = (dir = EX) => {
  const ctx = {window: {}}; vm.createContext(ctx);
  vm.runInContext(read(`${dir}/board-data.js`), ctx);
  const B = ctx.window.BOARD;
  for (const id of C.ids(B)) vm.runInContext(read(`${dir}/${decodeURIComponent(C.fileOf(B, id))}`), ctx);
  return {B, parts: ctx.window.BOARD_CHUNK};
};
const idOf = (B, title) => B.frames.find(f => f.title === title).id;
const names = B => B.elements.map(e => e.n);

// ① the address
{
  const {B} = load(), all = C.ids(B), [a, b] = all;
  ok(all.length === 4, 'example: four chunks', all.join());
  ok(JSON.stringify(C.parse('', B)) === JSON.stringify({open: [], left: false, at: null}), 'address: nothing open by default');
  ok(C.parse(`?c=${b},${a},${b},nope&left=1`, B).open.join() === [b, a].join() && C.parse('?left=1', B).left, 'address: order kept, repeats and unknown ids dropped');
  ok(C.parse('?c=all', B).open.join() === all.join(), 'address: c=all opens every chunk');
  ok(C.query('?lang=en&c=x', {open: [a], left: true}, B) === `?lang=en&c=${a}&left=1`, 'address: other parameters stay', C.query('?lang=en&c=x', {open: [a], left: true}, B));
  ok(C.query('', {open: all, left: false}, B) === '?c=all' && C.query('?c=all&left=1', {open: [], left: false}, B) === '', 'address: all chunks is c=all · nothing is no query');
  for (const s of [{open: [], left: false, at: null}, {open: [b], left: true, at: null}, {open: all, left: true, at: {x: -12.5, y: 30, k: 0.61}}]) ok(JSON.stringify(C.parse(C.query('', s, B), B)) === JSON.stringify(s), `address: round trip ${JSON.stringify(s)}`);
  // the board's place: read from what the engine writes on its board layer, carried in the address, dropped when it is not three numbers
  const pl = C.place('translate(20px, -1062.67px) scale(1.66667)');
  ok(pl && pl.x === 20 && pl.y === -1062.67 && pl.k === 1.66667 && JSON.stringify(C.place('20,-1062.67,1.66667')) === JSON.stringify(pl), 'place: read from the board layer and from the address');
  ok([null, '', '1,2', 'a,b,c', '1,2,0', '1,2,-1', '1,,3', 'translate(1px) scale(2)'].every(t => C.place(t) === null), 'place: anything that is not x, y and a zoom above 0 is no place');
  ok(C.query('?at=1,2,3&lang=en', {open: [a], left: false}, B) === `?lang=en&c=${a}` && C.query('', {open: [], left: false, at: pl}, B) === '?at=20,-1062.67,1.66667', 'place: travels as ?at=x,y,zoom and is taken out when not given');
  ok(C.fileOf(B, a) === 'chunk/' + encodeURIComponent('쓰기') + '.js', 'address: a chunk file is under chunks.dir, its name encoded', C.fileOf(B, a));
}

// ② laying chunk files over the summary
{
  const s0 = load();
  ok(s0.B.elements.length === 11 && s0.B.relations.length === 0 && s0.B.elements.every(e => /^(있음|채울 것|없음) \d+$/.test(e.n)), 'summary: only count boxes, no line');
  ok(s0.B.elements.every(e => e.s === undefined && ['done', 'part', 'todo'].includes(e.count)), 'summary: a count box has no state of its own (the engine must not tally it as a block) — it says which state it counts');
  ok(s0.B.flows.map(f => f[2]).join() === '2줄,1줄' && s0.B.flows.every(f => C.ids(s0.B).includes(f[0]) && C.ids(s0.B).includes(f[1])), 'summary: lines between chunks are bundled into a number', JSON.stringify(s0.B.flows));

  const {B, parts} = load(), write = idOf(B, '쓰기'), find = idOf(B, '찾기');
  let miss = C.merge(B, parts, {open: [write], left: false});
  ok(miss.length === 0 && B.start === write, 'one chunk: it arrives and the board opens on it');
  ok(B.elements.filter(e => e.f === write).length === 5 && names(B).includes('자동 저장') && !B.elements.some(e => e.f === write && /_(done|part|todo)$/.test(e.id)), 'one chunk: its count boxes give way to its five blocks');
  ok(B.elements.filter(e => e.f === find).length === 3 && B.elements.filter(e => e.f === find).every(e => /^(있음|채울 것|없음) \d+$/.test(e.n)), 'one chunk: the others keep their count boxes');
  ok(B.relations.length === 4 && B.relations.every(r => r[2] === 'flow'), 'one chunk: only lines with both ends here (4 inside 쓰기)', JSON.stringify(B.relations));
  const fr = B.frames.find(f => f.id === write);
  ok(fr.cols === 3 && fr.w > 0 && fr.rows[0] === '먼저' && fr.rows[1] === '다음' && fr.rows[2] === '그다음', 'one chunk: the frame takes its opened shape', JSON.stringify(fr.rows));
  const auto = B.elements.find(e => e.n === '자동 저장');
  ok(auto.s === 'part' && auto.rep.k === '블록 · 채울 것' && auto.rep.rows[0][0] === '확인한 것' && /2026-12-02/.test(auto.rep.rows[0][1]) && auto.rep.rows[1][0] === '채울 것' && auto.rep.rows[1][1].length === 2,
    'a block: its panel holds what was checked and what is left to fill', JSON.stringify(auto.rep.rows));
  ok(B.elements.find(e => e.n === '빠른 메모').rep.rows[1][1] === '없음' && B.elements.find(e => e.n === '사진 붙이기').s === 'todo', 'a block: three states — done has nothing to fill, todo is dashed');

  // a second chunk: the lines across the two appear, written by either side, once
  const two = load(); C.merge(two.B, two.parts, {open: [write, find], left: false});
  const cross = two.B.relations.filter(([x, y]) => two.B.elements.find(e => e.id === x).f !== two.B.elements.find(e => e.id === y).f);
  ok(two.B.relations.length === 7 && cross.length === 2 && two.B.start === find, 'two chunks: 4 + 1 inside, 2 across, each once', `${two.B.relations.length} · ${cross.length}`);
  ok(new Set(two.B.relations.map(r => r[0] + '>' + r[1])).size === two.B.relations.length, 'two chunks: no line twice');

  // left to do only
  const left = load(); C.merge(left.B, left.parts, {open: [write], left: true});
  ok(left.B.elements.every(e => e.s !== 'done' && e.count !== 'done') && !names(left.B).includes('빠른 메모') && names(left.B).includes('사진 붙이기'), 'left to do: done boxes are gone, in opened chunks and in count boxes', names(left.B).join());
  ok(left.B.relations.length === 1 && left.B.relations.every(r => left.B.elements.some(e => e.id === r[0]) && left.B.elements.some(e => e.id === r[1])), 'left to do: lines to hidden boxes are gone', JSON.stringify(left.B.relations));

  // a chunk file that did not arrive
  const gone = load(); miss = C.merge(gone.B, {}, {open: [write], left: false});
  ok(miss.join() === write && gone.B.elements.length === 11 && gone.B.start === undefined, 'a chunk that did not arrive: reported, the summary stays as it was');
  // a board without chunks is left alone
  const plain = {frames: [], elements: [{f: 'a', id: 'x', s: 'done'}]};
  ok(C.merge(plain, {}, {open: [], left: true}).length === 0 && plain.elements.length === 1 && C.ids(plain).length === 0, 'a board without chunks: untouched');
}

// ③ every chunk opened = ab blocks --one
if (AB) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-chunks-'));
  try {
    execFileSync(path.resolve(AB), ['blocks', path.join(root, EX, 'blocks'), path.join(tmp, 'out'), '--title', '메모 앱 블록 보드', '--one', path.join(tmp, 'one.js')], {stdio: 'pipe'});
    const ctx = {window: {}}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(tmp, 'one.js'), 'utf8'), ctx);
    const one = ctx.window.BOARD, {B, parts} = load();
    C.merge(B, parts, C.parse('?c=all', B));
    const norm = x => JSON.stringify(x), rels = b => b.relations.map(r => r.join('>')).sort();
    for (const k of ['title', 'sub', 'legend', 'frames', 'elements', 'flows', 'arrange']) ok(norm(B[k]) === norm(one[k]), `all chunks opened = ab blocks --one: ${k}`);
    ok(norm(rels(B)) === norm(rels(one)), 'all chunks opened = ab blocks --one: lines', `${B.relations.length} · ${one.relations.length}`);
    for (const f of ['board-data.js', ...C.ids(B).map(id => decodeURIComponent(C.fileOf(B, id)))]) ok(fs.readFileSync(path.join(tmp, 'out', f), 'utf8') === read(`${EX}/${f}`), `the example is what ab blocks writes now: ${f}`);
  } finally { fs.rmSync(tmp, {recursive: true, force: true}); }
}

// ④ a narrow screen
{
  const {B, parts} = load(), write = idOf(B, '쓰기');
  C.merge(B, parts, {open: [write], left: false}); C.narrow(B);
  ok(JSON.stringify(B.arrange) === JSON.stringify([C.ids(B).map(id => [id])]), 'narrow: chunks in one column');
  const fr = B.frames.find(f => f.id === write), mine = B.elements.filter(e => e.f === write), per = {};
  mine.forEach(e => { per[e.row] = (per[e.row] || 0) + 1; });
  ok(fr.cols === 2 && fr.w === B.chunks.narrow.w && Object.values(per).every(n => n <= 2), 'narrow: two boxes per band', JSON.stringify(per));
  ok(Object.keys(per).every(r => typeof fr.rows[r] === 'string') && fr.rows[0] === '먼저' && Object.values(fr.rows).filter(x => x === '다음').length === 2, 'narrow: every band keeps a name (a split band repeats it)', JSON.stringify(fr.rows));
  const before = load(); C.merge(before.B, before.parts, {open: [write], left: false});
  ok(before.B.elements.filter(e => e.f === write).map(e => e.id).join() === mine.map(e => e.id).join(), 'narrow: the same boxes in the same order');
  const plain = {frames: [{id: 'a'}], elements: []}; C.narrow(plain); ok(plain.arrange === undefined, 'narrow: a board without chunks is untouched');
}

// ⑤ the first load
{
  const html = read(`${EX}/index.html`), at = s => html.indexOf(s), sum = read(`${EX}/board-data.js`);
  // the page names the summary and glance.js; glance.js opens the cards, or — with ?view=board — writes chunks.js and then the v1 engine
  const gl = read('engine/v2/glance.js'), gat = t => gl.indexOf(t);
  ok(at('board-data.js') > 0 && at('board-data.js') < at('v2/glance.js') && at('v1/board.js') < 0, 'page: summary, then glance.js');
  ok(gat("'chunks.js\"><\\/script>") > 0 && gat("'chunks.js\"><\\/script>") < gat("'board.js\"><\\/script>") && /Q\.get\('view'\) === 'board'/.test(gl), 'glance.js: ?view=board writes chunks.js, then the engine');
  ok(!/chunk\//.test(html.replace(/<!--[\s\S]*?-->/g, '')), 'page: no chunk file is named in the page — they are fetched when opened');
  ok(Buffer.byteLength(sum) <= FIRST_MAX, `first load: the summary is ${Buffer.byteLength(sum)} bytes (${FIRST_MAX} at most)`);
  const blocks = fs.readdirSync(path.join(root, EX, 'blocks'), {recursive: true}).filter(f => String(f).endsWith('.md') && !String(f).startsWith('00_')).map(f => path.basename(String(f), '.md').normalize('NFC').replace(/_/g, ' '));
  // a card shows up to three blocks that are left to do — those names, and no other, are in the summary
  const peeks = sum.split('\n').filter(l => /\bpeek: \[/.test(l)), bare = sum.split('\n').filter(l => !/\bpeek: \[/.test(l)).join('\n');
  ok(blocks.length === 14 && blocks.every(n => !bare.includes(`"${n}"`)), 'first load: the summary names no block outside the cards\' peek', blocks.filter(n => bare.includes(`"${n}"`)).join());
  ok(peeks.length === 4 && peeks.every(l => (l.match(/\["(part|todo)", /g) || []).length <= 3 && !/\["done"/.test(l)), 'first load: a card peeks at three blocks left to do at most', peeks.join(' | '));
  const {B} = load();
  ok(C.ids(B).every(id => fs.existsSync(path.join(root, EX, decodeURIComponent(C.fileOf(B, id))))), 'every chunk has its file');
  // made-up blocks only: the example is the memo app, and says so
  ok(/지어낸 본보기/.test(read(`${EX}/blocks/00_목차.md`)) && /지어낸/.test(read(`${EX}/README.md`)), 'the example says its blocks are made up');
}

// ⑥ what chunks.js leans on in the v1 engine
{
  const js = read('engine/v1/board.js'), css = read('engine/v1/board.css'), me = read('engine/v2/chunks.js');
  ok(js.includes('`el sh-${sh} st-${it.s}`') && js.includes('`el vw td sh-${TYPES[it.t][3]} st-${it.s}`') && js.includes('b.dataset.fid = it.f') && js.includes("' vw'"), 'v1: a box carries its state (st-…), its frame (data-fid) and the picture class (vw)');
  ok(js.includes('data-slot="brand"') && js.includes('data-slot="menu-top"') && /slot: n =>/.test(js), 'v1: places for a page\'s additions (ArchiBoard.slot)');
  ok(js.includes("$('#bFit').addEventListener('click'") && /\.tb-b\{/.test(css) && /\.mm-i\{/.test(css) && /\.mm-h\{/.test(css), 'v1: the fit button and the button classes chunks.js reuses');
  ok(['--okbg', '--warnbg', '--badbg', '--tb-fill', '--acc-ink'].every(v => css.includes(v + ':')), 'v1: the colour tokens chunks.js paints states with');
  ok(/window\.BOARD_CHUNK/.test(read(`${EX}/chunk/쓰기.js`)) && me.includes('root.BOARD_CHUNK'), 'a chunk file fills window.BOARD_CHUNK');
  ok(!/\bfetch\(|XMLHttpRequest|localStorage|cookie/.test(me), 'chunks.js sends nothing and stores nothing');
  // holding the board still is the engine's own switch now: BOARD.still (a press does not move the board) and BOARD.at (the place to start at)
  ok(js.includes('world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`') && js.includes('id="world"'), 'v1: the board layer carries the place as translate(x, y) scale(k)');
  ok(js.includes('const STILL = B.still !== false;') && js.includes('const held = () => STILL && !moveOk;') && /function fly\(t\) \{\n  if \(stay\(t\)\) return;/.test(js) && js.includes('const stay = t => held() && !(panelAsk && away(t));'), 'v1: BOARD.still — fly() does nothing unless a person asked for the move (every board, unless it says still: false; a link in the side panel takes the board only to what is outside the window)');
  ok(js.includes('if (B.at && isFinite(B.at.x) && isFinite(B.at.y) && B.at.k > 0') && js.indexOf('if (B.at && isFinite(B.at.x)') < js.indexOf('\nnavInit();\nkeepView();'), 'v1: BOARD.at — the place to start at, set before the first step is written');
  ok(js.includes('const STN = B.states') && js.includes('if (STN) Object.keys(VST)'), 'v1: BOARD.states names the states — in the corner marks too');
  ok(me.includes('if (B.still == null) B.still = true;') && me.includes('if (B.topdown == null) B.topdown = false;') && js.includes('const topDown = f => (f.topdown != null ? f.topdown : B.topdown) !== false;') && me.includes('if (kept) B.at = kept;') && !/abNav|PopStateEvent|popstate/.test(me.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), 'chunks.js sets the two switches and no longer borrows the back button\'s doors');
  ok(!/\bfly\(|\bcam\b\s*=/.test(me.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), 'chunks.js does not fly and does not set the camera itself');
}

// ⑦ opened in a browser
let seen = '';
{
  let pw = null;
  if (!flag('--no-browser')) try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], {encoding: 'utf8'}).trim()))('playwright'); } catch (e) { pw = null; }
  if (!pw) seen = ' (browser walk skipped — playwright-cli is not installed, or --no-browser)';
  else {
    const TYPE = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml'};
    const srv = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, {'content-type': TYPE[path.extname(f)] || 'application/octet-stream'}); r.end(fs.readFileSync(f));
    });
    await new Promise(done => srv.listen(0, '127.0.0.1', done));
    const base = `http://127.0.0.1:${srv.address().port}/${EX}/?view=board`, shots = opt('--shots'); // the board view of the page (it opens as cards — tools/test-glance.mjs walks those)
    if (shots) fs.mkdirSync(shots, {recursive: true});
    const b = await pw.chromium.launch({channel: 'chrome'}).catch(() => pw.chromium.launch());
    try {
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const phone = w < 500, ctx = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: 'ko-KR'});
        const p = await ctx.newPage(), got = [], errs = [];
        p.on('request', q => got.push(decodeURIComponent(new URL(q.url()).pathname)));
        p.on('pageerror', e => errs.push(String(e)));
        const still = () => p.waitForTimeout(700), wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const boxes = () => p.$$eval('#els .el', l => l.map(x => ({t: x.textContent.replace(/\s+/g, ' ').trim(), c: x.className, bg: getComputedStyle(x).backgroundColor})));
        const T = `${w}`;
        // where the board stands [x, y, zoom], once it has stopped moving
        const at = async () => { let a = null; for (let i = 0; i < 40; i++) { const c = await p.evaluate(() => { const m = /translate\((.+)px, (.+)px\) scale\((.+)\)/.exec(document.querySelector('#world').style.transform); return m ? m.slice(1).map(Number) : null; }); if (a && c && a.join() === c.join()) return c; a = c; await p.waitForTimeout(120); } return a; };
        const same = (a, c) => !!a && !!c && a.every((v, i) => Math.abs(v - c[i]) <= 1e-6 * Math.max(1, Math.abs(v)));

        await p.goto(base, {waitUntil: 'load'}); await still();
        ok(got.some(u => u.endsWith('/board-data.js')) && !got.some(u => u.includes('/chunk/')), `${T}: the first load fetches the summary and no chunk file`, got.filter(u => u.includes('/chunk/')).join());
        let bx = await boxes();
        ok(bx.length === 11 && bx.every(x => /^(있음|채울 것|없음) \d+눌러서 펴기$/.test(x.t)), `${T}: eleven count boxes`, bx.map(x => x.t).join(' | '));
        ok(new Set(['abk-done', 'abk-part', 'abk-todo'].map(s => (bx.find(x => x.c.includes(s)) || {}).bg)).size === 3, `${T}: count boxes — three states, three colours`);
        ok(await wide() <= 0, `${T}: nothing overflows sideways`);
        const tog = p.locator('.abk-left');
        ok(await tog.count() === 1 && (await tog.textContent()).trim() === '남은 것만 보기' && await tog.getAttribute('aria-pressed') === 'false', `${T}: the toggle is there, off`);
        const r = await tog.boundingBox();
        ok(r && r.x >= 0 && r.x + r.width <= w && r.height >= 44, `${T}: the toggle fits the screen and is 44px tall`, JSON.stringify(r));
        ok(await p.locator('#els .el', {hasText: '채울 것 2'}).first().getAttribute('aria-label') === '쓰기 · 채울 것 2 · 눌러서 펴기', `${T}: a count box says which chunk it opens`);
        if (shots) await p.screenshot({path: path.join(shots, `board-${w}-first.png`)});

        // a count box opens its chunk
        got.length = 0;
        let here = await at();
        await Promise.all([p.waitForNavigation({waitUntil: 'load'}), p.locator('#els .el', {hasText: '채울 것 2'}).first().click()]); await still();
        ok(same(here, await at()) && !/[?&]at=/.test(p.url()), `${T}: opening a chunk leaves the board where it was, at the same zoom`, `${here} → ${await at()} · ${p.url()}`);
        const chunkFiles = got.filter(u => u.includes('/chunk/'));
        ok(/[?&]c=k_[0-9a-f]+$/.test(p.url()) && chunkFiles.length === 1 && chunkFiles[0].endsWith('/chunk/쓰기.js'), `${T}: a count box fetches its chunk file, and only that one`, `${p.url()} · ${chunkFiles.join()}`);
        bx = await boxes();
        ok(['빠른 메모', '자동 저장', '되돌리기', '꼬리표', '사진 붙이기'].every(n => bx.some(x => x.t.includes(n))) && bx.length === 5 + 8, `${T}: the five blocks of 쓰기 are boxes now`, bx.map(x => x.t).join(' | '));
        ok(new Set(['st-done', 'st-part', 'st-todo'].map(s => (bx.find(x => x.c.includes(s)) || {}).bg)).size === 3, `${T}: blocks — three states, three colours`);
        ok(await wide() <= 0, `${T}: opened — nothing overflows sideways`);
        if (shots) await p.screenshot({path: path.join(shots, `board-${w}.png`)});

        // a box shows what was checked and what is left to fill
        here = await at();
        await p.locator('#els .el', {hasText: '자동 저장'}).first().click(); await still();
        ok(same(here, await at()), `${T}: the description opens where the board stands`, `${here} → ${await at()}`);
        const panel = await p.$eval('#panel', x => x.hidden ? '' : x.textContent.replace(/\s+/g, ' '));
        ok(/블록 · 채울 것/.test(panel) && /확인한 것\s?2026-12-02 저장 시험 넷 통과/.test(panel) && /채울 것\s?끊겼다 이어지면 못 보낸 글을 다시 보내기/.test(panel) && /memo-app:web\/save\.js/.test(panel),
          `${T}: a box opens "checked · to fill · where"`, panel.slice(0, 200));
        // while a description is open the engine may move its frame picker up beside the board's name (a phone): the toggle must not cover it
        const hit = await p.evaluate(() => { const r = q => { const e = document.querySelector(q); return e ? e.getBoundingClientRect() : null; }, a = r('.abk-left'), c = r('.hud-bl'); return !a || !c || !a.width || !c.width ? 'missing' : !(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top) ? `${JSON.stringify(a)} over ${JSON.stringify(c)}` : ''; });
        ok(hit === '', `${T}: the toggle and the frame picker do not overlap while a description is open`, hit);
        const corner = await p.$$eval('#els .el .chip', l => l.map(x => x.textContent.trim()));
        ok(corner.length >= 3 && corner.every(t => t === '채울 것' || t === '없음'), `${T}: the corner marks say 채울 것 · 없음 (never 일부 · 아직)`, corner.join(' | '));
        if (shots) await p.screenshot({path: path.join(shots, `board-${w}-box.png`)});

        // left to do only
        here = await at();
        await Promise.all([p.waitForNavigation({waitUntil: 'load'}), p.locator('.abk-left').click()]); await still();
        ok(same(here, await at()) && !/[?&]at=/.test(p.url()), `${T}: the toggle leaves the board where it was, at the same zoom`, `${here} → ${await at()}`);
        bx = await boxes();
        ok(/[?&]left=1/.test(p.url()) && bx.length > 0 && bx.every(x => !x.c.includes('st-done') && !x.c.includes('abk-done')) && !bx.some(x => x.t.includes('빠른 메모')) && bx.some(x => x.t.includes('사진 붙이기')), `${T}: the toggle hides the done boxes`, bx.map(x => x.t).join(' | '));
        ok(await p.locator('.abk-left').getAttribute('aria-pressed') === 'true', `${T}: the toggle says it is on`);
        if (shots) await p.screenshot({path: path.join(shots, `board-${w}-left.png`)});

        // back, in the order things were done: the toggle off → the box closed (the engine's own step) → the chunk closed
        await p.goBack({waitUntil: 'load'}); await still();
        ok(!/left=1/.test(p.url()) && (await boxes()).some(x => x.t.includes('빠른 메모')), `${T}: back turns the toggle off`);
        await p.goBack(); await still();
        ok(/[?&]c=k_[0-9a-f]+$/.test(p.url()) && await p.$eval('#panel', x => x.hidden), `${T}: back again closes the box, the chunk stays open`, p.url());
        await p.goBack({waitUntil: 'load'}); await still();
        ok(!/[?&]c=/.test(p.url()) && (await boxes()).length === 11, `${T}: a third back closes the chunk`, p.url());

        // More holds the rest: open all
        await p.locator('#bMore').click(); await p.waitForTimeout(300);
        const items = await p.$$eval('#mm [data-slot="menu-top"] .mm-i', l => l.map(x => x.firstChild.textContent));
        ok(items.join() === '모두 펴기,한눈에 보기', `${T}: More offers "open all" and the way back to the cards`, items.join());
        got.length = 0;
        here = await at();
        await Promise.all([p.waitForNavigation({waitUntil: 'load'}), p.locator('#mm [data-slot="menu-top"] .mm-i').first().click()]); await still();
        ok(same(here, await at()), `${T}: "open all" leaves the board where it was, at the same zoom`, `${here} → ${await at()}`);
        ok(/[?&]c=all$/.test(p.url()) && got.filter(u => u.includes('/chunk/')).length === 4 && (await boxes()).length === 14, `${T}: open all fetches the four chunk files — fourteen blocks`, p.url());
        // every block pressed, one after another: each opens its description, and the board's place and zoom never change.
        // A block in the open is pressed with the mouse or a finger; one under the description panel, with the keyboard
        here = await at();
        const blocks = p.locator('#els .el'), moved = [], shut = [], how = {point: 0, key: 0};
        for (let i = 0, n = await blocks.count(); i < n; i++) {
          await p.keyboard.press('Escape'); await p.waitForTimeout(150);
          const el = blocks.nth(i), name = (await el.textContent()).replace(/\s+/g, ' ').trim().slice(0, 16);
          const pt = await el.evaluate(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && e.contains(t) ? [x, y] : null; });
          if (pt) { if (phone) await p.touchscreen.tap(pt[0], pt[1]); else await p.mouse.click(pt[0], pt[1]); how.point++; }
          else { await el.evaluate(e => e.focus({preventScroll: true})); await p.keyboard.press('Enter'); how.key++; }
          await p.waitForTimeout(150);
          const now = await at();
          if (!same(here, now)) moved.push(`${name}: ${here} → ${now}`);
          if (await p.$eval('#panel', x => x.hidden)) shut.push(name);
        }
        ok(await blocks.count() === 14 && moved.length === 0, `${T}: all fourteen blocks pressed — the board's place and zoom stay`, moved.join(' | '));
        ok(shut.length === 0 && how.point > 0, `${T}: every press opened its description (pointer ${how.point} · keyboard ${how.key})`, shut.join(' | '));
        ok(errs.length === 0, `${T}: no script error`, errs.join(' · '));
        await ctx.close();
      }
      seen = ' (browser walk at 1440 and 390 included)';
    } finally { await b.close(); srv.close(); }
  }
}

console.log(`engine v2 chunks — ${pass} passed · ${fail} failed${seen}`);
process.exit(fail ? 1 : 0);
