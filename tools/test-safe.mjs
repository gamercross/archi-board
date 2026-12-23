#!/usr/bin/env node
// 바깥에서 온 주소와 이름표(id)가 이 사이트의 화면에서 코드가 되지 못하는지 본다.
//   ① 단계 보기(engine/v2/shell.js)의 ?board= 는 이 사이트의 http(s) 주소만 연다. 아니면 본보기 보드를 연다
//   ② 가져오기가 id에 글자 · 숫자 · 밑줄 · 줄표만 남기고, 가리키는 곳도 같이 바꾼다
//   ③ 엔진이 그리기 전에 id를 거르고, 본보기 보드에서는 아무것도 바꾸지 않는다
//   ④ 브라우저로 실제로 열어 본다(playwright-cli가 있을 때만)
// 쓰는 법: node tools/test-safe.mjs [--no-browser]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import http from 'node:http';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0, bad = 0;
const ok = (t, what, got) => { n++; if (!t) { bad++; console.error('✗ ' + what + (got === undefined ? '' : ' — ' + got)); } };

const SAMPLE = '/examples/memo/index.html';
const REFUSED = [['javascript:', 'javascript:void(parent.ran=1)'], ['data:', 'data:text/html,x'], ['다른 사이트', 'http://other.test/x.html'], ['//다른 사이트', '//other.test/x.html'], ['역슬래시', '\\\\other.test\\x.html'], ['같은 이름의 다른 프로토콜', 'ftp://x.test/x.html'], ['주소가 아닌 글', 'http://']];
const OPENED = [['상대 주소', '../../examples/blocks/index.html', '/examples/blocks/index.html'], ['뿌리부터 적은 주소', '/docs/board/index.html', '/docs/board/index.html'], ['온전한 주소', 'http://x.test/docs/board/index.html?lang=en', '/docs/board/index.html']];

// ① 쪽 없이 — 틀이 안쪽 창에 넘기는 주소만 본다
{
  const src = read('engine/v2/shell.js'), els = {};
  const open = board => {
    const any = () => new Proxy(function () {}, { get: (o, k) => k in o ? o[k] : k === Symbol.toPrimitive ? () => '' : any(), set: (o, k, v) => { o[k] = v; return true; }, apply: () => any() });
    Object.keys(els).forEach(k => delete els[k]);
    const document = { querySelector: s => (els[s] ??= any()), querySelectorAll: () => [], addEventListener() {}, documentElement: any(), body: any() };
    const href = 'http://x.test/engine/v2/index.html?board=' + encodeURIComponent(board), location = new URL(href);
    const ctx = { document, location, URL, URLSearchParams, history: {}, console, setTimeout, clearTimeout, addEventListener() {}, matchMedia: () => any() }; ctx.window = ctx;
    try { vm.runInNewContext(src, ctx); } catch (e) { return '멈춤: ' + e.message; }
    return String(els['#board'].src);
  };
  for (const [what, v] of REFUSED) { const got = open(v); ok(got === 'http://x.test' + SAMPLE, `주소: ${what}는 열지 않고 본보기를 연다`, got); }
  for (const [what, v, to] of OPENED) { const got = open(v); ok(got.startsWith('http://x.test' + to), `주소: ${what}는 그대로 연다`, got); }
}

