#!/usr/bin/env node
// engine/v2 skeleton tests (no browser):
//   ① the step table comes out of board data in the right order — the memo board gives all seven steps
//   ② old-shaped boards (engine 1.0 rows · cards + gantt · front pictures only · no frames) still plan: every frame lands in exactly one step, empty steps are skipped
//   ③ requirement numbers reach the expected models · ④ addresses round-trip and fall back · ⑤ every model has an adapter, every diagram model draws
//   ⑥ switch.js opens the shell only with ?engine=2
//   ⑦ the frame rules one by one (tools/fixtures/v2/rules.js) and the step table as text — `ab steps` prints the same table (rust/tests/steps.sh compares the bytes)
//   ⑧ the frame (stage 2): a step taken inside the board rides behind the shell's address (&in=) · the v1 door (chrome · path · zoom) and the shell that uses it, read as text
//   ⑨ the same, opened (only when playwright-cli is installed · skipped with --no-browser, so CI reads ⑧ only): one set of buttons at 1440 and 390,
//      and the back button undoes steps inside the board, then the model, then the step
// Usage: node tools/test-v2.mjs [--no-browser]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const S = require(path.join(root, 'engine/v2/steps.js'));
const R = require(path.join(root, 'engine/v2/route.js'));
const A = require(path.join(root, 'engine/v2/adapters.js'));
const D = require(path.join(root, 'engine/v1/diagram.js'));

let pass = 0, fail = 0;
const ok = (cond, name, more) => { if (cond) pass++; else { fail++; console.log(`FAIL · ${name}${more ? ' — ' + more : ''}`); } };
const load = (...files) => { const ctx = {window: {}}; vm.createContext(ctx); files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx)); return ctx.window.BOARD; };
const keys = p => Object.fromEntries(p.map(s => [s.id, s.models.map(m => m.key)]));
const ORDER = ['why', 'who', 'order', 'build', 'data', 'place', 'judge'];

// every frame exactly once, steps in fixed order, numbering 1..n, every model has an adapter and every diagram model draws
function common(name, B) {
  const p = S.plan(B), all = p.flatMap(s => s.models.map(m => m.key));
  ok(p.every((s, i) => s.n === i + 1 && s.of === p.length), `${name}: steps are numbered 1..${p.length}`);
  ok(p.map(s => s.id).every((id, i, a) => i === 0 || ORDER.indexOf(a[i - 1]) < ORDER.indexOf(id)), `${name}: steps keep the reading order`, p.map(s => s.id).join(','));
  ok(p.every(s => s.models.length > 0), `${name}: no empty step is shown`);
  (B.frames || []).forEach(f => ok(all.filter(k => k === 'frame:' + f.id).length === 1, `${name}: frame ${f.id} is in exactly one step`));
  ok(new Set(all).size === all.length, `${name}: no model is listed twice`);
  p.forEach(s => s.models.forEach(m => {
    ok(A.show(m, {}).where !== 'none', `${name}: ${m.key} has an adapter`);
    if (m.kind === 'dia') { const spec = Object.assign({id: m.id}, B.diagrams[m.id]); let svg = ''; try { svg = D.svg(spec, {board: B}); } catch (e) { svg = 'ERR ' + e.message; }
      ok(/^<svg/.test(svg), `${name}: ${m.key} draws with engine/v1/diagram.js`, svg.slice(0, 80)); }
  }));
  return p;
}

