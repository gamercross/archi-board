#!/usr/bin/env node
// 바깥에서 온 주소와 이름표(id)가 이 사이트의 화면에서 코드가 되지 못하는지 본다.
//   ① 단계 보기(engine/v2/shell.js)의 ?board= 는 이 사이트의 http(s) 주소만 연다. 아니면 본보기 보드를 연다
//   ② 가져오기가 id에 글자 · 숫자 · 밑줄 · 줄표만 남기고, 가리키는 곳도 같이 바꾼다
//   ③ 엔진이 그리기 전에 id를 거르고, 본보기 보드에서는 아무것도 바꾸지 않는다
//   ④ 보드가 부르는 옆 파일(글 표 · 덩어리)은 같은 사이트 것만, 카드의 링크는 웹 주소 · 메일 · 상대 주소만
//   ⑤ 첫 쪽의 편집 칸은 붙여 넣은 글을 실행하지 않고 읽는다
//   ⑥ 보드의 값은 어느 칸에 어떤 꼴로 와도(목록 · 객체) 화면의 틀이 되지 않는다
//   ⑦ 브라우저로 실제로 열어 본다(playwright-cli가 있을 때만)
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
const MARK = 'a"><u class="zz">', FRAMES = [{ id: MARK, title: '창', w: '900' + MARK }, ...[['o', 'objects'], ['d', 'datamap'], ['c', 'cards']].map(([id, layout]) => ({ id, layout, title: id, w: 1200 })), { id: 'R&D', title: 'R&D', w: 900 }];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-safe-')), GOOD = /^[\p{Alphabetic}\p{N}_-]+$/u;
const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: w }); return w.BOARD; };
const xe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let made;
{
  const extra = { texts: { en: 'x.js' }, chunks: { v: 1, dir: 'x', of: {} }, frames: FRAMES, cards: [{ id: MARK + '6', f: 'c', n: '카드', s: MARK, sl: '상태' }], usecases: [{ id: MARK + '2', f: MARK, t: '일', lanes: ['p', 'q'], steps: [['p', 'q', '부른다']] }], lanes: { p: ['사람', 'e2'], q: ['앱', 'e2'] },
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

{
  const B = made; ok(B.texts === undefined && B.chunks && B.chunks.dir === undefined, '가져오기: 옆 파일을 부르는 칸(texts · chunks.dir)을 받지 않는다', JSON.stringify([B.texts, B.chunks]));
  ok(B.frames.at(-1).title === 'R&D' && !B.frames.at(-1).id.includes('&'), '가져오기: id와 글자가 같은 이름은 그대로다', JSON.stringify(B.frames.at(-1)));
}

// ③ 엔진의 거르기
const raw = { title: '시험', frames: FRAMES, cards: [{ id: MARK + '6', f: 'c', n: '카드', s: MARK, sl: '상태' }], elements: [[MARK, MARK + '1', 'goal', '이름 "그대로"'], { f: MARK, id: [MARK + '5'], t: 'goal', n: '둘' }], relations: [],
  lanes: { p: ['사람', MARK + '1'], q: ['앱', MARK + '1'] }, usecases: [{ id: MARK + '2', f: MARK, t: '일', lanes: ['p', 'q'], steps: [['p', 'q', '부른다']] }],
  objectMap: { packages: [{ n: '묶음', ids: [MARK + '3'] }], objects: { [MARK + '3']: { name: '객체' } } }, dataMap: { stores: [{ id: 's', n: '곳', l: MARK }], data: [{ id: MARK + '4', n: '자료', st: 's', w: [[MARK + '3', '씀']] }] } };
// 보드가 뜨는 값으로 — 창 · 종류 칸을 배열로 적은 상자와 순서, 거쳐 가는 곳(v)
const four = structuredClone(raw);
four.elements.push({ f: [MARK], id: 'e8', t: ['goal'], n: '배열로 적은 칸' }); four.usecases[0].f = [MARK]; four.dataMap.data[0].v = [[MARK + '3', MARK], [MARK + '9', MARK], [[MARK + '3'], MARK]];
{
  const m = read('engine/v1/board.js').match(/\n\(B => \{[\s\S]*?\n\}\)\(window\.BOARD\);/), clean = B => { if (m) vm.runInNewContext(m[0], { window: { BOARD: B } }); return B; };
  ok(m, '엔진: 그리기 전에 id를 거르는 자리가 있다');
  const B = clean(structuredClone(raw)), id = B.elements[0][1];
  ok(!/[<>"'&`]/.test([B.frames[0].id, id, B.elements[1].id, B.usecases[0].id, Object.keys(B.objectMap.objects)[0], B.dataMap.data[0].id].join('')), '엔진: id에 틀을 깨는 글자가 없다');
  ok(B.elements[0][0] === B.frames[0].id && B.lanes.p[1] === id && B.elements[0][3] === '이름 "그대로"', '엔진: 가리키는 곳은 같이 바뀌고 이름 글은 그대로다');
  const N = clean({ frames: [{ id: 'R&D', title: 'R&D' }, { id: 'A&B' }], elements: [['R&D', 'Q&A', 'goal', 'Q&A', 'Q&A'], { f: 'R&D', id: 'P&L', t: 'goal', n: 'P&L', see: 'Q&A' }], relations: [['Q&A', 'P&L', 'flow', { say: 'Q&A' }]], arrange: [[['a', 'b', 'R&D']]],
    lanes: { p: ['Q&A', 'Q&A'] }, usecases: [{ id: 'U&I', t: 'U&I', lanes: ['p'], steps: [['p', 'p', 'Q&A']] }], objectMap: { objects: { 'O&M': {} }, laneMap: { p: 'O&M' } }, dataMap: { data: [{ id: 'D&D', n: 'D&D', w: [['O&M', 'O&M']] }] } }), x = N.elements;
  const names = [N.frames[0].title, N.frames[1].title, x[0][3], x[0][4], x[1].n, N.lanes.p[0], N.usecases[0].t, N.usecases[0].steps[0][2], Object.values(N.objectMap.objects)[0].name, N.dataMap.data[0].n, N.dataMap.data[0].w[0][1], N.relations[0][3].say].join(' ');
  ok(names === 'R&D A&B Q&A Q&A P&L Q&A U&I Q&A O&M D&D O&M Q&A', '엔진: id와 글자가 같은 이름은 그대로 보인다', names);
  ok([x[0][0], x[1].f, N.arrange[0][0][2]].every(v => v === N.frames[0].id) && [x[1].see, N.relations[0][0], N.lanes.p[1]].every(v => v === x[0][1]) && N.objectMap.laneMap.p === Object.keys(N.objectMap.objects)[0] && N.dataMap.data[0].w[0][0] === N.objectMap.laneMap.p && !/&/.test(N.frames[0].id + x[0][1] + N.objectMap.laneMap.p), '엔진: 이름을 그대로 두어도 가리키는 곳은 맞다');
  for (const d of ['docs/board', 'examples/memo', 'examples/blocks']) {
    const w = {}; for (const f of ['board-data.js', 'diagrams.js']) if (fs.existsSync(path.join(root, d, f))) vm.runInNewContext(read(`${d}/${f}`), { window: w });
    const was = JSON.stringify(w.BOARD); ok(JSON.stringify(clean(w.BOARD)) === was, `엔진: ${d}는 한 글자도 바뀌지 않는다`);
  }
}

{ // 한 장 그림이 셈하는 칸(td · vno · vup · vrw)도 보드에서 읽지 않고, 재려고 글로 짜는 상자의 class도 거른다
  const v1 = read('engine/v1/board.js'), drop = l => (v1.match(new RegExp(`\\nunset\\(${l}, \\[([^\\]]*)\\]`)) || ['', ''])[1];
  ok(drop('FRAMES').includes("'td'") && ['vin', 'vbox', 'vno', 'vup', 'vrw'].every(k => drop('E').includes(`'${k}'`)), '엔진: 한 장 그림이 셈하는 칸을 보드에서 읽지 않는다', drop('FRAMES') + ' / ' + drop('E'));
  ok(/\nconst objBtn = id => `<button [^>]*data-obj="\$\{esc\(id\)\}">/.test(v1), '엔진: 객체 단추의 이름을 거른다');
  ok(!/class="\$\{tdClass\(/.test(v1), '엔진: 재려고 글로 짜는 상자의 class를 거른다');
}

// ④ 옆 파일과 링크 — 쪽 없이
const LINKS = [['https://x.test/a', 1], ['http://x.test/a', 1], ['mailto:a@x.test', 1], ['demo.html#s1', 1], ['../a.html', 1], ['/a', 1], ['#a', 1], ['javascript:void(0)', 0], [' JavaScript:void(0)', 0], ['java\nscript:void(0)', 0], ['data:text/plain,x', 0], ['ftp://x.test/a', 0]];
{
  const take = (f, re) => { const m = read(f).match(re); return m && m[0]; };
  const NEAR = [['http://x.test/b/index.html', [['en.js', 1], ['../en.js', 1], ['http://x.test/en.js?v=1', 1], ['http://other.test/en.js', 0], ['//other.test/en.js', 0], ['\\\\other.test\\en.js', 0], ['https://x.test/en.js', 0], ['data:text/javascript,1', 0], ['file:///b/en.js', 0], ['http://', 0]]],
    ['file:///b/%EA%B0%80/index.html', [['en.js', 1], ['chunk/en.js', 1], ['./en.js?v=1', 1], ['../en.js', 0], ['chunk/../../en.js', 0], ['/en.js', 0], ['..%2Fen.js', 0], ['http://other.test/en.js', 0], ['//other.test/b/%EA%B0%80/en.js', 0]]]];
  for (const [f, re] of [['engine/v1/board.js', /\nconst near = f => \{[\s\S]*?\n\};/], ['engine/v2/chunks.js', /\nfunction near\(u\) \{[\s\S]*?\n\}/], ['engine/v2/glance.js', /\nfunction near\(u\) \{[\s\S]*?\n\}/]]) {
    const src = take(f, re); ok(src, `옆 파일: ${f}에 같은 사이트만 받는 자리가 있다`); if (!src) continue;
    for (const [page, list] of NEAR) { const document = { baseURI: page }, location = new URL(page), near = vm.runInNewContext(`(() => {${src}\nreturn near; })()`, { URL, document, doc: document, location, root: { location } });
      const off = list.filter(([u, yes]) => yes ? near(u) !== new URL(u, page).href : near(u)).map(([u]) => u); ok(!off.length, `옆 파일: ${f} — ${new URL(page).protocol} 쪽에서 받을 것만 받는다`, off.join(' · ')); }
  }
  const src = take('engine/v1/board.js', /\nconst linkTo = .*/); ok(src, '링크: 거르는 자리가 있다');
  if (src) { const linkTo = vm.runInNewContext(`(() => {${src}\nreturn linkTo; })()`, { esc: xe }), off = LINKS.filter(([href, yes]) => /^<a /.test(linkTo({ t: '글', href }, 'btn')) !== !!yes); ok(!off.length, '링크: 웹 주소 · 메일 · 상대 주소만 누를 수 있다', JSON.stringify(off)); }
}

// 상태 이름 — 가져오기는 다섯 칸의 글만 받고, 점검은 다른 꼴을 잘못으로 센다
{
  const xml = path.join(tmp, 's.xml'), out = path.join(tmp, 's.js'), names = {done: '<u class="zz">있음</u>', part: ['일부'], todo: 'R&D', other: '글'};
  fs.writeFileSync(xml, `<model><name>시험</name><properties><property propertyDefinitionRef="p1"><value>${xe(JSON.stringify({ states: names }))}</value></property></properties><elements></elements><propertyDefinitions><propertyDefinition identifier="p1"><name>archi-board.extra</name></propertyDefinition></propertyDefinitions></model>`);
  execFileSync('node', [path.join(root, 'skills/archi-board/scripts/import-archimate.mjs'), xml, out], { stdio: 'pipe' });
  ok(JSON.stringify(load(out).states) === '{"todo":"R&D"}', '가져오기: 상태 이름은 다섯 칸의 글만 받는다', JSON.stringify(load(out).states));
  const says = states => { fs.writeFileSync(out, 'window.BOARD = ' + JSON.stringify({ states }) + ';'); try { return execFileSync('node', [path.join(root, 'skills/archi-board/scripts/check.mjs'), out], { encoding: 'utf8', stdio: 'pipe' }); } catch (e) { return e.stdout + e.stderr; } };
  const got = says(names); ok(['states.done', 'states.part', '모르는 상태 other'].every(t => got.includes(t)) && !got.includes('states.todo'), '점검: 꼴이 다른 상태 이름을 잘못으로 센다', got.slice(0, 200));
  ok(says(['글']).includes('states: ') && !says({ done: '있음' }).includes('states'), '점검: 상태 이름 칸은 이름표가 붙은 꼴이어야 한다');
}

// ⑤ 편집 칸
{
  const m = read('showcase/index.src.html').match(/\n  function readBoard\(src\) \{[\s\S]*?\n  \}\n/); ok(m, '편집 칸: 글을 실행하지 않고 읽는 자리가 있다');
  if (m) {
    const get = vm.runInNewContext(`(S => {${m[0]}\nreturn readBoard; })`)((a, ...v) => a.reduce((x, y, i) => x + v[i - 1] + y)), J = v => JSON.stringify(v);
    const run = src => { const w = {}; vm.runInNewContext(src, { window: w }); return w.BOARD; };
    const forms = String.raw`// 머리 글
window.BOARD = {format: 1, 'a b': "겹 \"따옴표\" \n", 한글: 'A\x41\u{1F600}\
이음', n: [-1, +2, .5, 1e3, 0x1F, 5., true, false, null, undefined, ], 0.5: \`여러
줄\`, /* 사이 글 */ o: {},};
window.BOARD_FIT = {a: [1]};
window.BOARD.diagrams = {d: {t: '그림'}}`.replace(/\\`/g, '`');
    for (const [what, src] of [['여러 꼴', forms], ...['docs/board', 'examples/memo', 'examples/blocks'].map(d => [d, ['board-data.js', 'diagrams.js'].filter(f => fs.existsSync(path.join(root, d, f))).map(f => read(`${d}/${f}`)).join('\n')])]) { let got; try { got = J(get(src)); } catch (e) { got = e.message; } ok(got === J(run(src)), `편집 칸: ${what} — 실행한 것과 같은 값으로 읽는다`, got.slice(0, 160)); }
    const off = ['window.BOARD = {a: f()}', 'window.BOARD = {a: 1 + 1}', 'window.BOARD = {a: `${1}`}', 'window.BOARD = {a() {}}', 'window.BOARD = {get a() { return 1; }}', 'window.BOARD = {[1]: 1}', 'window.BOARD = {...{}}', 'window.BOARD = {}; f()', 'f(); window.BOARD = {}', 'window.BOARD = {}, f()', 'window.BOARD = {a: b}', '// 글\u2028f()\nwindow.BOARD = {}', "window.BOARD = {a: '글\n'}", 'window.BOARD = {', 'window.BOARD = {__proto__: {}}', '(function (B) { f(); })(window.BOARD = window.BOARD || {});']
      .filter(src => { try { get(src); return true; } catch (e) { return !/^줄 \d+:/.test(e.message); } });
    ok(!off.length, '편집 칸: 값이 아닌 글은 받지 않고 몇째 줄인지 알린다', J(off));
  }
}

// ⑦ 브라우저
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
    for (const [what, B] of [['손으로 쓴 보드', raw], ['가져온 보드', made], ['창 · 종류를 배열로 적고 거쳐 가는 곳이 있는 보드', four]]) {
      const p = await page(); let err = ''; p.on('pageerror', e => { err = err || e.stack.split('\n').slice(0, 3).join(' '); }); await p.goto(base + 'engine/v2/index.html'); await p.setContent('<!doctype html><body></body>');
      await p.evaluate(x => { window.BOARD = x; }, B); await p.addScriptTag({ content: read('engine/v1/board.js') }).catch(() => {});
      const got = await p.evaluate(async () => { const A = window.ArchiBoard, B = window.BOARD; if (!A) return { drawn: false, marks: document.querySelectorAll('u.zz').length };
        for (const id of Object.keys(B.objectMap.objects)) A.openObj(id); A.openData(B.dataMap.data[0].id); A.openStory(B.usecases[0].id, 0); for (const e of B.elements) A.impact(Array.isArray(e) ? e[1] : e.id);
        await new Promise(r => setTimeout(r, 100)); return { drawn: true, marks: document.querySelectorAll('u.zz').length }; });
      ok(got.drawn && got.marks === 0, `연 화면: ${what}의 id가 화면 틀을 깨지 못한다`, JSON.stringify(got) + err);
    }
    // 보드가 부르는 옆 파일 — 부른 파일이 돌면 ran이 선다
    const side = `http://${at(other)}/side/`, FILE = 'window.ran = 1; (window.BOARD_TEXT = window.BOARD_TEXT || {}).en = {}; (window.BOARD_CHUNK = window.BOARD_CHUNK || {}).f = { frame: {}, elements: [], links: [] };';
    const plain = more => 'window.BOARD = ' + JSON.stringify({ title: '시험', frames: [{ id: 'f', title: '창', w: 900 }], elements: [{ f: 'f', id: 'e', t: 'goal', n: '하나' }], relations: [], ...more }) + ';';
    const html = (data, src) => `<!doctype html><meta charset="utf-8"><body><script>${data}</script>${src.map(x => `<script src="${x}"></script>`).join('')}</body>`;
    const chunks = dir => ({ chunks: { v: 1, dir, of: { f: 'f.js' }, cards: { f: { n: [1, 0, 0], peek: [] } }, lines: [] } }), E1 = '/engine/v1/board.js', E2 = '/engine/v2/';
    const visit = async (p, data, src, q, act) => { await p.route(u => u.pathname.startsWith('/side/'), r => new URL(r.request().url()).pathname === '/side/index.html' ? r.fulfill({ contentType: 'text/html', body: html(data, src) }) : r.fulfill({ contentType: 'text/javascript', body: FILE })); await p.goto(base + 'side/index.html' + q); if (act) await act(p); await p.waitForTimeout(400); return p.evaluate(() => !!window.ran); };
    await Promise.all([['같은 폴더', '', true], ['다른 사이트', side, false], ['//다른 사이트', side.slice(5), false]].flatMap(([where, dir, yes]) => [
      ['글 표', plain({ texts: { en: dir + 'en.js' } }), [E1], '?lang=en'], ['덩어리(판)', plain(chunks(dir)), [E2 + 'chunks.js', E1], '?c=all'], ['덩어리(한눈에)', plain(chunks(dir)), [E2 + 'glance.js'], '', p => p.click('.card')]
    ].map(async ([what, data, src, q, act]) => { const ran = await visit(await page(), data, src, q, act); ok(ran === yes, `연 화면: ${what} — ${where}의 파일은 ${yes ? '받는다' : '부르지 않는다'}`, String(ran)); })));
    { // 검사한 주소와 부르는 주소가 늘 같다
      const dir = side.replace(':', '&#58;');
      for (const [what, data, src, q] of [['글 표', plain({ texts: { en: dir + 'en.js' } }), [E1], '?lang=en'], ['덩어리(판)', plain(chunks(dir)), [E2 + 'chunks.js', E1], '?c=all']]) {
        const p = await page(), asked = []; p.on('request', r => { asked.push(r.url()); }); await visit(p, data, src, q);
        ok(!asked.some(u => u.startsWith(`http://${at(other)}/`)), `연 화면: ${what} — 꼴이 다른 주소로도 다른 사이트를 부르지 않는다`, asked.filter(u => !u.startsWith(base)).join());
      }
    }
    { // 파일로 바로 연 보드 — 그 폴더 아래만
      const dir = path.join(tmp, '보드'); fs.mkdirSync(path.join(dir, 'sub'), { recursive: true }); fs.writeFileSync(path.join(dir, 'sub/en.js'), FILE); fs.writeFileSync(path.join(tmp, 'en.js'), FILE);
      for (const [where, f, yes] of [['폴더 아래', 'sub/en.js', true], ['폴더 밖', '../en.js', false]]) { fs.writeFileSync(path.join(dir, 'index.html'), html(plain({ texts: { en: f } }), ['file://' + path.join(root, E1)]));
        const p = await page(); await p.unrouteAll(); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(dir, 'index.html') + '?lang=en'); await p.waitForTimeout(300); const got = await p.evaluate(() => [!!window.ArchiBoard, !!window.ran]); ok(got[0] && got[1] === yes, `연 화면: 파일로 연 보드 — ${where}의 글 표는 ${yes ? '받는다' : '부르지 않는다'}`, got.join()); }
    }
    { // 보드의 값이 닿는 자리 — 글 · 목록 · 객체로 넣어 본다. 표식이 요소가 되면 안 된다
      const Z = '"><u class="zz">표식</u>', FORMS = [['글', Z], ['목록', [Z]], ['목록 속 목록', [[Z]]], ['객체', { a: Z, length: 1, 0: Z }]];
      const all = v => Object.fromEntries(['done', 'part', 'todo', 'cand', 'gone'].map(k => [k, v]));
      const zz = p => p.evaluate(() => document.querySelectorAll('u.zz').length);
      const big = v => ({ states: all(v), frames: [{ id: 'f', title: '창', w: 900, layout: 'view' }, { id: 'g', title: '줄', w: 900 }, { id: 't', title: '때', w: 900, layout: 'time' }, { id: 'm', title: '판단', w: 900, layout: 'insight' }, { id: 'ob', title: '객체', w: 900, layout: 'objects' }],
        elements: [...['done', 'part', 'todo', 'cand', 'gone'].flatMap((x, i) => ['f', 'g'].map(f => ({ f, id: f + i, t: 'goal', n: '하나', s: x }))), { f: 't', id: 'p', t: 'plateau', n: '때', s: 'part' }, { f: 't', id: 'q', t: 'goal', n: '자리 없는 상자', s: 'todo', h: v, w: v, lx: v, ly: v }],
        relations: [['f0', 'q', 'flow'], ['q', 'g1', 'serving']], insights: [{ id: 'i', type: 'bar', t: '막대', items: [['done', 1], ['todo', v]] }], lanes: { a: ['사람', 'f0'], b: ['앱', 'g0'] },
        usecases: [{ id: 'u', f: 'g', t: '일', lanes: ['a', 'b'], steps: [['a', 'b', '부른다'], ['b', 'a', '답한다']], story: { scenes: [{ steps: [0, 1], title: '장면' }], branches: [{ at: v, when: '언제', then: '그때' }] } }],
        objectMap: { packages: [{ n: '묶음', ids: ['o'] }], objects: { o: { name: '객체', s: 'done' } } } });
      // 엔진이 셈해 채우는 칸 · 흐름 줄의 묶음 · 화면 그림의 주소 · 카드 상태 — 보드가 미리 적어 와도 그대로 나오지 않는다
      const own = v => { const d = big('이름'), box = [{ x: v, y: v, w: v, h: v, lk: v, label: v, ids: [] }];
        d.frames = [...d.frames, { id: 's', title: '화면', w: 900, layout: 'screens' }, { id: 'c', title: '카드', w: 900, layout: 'cards' }].map(f => ({ ...f, tcols: box, vrows: box, bands: box, insHTML: v, ix: box[0], ringG: box[0], mx: box[0], tbot: v }));
        d.screens = [{ t: '화면', img: v, uc: 'u', k: 0, els: ['g0'] }, { t: '둘', img: 'pic', uc: 'u', k: 1, els: ['g1'] }]; d.images = { pic: v }; d.cards = [{ id: 'k', f: 'c', n: '카드', s: v, img: v }, { id: 'l', f: 'c', n: '둘', s: 'part', sl: v }];
        d.objectMap.laneMap = { a: v, b: v }; d.usecases[0]._st = { who: null, goal: null, why: '', want: '', summary: '', branches: [{ at: v, when: '언제', then: '그때', end: '' }], scenes: [{ steps: [0, 1], title: '장면', sees: '', basis: [] }] };
        return d; };
      for (const [form, v, board, what] of FORMS.flatMap(([f, v]) => [[f, v, big, '상태 이름 · 갈래 번호 · 자리 칸'], [f, v, own, '엔진이 셈하는 칸 · 줄의 묶음 · 그림 주소 · 카드 상태']])) {
        const p = await page(); await visit(p, plain(board(v)), [E1], '');
        const got = await p.evaluate(async () => { const A = window.ArchiBoard, B = window.BOARD; if (!A) return { drawn: false }; let n = 0; const look = () => { n = Math.max(n, document.querySelectorAll('u.zz').length); }; look();
          for (const f of B.frames) { A.openFrame(f.id); look(); } for (const e of B.elements) { A.path(null).open('#go=' + e.id); look(); A.impact(e.id); look(); }
          A.openObj('o'); look(); A.openInsight('i'); look(); for (const k of [0, 1, 2]) { A.openStory('u', k); look(); } return { drawn: true, n }; });
        ok(got.drawn && got.n === 0, `연 화면: 판 — ${what}에 ${form}이 와도 틀을 깨지 못한다`, JSON.stringify(got));
      }
      const tall = v => ({ frames: [{ id: 'f', title: '창', w: 900, layout: 'view', td: { u: v, M: { nf: v }, bgs: {}, foot: v, K: {}, es: [] } }, { id: 'o', title: '예전', w: 900, layout: 'view', topdown: false, td: { u: v, M: { nf: v }, bgs: {} } }, { id: 'm', title: '지도', w: 900, layout: 'view', map: true, td: { u: v, M: { nf: v }, bgs: {} } }],
        elements: ['f', 'o', 'm'].flatMap(f => [{ f, id: f + 'a', t: 'goal', n: '하나', s: v, row: 0 }, { f, id: f + 'b', t: 'acomp', n: '둘', row: 1, kids: [f + 'c', f + 'd'], chain: false }, { f, id: f + 'c', t: 'aservice', n: '셋' }, { f, id: f + 'd', t: 'aservice', n: '넷' }]).map(e => ({ ...e, vno: v, vup: v, vrw: v, vin: v, vbox: v })),
        relations: ['f', 'o', 'm'].map(f => [f + 'a', f + 'b', 'serving', { say: v, trunk: true }]),
        diagrams: { t: { type: 'timing', t: v, note: v, lanes: [{ id: 'a', n: v, l: v }, { id: v, n: '둘' }], events: [[v, 'a', v, { press: true }], ['1초', 'a', '답한다', { press: v }]] } } });
      for (const [form, v] of FORMS) for (const [width, height] of [[1440, 900], [390, 844]]) {
        const p = await page(); await p.setViewportSize({ width, height }); await visit(p, plain(tall(v)), ['/engine/v1/diagram.js', E1], '');
        const got = await p.evaluate(async () => { const A = window.ArchiBoard, B = window.BOARD; if (!A) return { drawn: false }; let n = 0; const look = () => { n = Math.max(n, document.querySelectorAll('u.zz').length); }; look();
          for (const f of B.frames) { A.openFrame(f.id); look(); } for (const e of B.elements) { A.path(null).open('#go=' + e.id); look(); A.impact(e.id); look(); }
          const d = document.body.appendChild(document.createElement('div')); for (const o of [{}, { big: true }, { theme: 'dark', bg: false }]) { const g = window.ArchiDiagram.svg(B.diagrams.t, { ...o, board: B }); d.innerHTML = typeof g === 'string' ? g : g.svg; look(); } return { drawn: true, n, timing: !!d.querySelector('svg') }; });
        ok(got.drawn && got.n === 0 && got.timing, `연 화면: 한 장 그림의 새 칸 · 타이밍 그림 — ${width}에서 ${form}이 와도 틀을 깨지 못한다`, JSON.stringify(got));
      }
      const card = v => ({ states: all(v), chunks: { v: 1, date: v, of: { f: 'f.js' }, cards: { f: { n: [v, 1, 1], peek: [[v, v], ['todo', v]] } }, lines: [['f', 'f', v]] } });
      const inside = v => `window.BOARD_CHUNK = ${JSON.stringify({ f: { frame: {}, elements: [{ f: 'f', id: 'e', t: 'goal', n: v, sub: v, s: v, rep: { rows: [[v, v], ['채울 것', v], ['자리', v]], later: [v, v] } }, { f: 'f', id: 'e2', t: 'goal', n: '둘', s: 'todo' }], links: [['e', 'e2', '', v]] } })};`;
      for (const [form, v] of FORMS) {
        const p = await page(); await visit(p, plain(card(v)) + inside(v), [E2 + 'glance.js'], '');
        let n = await zz(p); const cards = await p.locator('.card').count(); await p.click('.card'); await p.waitForSelector('#panel [data-b]', { timeout: 5000 }).catch(() => {}); n += await zz(p);
        await p.evaluate(() => { const b = document.querySelector('#panel [data-b]'); if (b) b.click(); }); await p.waitForTimeout(150); n += await zz(p);
        ok(cards === 1 && n === 0, `연 화면: 한눈에 — 카드 · 옆 칸의 값에 ${form}이 와도 틀을 깨지 못한다`, `카드 ${cards} · 표식 ${n}`);
      }
    }
    for (const [form, v] of [['글', '"><u class="zz">표식</u>'], ['목록', ['"><u class="zz">표식</u>']]]) { // 순서의 설명을 열면 나오는 객체 단추 — 줄의 묶음(laneMap)이 없는 객체를 가리켜도 이름은 글로만 나온다
      const p = await page(); await visit(p, plain({ frames: [{ id: 'f', title: '창', w: 900 }, { id: 'om', title: '객체', w: 900, layout: 'objects' }], lanes: { a: ['사람', 'e'], b: ['앱', 'e'] }, usecases: [{ id: 'u', f: 'f', t: '일', lanes: ['a', 'b'], steps: [['a', 'b', '부른다'], ['b', 'a', '답한다']] }], objectMap: { packages: [{ n: '묶음', ids: ['o'] }], objects: { o: { name: '객체' } }, laneMap: { a: v, b: 'o' } } }), [E1], '');
      const got = await p.evaluate(async () => { if (!window.ArchiBoard) return { drawn: false }; ArchiBoard.path(null).open('#ucx=u'); await new Promise(r => setTimeout(r, 60)); return { drawn: true, buttons: document.querySelectorAll('#pB button.go[data-obj]').length, marks: document.querySelectorAll('u.zz').length }; });
      ok(got.drawn && got.buttons >= 2 && got.marks === 0, `연 화면: 순서 설명의 객체 단추 — 이름에 ${form}이 와도 글로만 나온다`, JSON.stringify(got));
    }
    { // 단계 보기의 순서 목록 — 칸 수 자리에는 센 수만 나온다
      const p = await page(), data = plain({ lanes: { a: ['사람', 'e'] }, usecases: [{ id: 'u', f: 'f', t: '일', lanes: ['a'], steps: { length: '<u class="zz">표식</u>' } }, { id: 'w', f: 'f', t: '둘', lanes: ['a'], steps: [['a', 'a', '한다']] }] });
      await p.route(u => u.pathname === '/side/index.html', r => r.fulfill({ contentType: 'text/html', body: html(data, [E1]) })); await p.goto(base + 'engine/v2/index.html?board=/side/index.html'); await p.waitForSelector('.st', { timeout: 15000 }).catch(() => {});
      const got = await p.evaluate(async () => { for (let i = 0; i < document.querySelectorAll('.st').length && !document.querySelector('[data-uc]'); i++) { document.querySelectorAll('.st')[i].click(); const n = document.querySelectorAll('#side [data-m]').length; for (let k = 0; k < n && !document.querySelector('[data-uc]'); k++) { const m = document.querySelectorAll('#side [data-m]')[k]; if (m) m.click(); await new Promise(r => setTimeout(r, 30)); } } return { rows: [...document.querySelectorAll('[data-uc] .cnt')].map(x => x.textContent).join(), marks: document.querySelectorAll('u.zz').length }; });
      ok(got.rows === '0,1' && got.marks === 0, '연 화면: 단계 보기 — 순서의 칸 수 자리에 센 수만 나온다', JSON.stringify(got));
    }
    { // 카드 · 창의 링크
      const links = LINKS.map(([href], i) => ({ t: '링크' + i, href })), p = await page(); await visit(p, plain({ frames: [{ id: 'f', title: '창', w: 900 }, { id: 'c', layout: 'cards', title: '카드', w: 1200, links }], cards: [{ id: 'k', f: 'c', n: '카드', links }] }), [E1], '');
      const got = await p.evaluate(() => { ArchiBoard.openFrame('c'); const of = q => [...document.querySelectorAll(q)].filter(x => /^링크/.test(x.textContent)); return ['.sacts', '#pB'].map(q => ({ a: of(q + ' a').map(x => +x.textContent.slice(2)).join(), all: of(q + ' a, ' + q + ' span').length, rel: of(q + ' a').every(x => x.target !== '_blank' || x.rel === 'noopener noreferrer') })); });
      const want = LINKS.flatMap(([, yes], i) => yes ? [i] : []).join(); ok(got.every(g => g.a === want && g.all === LINKS.length && g.rel), '연 화면: 카드와 창의 링크는 거른 것만 눌리고 나머지는 글자로 남는다', JSON.stringify(got));
    }
    { // 첫 쪽의 편집 칸 — 붙여 넣기 · 저장해 둔 글 · 한 파일로 저장
      const p = await page(), BAD = "window.BOARD = {title: '시험', frames: [{id: 'a', title: '창'}], elements: [], x: (() => { globalThis.ran = 1; })()};", put = t => p.evaluate(x => { const c = document.getElementById('studioCode'); c.value = x; c.dispatchEvent(new Event('input')); }, t);
      const wait = () => p.waitForFunction(() => window.ArchiBoard && document.getElementById('studioCode'), null, { timeout: 15000 }), state = () => p.evaluate(() => ({ ran: !!window.ran, badge: document.getElementById('stCheckBadge').className.split(' ').pop(), code: document.getElementById('studioCode').value.length }));
      await p.goto(base + 'index.html?view=studio&lang=ko'); await wait(); await p.waitForFunction(() => document.getElementById('studioCode').value, null, { timeout: 15000 }); await p.waitForTimeout(600);
      ok((await state()).badge !== 'bad', '연 화면: 편집 칸에 본보기가 그대로 열린다'); await put(BAD); await p.waitForTimeout(900); let got = await state(); ok(!got.ran && got.badge === 'bad', '연 화면: 편집 칸에 넣은 글이 돌지 않고 틀린 곳으로 나온다', JSON.stringify(got));
      let saved = 0; p.on('download', () => { saved++; }); await p.evaluate(() => document.getElementById('stExportSingle').click()); await p.waitForTimeout(500); ok(!saved && await p.isVisible('#stDiagDrawer'), '연 화면: 못 읽는 글은 한 파일로 묶지 않고 까닭을 보인다', String(saved));
      await p.evaluate(t => { localStorage.setItem('archi-board.io:custom-src:v1', t); localStorage.removeItem('archi-board.io:custom-src:v1:preset'); }, BAD); await p.goto(base + 'index.html?board=custom&lang=ko'); await wait(); await p.evaluate(() => document.getElementById('navStudio').click()); await p.waitForTimeout(900);
      got = await state(); const kept = await p.evaluate(() => [localStorage.getItem('archi-board.io:custom-src:v1'), document.getElementById('studioCode').value]); ok(!got.ran && kept.every(x => x === BAD), '연 화면: 저장해 둔 글이 돌지 않고, 지워지지도 않는다', JSON.stringify([got, kept.map(x => (x || '').length)]));
    }
    seen = ' (브라우저 갈래 포함)';
  } catch (e) { ok(false, '브라우저 갈래가 돌았다', e.message.split('\n')[0]); }
  finally { await b.close(); here.close(); other.close(); }
}
fs.rmSync(tmp, { recursive: true, force: true });
if (bad) { console.error(`${n}개 가운데 ${bad}개가 다르다`); process.exit(1); }
console.log(`바깥에서 온 주소와 이름표 ${n}개 모두 맞다${seen}`);