// ② 가져오기
const MARK = 'a"><u class="zz">', FRAMES = [{ id: MARK, title: '창', w: '900' + MARK }, ...[['o', 'objects'], ['d', 'datamap'], ['c', 'cards']].map(([id, layout]) => ({ id, layout, title: id, w: 1200 }))];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-safe-')), GOOD = /^[\p{Alphabetic}\p{N}_-]+$/u;
const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: w }); return w.BOARD; };
const xe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let made;
{
  const extra = { frames: FRAMES, cards: [{ id: MARK + '6', f: 'c', n: '카드', s: MARK, sl: '상태' }], usecases: [{ id: MARK + '2', f: MARK, t: '일', lanes: ['p', 'q'], steps: [['p', 'q', '부른다']] }], lanes: { p: ['사람', 'e2'], q: ['앱', 'e2'] },
    objectMap: { packages: [{ n: '묶음', ids: [MARK + '3'] }], objects: { [MARK + '3']: { name: '객체' } } }, dataMap: { stores: [{ id: 's', n: '곳', l: MARK }], data: [{ id: MARK + '4', n: '자료', st: 's', w: [[MARK + '3', '씀']] }] } };
  const prop = (r, v) => `<property propertyDefinitionRef="${r}"><value>${xe(JSON.stringify(v))}</value></property>`;
  const xml = path.join(tmp, 'a.xml'), out = path.join(tmp, 'board-data.js');
  fs.writeFileSync(xml, `<model><name>시험</name><properties>${prop('p1', extra)}</properties><elements>` +
    `<element identifier="id-가-나" xsi:type="Goal"><name>하나</name><properties><property propertyDefinitionRef="p3"><value>${xe(MARK)}</value></property>${prop('p2', { id: MARK })}</properties></element><element identifier="id-e2" xsi:type="Goal"><name>둘</name><properties><property propertyDefinitionRef="p3"><value>${xe(MARK)}</value></property></properties></element>` +
    `</elements><propertyDefinitions>${['extra', 'fields', 'frame'].map((k, i) => `<propertyDefinition identifier="p${i + 1}"><name>archi-board.${k}</name></propertyDefinition>`).join('')}</propertyDefinitions></model>`);
  execFileSync('node', [path.join(root, 'skills/archi-board/scripts/import-archimate.mjs'), xml, out], { stdio: 'pipe' });
  const B = made = load(out), O = B.objectMap;
  const ids = [B.elements[0].id, B.frames[0].id, B.usecases[0].id, Object.keys(O.objects)[0], B.dataMap.data[0].id];
  ok(ids.every(x => GOOD.test(x)), '가져오기: id에 글자 · 숫자 · 밑줄 · 줄표만 남는다', JSON.stringify(ids));
  ok(B.elements[0].id === '가-나', '가져오기: 한글과 줄표는 그대로다', B.elements[0].id);
  ok(B.elements[0].f === B.frames[0].id && O.packages[0].ids[0] === Object.keys(O.objects)[0] && B.dataMap.data[0].w[0][0] === Object.keys(O.objects)[0], '가져오기: 가리키는 곳도 같이 바뀐다');
}