// ① memo board: all seven steps
{
  const B = load('examples/memo/board-data.js'), p = common('memo', B), k = keys(p);
  ok(p.map(s => s.id).join(',') === ORDER.join(','), 'memo: seven steps why → judge', p.map(s => s.id).join(','));
  ok(k.why[0] === 'reqs' && k.why.includes('frame:design') && k.why.includes('frame:why'), 'memo: why = requirement numbers + design map + goals', k.why.join(' '));
  ok(k.who.includes('frame:big') && k.who.includes('ucs'), 'memo: who = one-page picture + use cases', k.who.join(' '));
  ok(['frame:trip', 'frame:loop', 'uc:save', 'uc:find', 'dia:seq_save'].every(x => k.order.includes(x)), 'memo: order = chain + loop + flowcharts + sequence diagrams', k.order.join(' '));
  ok(['frame:parts', 'frame:objects', 'dia:cls_all'].every(x => k.build.includes(x)), 'memo: structure = layered view + object map + class diagram', k.build.join(' '));
  ok(k.data.join() === 'frame:data', 'memo: data = data map', k.data.join(' '));
  ok(k.place.join() === 'boxes:place', 'memo: placement = its node boxes (no frame or diagram of its own)', k.place.join(' '));
  ok(['frame:judge', 'frame:road', 'impact'].every(x => k.judge.includes(x)), 'memo: decisions = charts + gantt + impact', k.judge.join(' '));
  ok(p[2].models.find(m => m.key === 'dia:seq_save').label === '메모를 저장한다', 'memo: an untitled diagram takes its use case name');
  // ③ requirement thread
  const I = S.reqIndex(B);
  ok(Object.keys(I).join() === 'FR-1,NFR-1,FR-2', 'memo: three requirement numbers', Object.keys(I).join());
  ok(['reqs', 'frame:design', 'uc:save', 'dia:seq_save', 'frame:objects', 'impact'].every(x => I['FR-1'].keys.includes(x)), 'memo: FR-1 reaches design map · flowchart · sequence · object map · impact', I['FR-1'].keys.join(' '));
  const fr = A.show(p[3].models.find(m => m.key === 'frame:objects'), {on: 'FR-1', reqs: I});
  ok(JSON.stringify(fr.calls) === JSON.stringify([['openFrame', 'objects'], ['impact', 'rq_keep']]), 'memo: following FR-1 on a frame opens it and lights what FR-1 reaches', JSON.stringify(fr.calls));
  const far = p.flatMap(x => x.models).find(m => m.kind === 'frame' && !I['FR-1'].keys.includes(m.key));
  ok(far && JSON.stringify(A.show(far, {on: 'FR-1', reqs: I}).calls) === JSON.stringify([['openFrame', far.id]]), 'memo: a frame FR-1 does not reach is only opened', far && far.key);
}

// ② the skill's own board (with diagrams.js) and old-shaped boards
{
  const B = load('docs/board/board-data.js', 'docs/board/diagrams.js'), p = common('docs/board', B), k = keys(p);
  ok(p.length === 7, 'docs/board: seven steps', p.map(s => s.id).join(','));
  ok(k.place.includes('dia:dep_place') && k.place.includes('frame:v_place'), 'docs/board: placement = deployment diagram + "where it is" picture', k.place.join(' '));
  ok(k.data.includes('dia:er_create') && k.data.includes('frame:data'), 'docs/board: data = ER + data map', k.data.join(' '));
  const ids = Object.keys(B.diagrams).filter(id => S.stepOfDiagram(B.diagrams[id]));
  ok(ids.every(id => p.some(s => s.models.some(m => m.key === 'dia:' + id))), 'docs/board: every drawable diagram is in a step');
  // the two frames the rules cannot place carry a `step` field; without it the board still plans and only those two move back
  ok(k.order.includes('frame:v_flow') && k.why.includes('frame:practices'), 'docs/board: step fields put "how a word becomes a board" in order and the method cards in why', JSON.stringify([k.order.slice(0, 5), k.why]));
  ok(k.order.includes('frame:v_bpmn') && k.build.includes('frame:arch_4tier') && k.who.includes('frame:v_arch'), 'docs/board: a picture of mostly steps → order, the layered detail → structure, the opening frame → who');
  const old = load('docs/board/board-data.js', 'docs/board/diagrams.js'); old.frames.forEach(f => { delete f.step; });
  const ko = keys(common('docs/board without step', old)), where = (kk, key) => ORDER.find(s => (kk[s] || []).includes(key));
  const moved = old.frames.map(f => 'frame:' + f.id).filter(key => where(k, key) !== where(ko, key));
  ok(moved.join() === 'frame:v_flow,frame:practices' && where(ko, 'frame:v_flow') === 'build' && where(ko, 'frame:practices') === 'order', 'docs/board without step: same board, only the two frames fall back to the guess', moved.join());
}
{
  const B = load('tools/fixtures/v2/old-1.0.js'), p = common('old 1.0', B), k = keys(p);
  ok(p.map(s => s.id).join() === 'why,who,order,build,data,place', 'old 1.0: six steps, no decisions step', p.map(s => s.id).join());
  ok(k.why.join() === 'frame:goals' && k.who.join() === 'boxes:who' && k.place.join() === 'frame:run', 'old 1.0: rows frames go by their layer; a step with only boxes lists them', JSON.stringify(k));
}
{
  const B = load('tools/fixtures/v2/cards-time.js'), p = common('cards + time', B);
  ok(p.map(s => s.id).join() === 'order,judge', 'cards + time: two steps — scene cards, then gantt + chart', p.map(s => s.id).join());
  ok(keys(p).judge.includes('ins:status'), 'cards + time: a chart with no frame of its own is a decisions model');
}
{
  const B = load('tools/fixtures/v2/view-only.js'), p = common('front only', B), k = keys(p);
  ok(k.who.join() === 'frame:big' && k.order.join() === 'frame:trip' && k.place.join() === 'frame:where', 'front only: wide picture → who, chain → order, step override → placement', JSON.stringify(k));
  ok(p[0].title === 'Who · what', 'front only: an English board gets English step names', p[0].title);
}
{
  const p = S.plan(load('tools/fixtures/v2/empty.js'));
  ok(Array.isArray(p) && p.length === 0, 'empty: no frames → no steps, no error');
  ok(R.fit({s: 'why', m: '', on: ''}, p).s === '', 'empty: the address falls back to nothing');
}

// ⑦ the rules, one frame each
{
  const B = load('tools/fixtures/v2/rules.js'), p = common('rules', B), k = keys(p);
  const why = Object.fromEntries(p.flatMap(s => s.models.filter(m => m.why).map(m => [m.key, m.why.join(' ')])));
  const at = (key, step, rule, name) => ok((k[step] || []).includes(key) && why[key] === rule, `rules: ${name}`, `${key} → ${ORDER.find(s => (k[s] || []).includes(key))} (${why[key]})`);
  at('frame:big', 'who', 'start', 'the frame `start` names is the one-page picture, even when it is not first and is mostly steps');
  at('frame:trip', 'order', 'boxes order 2 3', 'a front picture of mostly steps is a sequence chain');
  at('frame:keep', 'data', 'boxes data 2 5', 'another front picture goes by the layer it draws most, even under half');
  at('frame:bare', 'who', 'none', 'a front picture with no boxes stays with who · what');
  at('frame:goals', 'why', 'boxes why 1 2', 'a layered frame goes to the layer that holds half (a tie goes to the earlier step)');
  at('frame:stack', 'build', 'mixed why 2 5', 'a layered frame where no layer holds half is the layered view → structure');
  at('frame:flows', 'order', 'flow', 'a frame with flowcharts and no boxes → order');
  at('frame:blank', 'build', 'none', 'a frame with nothing to go by → structure');
  at('frame:models', 'build', 'dias build 2 3', 'cards follow their diagrams');
  at('frame:scenes', 'order', 'cards', 'plain cards are an order of scenes');
  at('frame:said', 'judge', 'step', 'a step field wins on cards');
  at('frame:path', 'order', 'step', 'a step field wins on a front picture');
  at('dia:er', 'build', 'step', 'a step field wins on a diagram');
  ok(p.flatMap(s => s.models).find(m => m.key === 'frame:path').layout === 'chain' && p.flatMap(s => s.models).find(m => m.key === 'frame:keep').layout === 'pic', 'rules: front pictures are named by where they land (chain in order, picture elsewhere)');
  ok(S.onePage({frames: [{id: 'a', layout: 'view'}], elements: [['a', 'x', 'bprocess', 'X'], ['a', 'y', 'bprocess', 'Y']]}).id === '', 'rules: with no start, a first picture of one layer is not taken for the one-page picture');
  const t = S.table(B), lines = t.split('\n');
  ok(lines[0] === '# Rules \\| one of each board — 단계 순서 표' && lines[2] === '단계 7 · 모델 19 · 창 12 · step 칸 3', 'table: title (| escaped, line break folded) and counts', lines[0] + ' / ' + lines[2]);
  ok(lines.filter(l => l.startsWith('| ')).length === 1 + 19 && lines.includes('| 4 짜임 | `frame:stack` | Layer by layer | 층별 뷰 | 절반을 채운 층 없음 (왜 2 / 5) |'), 'table: one row per model with the rule in words');
  ok(t === fs.readFileSync(path.join(root, 'rust/tests/steps/rules.md'), 'utf8'), 'table: same bytes as the sample ab steps is held to (rust/tests/steps/rules.md)');
  ok(S.table(load('tools/fixtures/v2/view-only.js')).split('\n').slice(0, 5).join('|') === '# Front only — step table||steps 5 · models 5 · frames 3 · step fields 1||| Step | Model | Name | Kind | Why here |', 'table: an English board gets an English table');
  ok(S.table(load('tools/fixtures/v2/empty.js')) === '# Empty — 단계 순서 표\n\n단계 0 · 모델 0 · 창 0 · step 칸 0\n', 'table: a board with no steps is a title and a count');
}