// ③ 엔진의 거르기
const raw = { title: '시험', frames: FRAMES, cards: [{ id: MARK + '6', f: 'c', n: '카드', s: MARK, sl: '상태' }], elements: [[MARK, MARK + '1', 'goal', '이름 "그대로"'], { f: MARK, id: [MARK + '5'], t: 'goal', n: '둘' }], relations: [],
  lanes: { p: ['사람', MARK + '1'], q: ['앱', MARK + '1'] }, usecases: [{ id: MARK + '2', f: MARK, t: '일', lanes: ['p', 'q'], steps: [['p', 'q', '부른다']] }],
  objectMap: { packages: [{ n: '묶음', ids: [MARK + '3'] }], objects: { [MARK + '3']: { name: '객체' } } }, dataMap: { stores: [{ id: 's', n: '곳', l: MARK }], data: [{ id: MARK + '4', n: '자료', st: 's', w: [[MARK + '3', '씀']] }] } };
{
  const m = read('engine/v1/board.js').match(/\n\(B => \{[\s\S]*?\n\}\)\(window\.BOARD\);/), clean = B => { if (m) vm.runInNewContext(m[0], { window: { BOARD: B } }); return B; };
  ok(m, '엔진: 그리기 전에 id를 거르는 자리가 있다');
  const B = clean(structuredClone(raw)), id = B.elements[0][1];
  ok(!/[<>"'&`]/.test([B.frames[0].id, id, B.elements[1].id, B.usecases[0].id, Object.keys(B.objectMap.objects)[0], B.dataMap.data[0].id].join('')), '엔진: id에 틀을 깨는 글자가 없다');
  ok(B.elements[0][0] === B.frames[0].id && B.lanes.p[1] === id && B.elements[0][3] === '이름 "그대로"', '엔진: 가리키는 곳은 같이 바뀌고 이름 글은 그대로다');
  for (const d of ['docs/board', 'examples/memo', 'examples/blocks']) {
    const w = {}; for (const f of ['board-data.js', 'diagrams.js']) if (fs.existsSync(path.join(root, d, f))) vm.runInNewContext(read(`${d}/${f}`), { window: w });
    const was = JSON.stringify(w.BOARD); ok(JSON.stringify(clean(w.BOARD)) === was, `엔진: ${d}는 한 글자도 바뀌지 않는다`);
  }
}

// ④ 브라우저
let seen = '', pw = null;
if (!process.argv.includes('--no-browser')) try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8' }).trim()))('playwright'); } catch (e) { pw = null; }
if (!pw) seen = ' (브라우저 갈래는 건너뜀 — playwright-cli가 없거나 --no-browser)';
else {
  const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  const serve = (q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); };
  const up = () => new Promise(done => { const s = http.createServer(serve); s.listen(0, '127.0.0.1', () => done(s)); });
  const here = await up(), other = await up(), at = s => `127.0.0.1:${s.address().port}`, base = `http://${at(here)}/`;
  const b = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
  try {
    const page = async () => { const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.route(u => !u.href.startsWith(base) && !u.href.startsWith(`http://${at(other)}/`), r => r.abort()); return p; };
    const far = `${at(other)}/docs/board/index.html`;
    await Promise.all([['javascript:', 'javascript:void(parent.ran=1)'], ['data:', 'data:text/html,x'], ['다른 사이트', 'http://' + far], ['//다른 사이트', '//' + far], ['역슬래시', '\\\\' + far.replace(/\//g, '\\')], ['상대 주소', '../../examples/memo/index.html?lang=en', '/examples/memo/index.html?lang=en']].map(async ([what, v, to]) => {
      const p = await page(); await p.goto(base + 'engine/v2/index.html?board=' + encodeURIComponent(v));
      const told = to ? '' : await p.waitForFunction(() => document.getElementById('say').textContent, null, { timeout: 15000 }).then(h => h.jsonValue(), () => '');
      await p.waitForFunction(() => document.querySelectorAll('.st').length > 0, null, { timeout: 5000 }).catch(() => {});
      const got = await p.evaluate(() => ({ ran: !!window.ran, src: document.getElementById('board').src, steps: document.querySelectorAll('.st').length }));
      ok(!got.ran && got.src.startsWith(base + (to || SAMPLE).slice(1)) && got.steps > 0 && (to || told), `연 화면: ${what} — ${to ? '그대로 열린다' : '본보기가 열리고 안내가 나온다'}`, JSON.stringify({ ...got, told }));
    }));
    for (const [what, B] of [['손으로 쓴 보드', raw], ['가져온 보드', made]]) {
      const p = await page(); let err = ''; p.on('pageerror', e => { err = err || e.stack.split('\n').slice(0, 3).join(' '); }); await p.goto(base + 'engine/v2/index.html'); await p.setContent('<!doctype html><body></body>');
      await p.evaluate(x => { window.BOARD = x; }, B); await p.addScriptTag({ content: read('engine/v1/board.js') }).catch(() => {});
      const got = await p.evaluate(async () => { const A = window.ArchiBoard, B = window.BOARD; if (!A) return { drawn: false, marks: document.querySelectorAll('u.zz').length };
        for (const id of Object.keys(B.objectMap.objects)) A.openObj(id); A.openData(B.dataMap.data[0].id); A.openStory(B.usecases[0].id, 0); for (const e of B.elements) A.impact(Array.isArray(e) ? e[1] : e.id);
        await new Promise(r => setTimeout(r, 100)); return { drawn: true, marks: document.querySelectorAll('u.zz').length }; });
      ok(got.drawn && got.marks === 0, `연 화면: ${what}의 id가 화면 틀을 깨지 못한다`, JSON.stringify(got) + err);
    }
    seen = ' (브라우저 갈래 포함)';
  } catch (e) { ok(false, '브라우저 갈래가 돌았다', e.message.split('\n')[0]); }
  finally { await b.close(); here.close(); other.close(); }
}
fs.rmSync(tmp, { recursive: true, force: true });
if (bad) { console.error(`${n}개 가운데 ${bad}개가 다르다`); process.exit(1); }
console.log(`바깥에서 온 주소와 이름표 ${n}개 모두 맞다${seen}`);