// ④ addresses
{
  const st = {s: 'order', m: 'dia:seq_save', on: 'FR-1'};
  ok(R.format(st) === '#s=order&m=dia:seq_save&on=FR-1', 'route: format', R.format(st));
  ok(R.same(R.parse(R.format(st)), st), 'route: parse(format(x)) = x');
  ok(R.same(R.parse('#go=rq_keep'), {s: '', m: '', on: ''}), 'route: a v1 address (#go=) is not read as a v2 one');
  const B = load('examples/memo/board-data.js'), p = S.plan(B), I = S.reqIndex(B);
  ok(R.same(R.fit({s: 'nope', m: '', on: ''}, p, I), {s: 'why', m: 'reqs', on: ''}), 'route: an unknown step falls back to the first step');
  ok(R.same(R.fit({s: '', m: 'dia:cls_all', on: 'FR-9'}, p, I), {s: 'build', m: 'dia:cls_all', on: ''}), 'route: a model alone finds its step; an unknown number is dropped');
  ok(R.same(R.fit({s: 'data', m: 'frame:big', on: 'FR-1'}, p, I), {s: 'data', m: 'frame:data', on: 'FR-1'}), 'route: a model from another step falls back to this step\'s first model');
}

// ⑥ switch.js
{
  const src = fs.readFileSync(path.join(root, 'engine/v2/switch.js'), 'utf8');
  const run = href => { let to = null; const ctx = {URL, location: {href, replace: u => { to = u; }}, document: {currentScript: {src: 'http://x.test/engine/v2/switch.js'}}, window: {}}; vm.createContext(ctx); vm.runInContext(src, ctx); return to; };
  ok(run('http://x.test/examples/memo/index.html') === null, 'switch: without ?engine=2 nothing happens');
  const to = run('http://x.test/examples/memo/index.html?engine=2&lang=en#s=data');
  const u = to && new URL(to);
  ok(u && u.pathname === '/engine/v2/index.html' && u.searchParams.get('board') === 'http://x.test/examples/memo/index.html?lang=en' && u.hash === '#s=data', 'switch: ?engine=2 opens the shell with the board page (engine param removed, lang and v2 hash kept)', to);
}

// ⑧ the frame — addresses that carry a step inside the board, and the door between the shell and the v1 board
{
  ok(R.inner('#go=ac_api') === 'go:ac_api' && R.hash('go:ac_api') === '#go=ac_api', 'inner: a v1 address rides as key:arguments and comes back unchanged');
  const v1 = ['#in=obj_api,store%2Fwrite,ac_web&m=build', '#fr=design', '#ust=save,2', '#go=%EC%83%81%EC%9E%90', '#mode=build'];
  ok(v1.every(h => R.hash(R.inner(h)) === h), 'inner: every v1 address shape round-trips (arguments, encoded text, the builder side)', v1.map(h => R.inner(h)).join(' '));
  ok(R.inner('#s=why&m=reqs') === '' && R.inner('#go=a&x=1') === '' && R.hash('go:a b') === '' && R.hash('nope') === '', 'inner: anything that is not a v1 address is dropped');
  const st = {s: 'build', m: 'frame:objects', on: 'FR-1', in: 'go:ac_api;build'};
  ok(R.format(st) === '#s=build&m=frame:objects&on=FR-1&in=go:ac_api;build', 'route: the step inside the board comes last in the address', R.format(st));
  ok(R.same(R.parse(R.format(st)), st), 'route: parse(format(x)) = x with a step inside');
  ok(R.parse('#s=build&in=<script>').in === '' && R.format({s: 'build', in: 'x y'}) === '#s=build', 'route: a malformed step inside is not carried');
  const B = load('examples/memo/board-data.js'), p = S.plan(B), I = S.reqIndex(B);
  ok(R.same(R.fit(st, p, I), st), 'route: a step inside stays with the model it was taken in');
  ok(R.fit({s: 'build', m: 'frame:nope', on: '', in: 'go:ac_api'}, p, I).in === '' && R.fit({s: 'build', m: '', on: '', in: 'go:ac_api'}, p, I).in === '', 'route: when the model falls back, the step inside is dropped');
  ok(R.same(R.fit({s: 'judge', m: 'impact', on: '', in: 'imp:rq_keep'}, p, I), {s: 'judge', m: 'impact', on: '', in: 'imp:rq_keep'}), 'route: a list model keeps the board step opened from one of its rows');

  const v1js = fs.readFileSync(path.join(root, 'engine/v1/board.js'), 'utf8'), v1css = fs.readFileSync(path.join(root, 'engine/v1/board.css'), 'utf8');
  const sh = fs.readFileSync(path.join(root, 'engine/v2/shell.js'), 'utf8'), html = fs.readFileSync(path.join(root, 'engine/v2/index.html'), 'utf8'), css = fs.readFileSync(path.join(root, 'engine/v2/shell.css'), 'utf8');
  ok(/\bchrome: on =>/.test(v1js) && /\bpath: host =>/.test(v1js) && /\bzoom: f =>/.test(v1js), 'door: v1 offers ArchiBoard.chrome · path · zoom');
  ok(/\.app\[data-chrome="off"\] :is\(\.top,\.hud,\.coach\)\{display:none!important\}/.test(v1css), 'door: chrome(false) hides the four corners and the coach mark');
  ok(/if \(navHost\) try \{ navHost\.write\(s, how === 'push' \? 'push' : 'replace', navHash\(s\)\)/.test(v1js) && /if \(navHost\) navHost\.go\(d\)/.test(v1js), 'door: with a host, v1 writes no history of its own — steps and back · forward go to the host');
  ok(/typeof AB\.chrome === 'function'/.test(sh) && /typeof AB\.path === 'function'/.test(sh) && /typeof AB\.zoom === 'function'/.test(sh), 'shell: a board on an older engine (no door) still opens');
  const n = (src, re) => (src.match(re) || []).length;
  ok(n(html, /<button\b/g) === 7 && n(html, /id="(zOut|zIn|bFit|bFull)"/g) === 4, 'shell: the page has one set of fixed buttons — previous · next, the view switch, zoom out · in · fit · full screen', String(n(html, /<button\b/g)));
  ok(/const VIEWS = \['daily', 'work', 'first'\], VIEW = 'first';/.test(sh) && n(sh, /daily: '/g) === 2 && n(sh, /work: '/g) === 2, 'shell: three places for a view (ko · en), one of them built');
  ok(/aria-disabled="true" aria-describedby="vwNote"/.test(sh) && /id="vwNote"/.test(html), 'shell: a view that is not built says so (label, description, a status line when pressed)');
  ok(/\.v2\.full \.sp\{display:none\}/.test(css) && /requestFullscreen/.test(sh) && /fullscreenchange/.test(sh), 'shell: full screen gives the canvas the side panel\'s room and follows the browser leaving full screen');
}

// ⑨ the frame, opened in a browser
let seen = '';
{
  const { execFileSync, execFile } = await import('node:child_process');
  let cli = !process.argv.includes('--no-browser');
  if (cli) try { execFileSync('playwright-cli', ['--version'], {stdio: 'ignore'}); } catch (e) { cli = false; }
  if (!cli) seen = ' (browser walk skipped — playwright-cli is not installed, or --no-browser)';
  else {
    const http = await import('node:http'), os = await import('node:os');
    const TYPE = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'};
    const server = http.createServer((q, r) => { const file = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': (TYPE[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store'}); fs.createReadStream(file).pipe(r); });
    await new Promise(done => server.listen(0, '127.0.0.1', done));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-v2-')), run = args => new Promise((done, no) => execFile('playwright-cli', ['-s=archi-board-v2', ...args], {encoding: 'utf8', cwd: tmp, maxBuffer: 1 << 24}, (e, out, err) => (e ? no(new Error((err || out || e.message).toString())) : done(out))));
    // The function below is turned into text and runs on the browser side — it cannot see anything outside itself; only __BASE__ is filled in.
    const inPage = async page => {
      const BASE = '__BASE__', out = {sizes: [], walk: []};
      const board = () => page.frames().find(f => f !== page.mainFrame());
      const open = async url => { await page.goto('about:blank'); await page.goto(BASE + url); await page.waitForFunction(() => document.querySelectorAll('.st').length > 0); await page.waitForTimeout(1200); };
      const at = async () => (await page.evaluate(() => location.hash)) + ' | ' + await board().evaluate(() => document.getElementById('panel').hidden ? '-' : document.getElementById('pT').textContent) + ' | ' + await page.evaluate(() => document.getElementById('pane').hidden ? 'board' : 'pane');
      const step = async (name, fn) => { await fn(); await page.waitForTimeout(700); out.walk.push([name, await at()]); };
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({width: w, height: h});
        await open('examples/memo/index.html?engine=2#s=build&m=frame:objects');
        out.sizes.push(Object.assign({w}, await page.evaluate(() => { const vis = el => el.offsetParent !== null && el.getBoundingClientRect().width > 2;
          return {over: document.documentElement.scrollWidth > innerWidth, tools: [...document.querySelectorAll('#tools button')].filter(vis).length, views: [...document.querySelectorAll('.vb')].filter(vis).length, viewBtn: vis(document.getElementById('vwNow')), bar: Math.round(document.querySelector('.sb').getBoundingClientRect().height),
            small: [...document.querySelectorAll('button')].filter(b => vis(b) && (b.getBoundingClientRect().width < 24 || b.getBoundingClientRect().height < 24)).length, unnamed: [...document.querySelectorAll('button')].filter(b => vis(b) && !(b.getAttribute('aria-label') || b.textContent.trim())).length}; }),
          {corners: await board().evaluate(() => [...document.querySelectorAll('.top button,.top a,.hud button,.coach button')].filter(el => el.offsetParent !== null).length)}));
      }
      await page.setViewportSize({width: 1440, height: 900});
      await open('examples/memo/index.html?engine=2');
      await step('start', async () => {});
      await step('step', () => page.click('.st[data-s="build"]'));
      await step('model', () => page.click('.mb[data-m="frame:objects"]'));
      await step('inside 1', () => board().click('#pB [data-obj]'));
      await step('inside 2', () => board().click('#pB [data-obj], #pB [data-go]'));
      for (const name of ['back 1', 'back 2', 'back 3', 'back 4']) await step(name, () => page.goBack());
      await step('forward ×3', async () => { for (let i = 0; i < 3; i++) { await page.goForward(); await page.waitForTimeout(300); } });
      await step('reload', async () => { await page.reload(); await page.waitForFunction(() => document.querySelectorAll('.st').length > 0); await page.waitForTimeout(900); });
      await step('panel ←', () => board().click('#pTr .ptr-b'));
      await step('keys in board', async () => { await board().evaluate(() => document.getElementById('board').focus()); await board().press('body', 'Shift+ArrowRight'); });
      await step('list', () => page.click('.st[data-s="judge"]'));
      await step('list model', () => page.click('.mb[data-m="impact"]'));
      await step('row', () => page.click('#pane [data-box]'));
      await step('back to list', () => page.goBack());
      await open('engine/v2/index.html?board=../../examples/memo/index.html#s=build&m=frame:objects&in=obj:ac_web;build');
      await step('sent', async () => {});
      await step('sent back', () => page.goBack());
      return 'V2' + encodeURIComponent(JSON.stringify(out)) + 'V2';
    };
    const code = path.join(tmp, 'walk.js'); fs.writeFileSync(code, inPage.toString().replace('__BASE__', `http://127.0.0.1:${server.address().port}/`));
    try {
      await run(['open', 'about:blank']);
      const res = JSON.parse(decodeURIComponent((await run(['run-code', '--filename=' + code])).split('V2')[1]));
      res.sizes.forEach(z => {
        ok(z.corners === 0, `opened ${z.w}: no v1 corner button shows inside the shell`, String(z.corners));
        ok(z.tools === 4 && (z.w > 1100 ? z.views === 3 && !z.viewBtn : z.views === 0 && z.viewBtn), `opened ${z.w}: one set — four canvas tools, the view switch (${z.w > 1100 ? 'three places' : 'one button that opens the three'})`, JSON.stringify(z));
        ok(!z.over && z.bar <= 60 && !z.small && !z.unnamed, `opened ${z.w}: nothing overflows sideways, the bar is ${z.bar}px, every button is 24px or more and has a name`, JSON.stringify(z));
      });
      const W = Object.fromEntries(res.walk), is = (name, want) => ok(W[name] === want, `walk: ${name}`, `${W[name]}  (want ${want})`);
      is('start', '#s=why&m=reqs | - | pane');
      is('model', '#s=build&m=frame:objects | 객체 지도 | board');
      is('inside 1', '#s=build&m=frame:objects&in=obj:ba_user;build | 사용자 | board');
      ok(/&in=(obj|go):/.test(W['inside 2']) && W['inside 2'] !== W['inside 1'], 'walk: a second step inside the board is a second address', W['inside 2']);
      is('back 1', W['inside 1']);                       // steps inside the board come back first,
      is('back 2', W.model);                             // then the model,
      is('back 3', W.step);                              // then the step
      is('back 4', W.start);
      is('forward ×3', W['inside 1']);
      is('reload', W['inside 1']);
      is('panel ←', W.model);                            // the ← in the board's own side panel walks the same history
      ok(W['keys in board'].startsWith('#s=data&m=frame:data |'), 'walk: Shift + → inside the board moves to the next step, and is not kept as a step inside the board', W['keys in board']);
      is('list model', '#s=judge&m=impact | - | pane');
      ok(/^#s=judge&m=impact&in=imp:[^ ]+ \| .+ \| board$/.test(W.row), 'walk: a row of a list opens on the board as a step inside that model', W.row);
      is('back to list', W['list model']);
      is('sent', '#s=build&m=frame:objects&in=obj:ac_web;build | 웹 화면 | board');
      is('sent back', W.model);                          // a sent address opens the step inside; back returns to the model, not out of the board
      seen = ' · opened at 1440 and 390, history walked';
    } catch (e) { ok(false, 'the browser walk ran', e.message.split('\n')[0]); }
    finally { try { await run(['close']); } catch (e) { /* already closed */ } server.close(); fs.rmSync(tmp, {recursive: true, force: true}); }
  }
}

console.log(`engine/v2: ${pass} passed, ${fail} failed${seen}`);
process.exit(fail ? 1 : 0);
