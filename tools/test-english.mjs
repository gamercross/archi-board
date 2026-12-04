#!/usr/bin/env node
// 영어 화면 시험 — 영어로 볼 때 한글이 0자인지, 잘린 글이 없는지, 말 고르는 차례가 맞는지.
//   · 글로 보기(브라우저 없이, CI에서 돈다): 엔진(board.js)의 글이 모두 tr로 감싸여 표에 있는지 · 안 쓰는 줄 · 표의 한글 · {0} 짝, 사이트(showcase)의 글 · 스튜디오 본보기, 보드 둘의 글 표가 지금 내용과 맞는지
//   · 열어서 보기(playwright-cli가 있을 때만 · --no-browser로 건너뜀): 두 보드의 모든 화면(tools/crawl.mjs)을 영어로 열어 한글을 세고, 폭 넷 + 글자 200%에서 잘린 글을 찾고,
//     말 고르는 차례(주소 → 기억 → 브라우저 → 보드) · 저장이 막힌 브라우저 · 한국어로 볼 때 받는 것 · 남의 보드 · lang: 'en' 보드 · 묶은 한 파일 · 말을 바꿔도 이어지는 자리를 본다
// 쓰는 법: node tools/test-english.mjs [--no-browser]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import http from 'node:http';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url), root = path.resolve(path.dirname(self), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const HAN = /[ㄱ-ㅎㅏ-ㅣ가-힣]/, fails = [], bad = t => fails.push(t), need = (ok, t) => { if (!ok) bad(t); return ok; };

/* ───────── 글로 보기 ───────── */
// 감싼 글(tr`…` · tr('…'))의 열쇠를 뽑고, 감싸지 않은 한글 글자열을 찾는다. 자바스크립트를 토막 내는 작은 읽개 — 주석 · 정규식 · 글자열 · 사이에 낀 값(${…})만 가른다
function strings(src) {
  const keys = [], loose = []; let i = 0;
  const line = p => src.slice(0, p).split('\n').length, unq = s => s.replace(/\\(u[0-9a-fA-F]{4}|[\s\S])/g, (_, c) => (c[0] === 'u' ? String.fromCharCode(parseInt(c.slice(1), 16)) : ({ n: '\n', t: '\t' })[c] ?? c));
  const code = end => {
    let prev = '', call = '';
    for (; i < src.length;) {
      const c = src[i];
      if (end && c === end) { i++; return; }
      if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) i = src.length; continue; }
      if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; continue; }
      if (c === '/' && (!prev || /[(,=:[!&|?{};>+\-*%~^]$/.test(prev) || /\b(return|typeof|case)$/.test(prev))) { let cls = false; for (i++; src[i] !== '/' || cls; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; } for (i++; /[a-z]/.test(src[i]); i++); prev = ')'; continue; }
      const tag = (prev.match(/(?:^|[^\w$.])(tr|S)$/) || [])[1], fn = (prev.match(/(?:^|[^\w$.])(tr|S)\($/) || [])[1];
      if (c === "'" || c === '"') { const s = i; for (i++; src[i] !== c; i++) if (src[i] === '\\') i++; i++; const t = unq(src.slice(s + 1, i - 1)); if (fn) keys.push([t, line(s)]); else if (HAN.test(t)) loose.push([t, line(s)]); prev = ')'; continue; }
      if (c === '`') { const s = i, parts = ['']; for (i++; src[i] !== '`';) { if (src[i] === '\\') { parts[parts.length - 1] += src.slice(i, i + 2); i += 2; } else if (src[i] === '$' && src[i + 1] === '{') { i += 2; code('}'); parts.push(''); } else parts[parts.length - 1] += src[i++]; } i++; const t = parts.map(unq); if (tag) keys.push([t.join('{}'), line(s)]); else { const h = t.join('{}').replace(/<!--[\s\S]*?-->/g, ''); if (HAN.test(h)) loose.push([h, line(s)]); } prev = ')'; continue; }
      if (c === '{') { i++; code('}'); prev = '}'; continue; }
      if (!/\s/.test(c)) prev = (prev + c).slice(-12); else if (/[\w$]$/.test(prev)) prev += ' ';
      i++;
    }
  };
  code(''); return { keys, loose };
}
const holes = k => k.split('{}').length - 1, marks = e => [...new Set([...e.matchAll(/\{(\d)/g)].map(m => +m[1]))];
const pair = (what, keys, T) => { // 열쇠와 표의 짝
  const used = new Set(keys.map(k => k[0]));
  keys.filter(([k]) => HAN.test(k) && !Object.hasOwn(T, k)).forEach(([k, l]) => bad(`${what} ${l}줄: 영어 표에 없다 — "${k.slice(0, 60)}"`));
  Object.entries(T).forEach(([k, e]) => { if (!used.has(k)) bad(`${what}: 안 쓰는 줄 — "${k.slice(0, 60)}"`); if (HAN.test(e)) bad(`${what}: 영어에 한글이 남았다 — "${e.slice(0, 60)}"`); if (marks(e).some(n => n >= holes(k))) bad(`${what}: 없는 값을 가리킨다 — "${e.slice(0, 60)}"`); });
};
const ENG = read('engine/v1/board.js'), modelAt = [ENG.indexOf('/*MODEL-START*/'), ENG.indexOf('/*MODEL-END*/')];
const TEXT_EN = vm.runInNewContext('(' + ENG.match(/const TEXT_EN = (\{[\s\S]*?\n\});/)[1] + ')');
{ // 모델 표(종류 이름)와 영어 표는 감싸는 곳이 아니다. 감싸지 않아도 되는 글 넷: 내용이 없을 때의 말(아직 어느 말인지 모른다) · 말 이름 · 조사 · 이름을 나누는 글자 범위
  const { keys, loose } = strings(ENG.slice(0, ENG.indexOf('const MODEL_EN')) + ENG.slice(ENG.indexOf('// 어느 말로 볼까'), modelAt[0]) + ENG.slice(modelAt[1]));
  pair('엔진', keys, TEXT_EN);
  const ok = t => /^<p style="padding:24px/.test(t) || /^[이가을를]$/.test(t) || />한국어</.test(t) && !HAN.test(t.replace('한국어', ''));
  loose.filter(([t]) => !ok(t)).forEach(([t]) => bad(`엔진: 감싸지 않은 한국어 — "${t.slice(0, 80)}"`));
  const M = vm.runInNewContext(ENG.slice(...modelAt) + ENG.match(/const MODEL_EN = \{[\s\S]*?\n\};/)[0] + '\n;({TYPES, LAYERS, RELS, ST, TST, INSIGHTS, RKIND, RVER, LK, M: MODEL_EN})');
  [[M.LK, M.M.layers], [M.RELS, M.M.rels], [M.ST, M.M.st], [M.TST.wp, M.M.wp], [M.TST.plateau, M.M.plateau], [M.INSIGHTS, M.M.insights], [M.RKIND, M.M.rkind], [M.RVER, M.M.rver]].forEach(([a, b]) => need(Object.keys(a).sort().join() === Object.keys(b).sort().join() && !HAN.test(Object.values(b).join()), `엔진: 종류 이름의 영어가 모자라다 — ${Object.keys(a).join()}`));
}
const SRC = read('showcase/index.src.html'), win = {}; vm.runInNewContext(read('showcase/text.en.js'), { window: win }); const SITE = win.SITE_TEXT;
{
  const js = SRC.slice(SRC.indexOf('<!--@BOARDS-->')).match(/<script>([\s\S]*)<\/script>/)[1], starter = js.slice(js.indexOf('const STARTER_SRC = `'), js.indexOf('`;\n', js.indexOf('const STARTER_SRC = `')) + 3), snips = js.slice(js.indexOf('const SNIPPETS = {'), js.indexOf('};', js.indexOf('const SNIPPETS = {')) + 2);
  const { keys, loose } = strings(js.replace(starter, '').replace(snips, '')), title = SRC.match(/<title>(.*?)<\/title>/)[1];
  pair('사이트', keys.concat([[title, 0]]), SITE.say);
  loose.forEach(([t]) => bad(`사이트: 감싸지 않은 한국어 — "${t.slice(0, 80)}"`));
  const body = SRC.slice(SRC.indexOf('<body>'), SRC.indexOf('<!--@BOARDS-->'));
  Object.keys(SITE.html).forEach(k => need(body.includes(k), `사이트: 쪽에 없는 글 — "${k.slice(0, 60)}"`));
  let rest = body.replace(/<!--[\s\S]*?-->/g, '').replace(/>한국어</g, '><'); Object.keys(SITE.html).sort((a, b) => b.length - a.length).forEach(k => { rest = rest.split(k).join(''); });
  need(!HAN.test(rest), `사이트: 쪽에 옮기지 않은 글 — "${(rest.match(/[^\n<>]*[가-힣][^\n<>]*/) || [''])[0].trim().slice(0, 80)}"`);
  const src = vm.runInNewContext(starter.replace('const STARTER_SRC =', '')), w = {}; vm.runInNewContext(src, { window: w });
  const got = new Set(), walk = v => { if (typeof v === 'string') { if (HAN.test(v)) got.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(w.BOARD);
  got.forEach(t => need(Object.hasOwn(SITE.starter, t), `빈 보드: 옮기지 않은 글 — "${t}"`)); Object.entries(SITE.starter).forEach(([k, e]) => { need(got.has(k), `빈 보드: 안 쓰는 줄 — "${k}"`); need(!HAN.test(e), `빈 보드: 영어에 한글 — "${e}"`); });
  need(!HAN.test(JSON.stringify(SITE.snip) + SITE.starterHead + SITE.description + JSON.stringify([SITE.html, SITE.say].map(Object.values))), '사이트: 영어 글에 한글이 남았다');
}
for (const dir of ['docs/board', 'examples/memo']) { // 보드의 글 표 — 안 옮긴 글 · 옛 글. 차례와 번호는 ab text check가 본다
  const w = {}; ['board-data.js', 'diagrams.js', 'board-text.en.js'].forEach(f => { if (fs.existsSync(path.join(root, dir, f))) vm.runInNewContext(read(`${dir}/${f}`), { window: w }); });
  const T = w.BOARD_TEXT.en, got = new Set(), walk = v => { if (typeof v === 'string') { if (HAN.test(v)) got.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; walk(w.BOARD);
  got.forEach(t => need(Object.hasOwn(T, t), `${dir}: 글 표에 없다 — "${t.slice(0, 60)}"`)); Object.entries(T).forEach(([k, e]) => { need(got.has(k), `${dir}: 글 표의 옛 줄 — "${k.slice(0, 60)}"`); need(!HAN.test(e), `${dir}: 영어에 한글 — "${e.slice(0, 60)}"`); });
}
console.log(`글로 보기: 엔진 ${Object.keys(TEXT_EN).length}줄 · 사이트 ${Object.keys(SITE.html).length + Object.keys(SITE.say).length}줄 · 빈 보드 ${Object.keys(SITE.starter).length}줄 — 어긋난 곳 ${fails.length}`);

/* ───────── 열어서 보기 ───────── */
let pw = null;
if (!process.argv.includes('--no-browser')) try { // 저장소에 설치해 두는 것은 없다 — playwright-cli가 있으면 그 안의 playwright를 쓴다
  pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()))('playwright');
} catch (e) { /* 없으면 건너뛴다 */ }
if (!pw) console.log('열어서 보기는 건너뜀 — playwright-cli가 없거나 --no-browser');
else {
  const C = await import('./crawl.mjs'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
  const page0 = (data, extra = '') => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="/engine/v1/board.css"></head><body><script>${data}</script>${extra}<script src="/engine/v1/board.js"></script><script>window.AFTER = !!(window.ArchiBoard && ArchiBoard.startPres);</script></body></html>`;
  const MEMO = read('examples/memo/board-data.js'), enTable = JSON.parse(read('examples/memo/board-text.en.js').match(/BOARD_TEXT\.en = (\{[\s\S]*\})/)[1]);
  const enBoard = (() => { const w = {}; vm.runInNewContext(MEMO, { window: w }); const t = v => (typeof v === 'string' ? enTable[v] ?? v : Array.isArray(v) ? v.map(t) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, t(x)])) : v); const b = t(w.BOARD); delete b.texts; b.lang = 'en'; return b; })();
  const PAGES = { '/plain/': page0(MEMO.replace(/^ {2}texts:.*\n/m, '')), '/lang-en/': page0('window.BOARD = ' + JSON.stringify(enBoard)), '/lost/': page0(MEMO.replace("'board-text.en.js'", "'no-such.js'")), '/memo-after/': page0(MEMO.replace("'board-text.en.js'", "'/examples/memo/board-text.en.js'")) };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (PAGES[p]) { r.writeHead(200, { 'content-type': TYPE['.html'] }); return r.end(PAGES[p]); }
    if (p.endsWith('/')) p += 'index.html'; const f = path.resolve(root, '.' + p);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(p.endsWith('.html') ? fs.readFileSync(f, 'utf8').replaceAll('https://gamercross.github.io/archi-board/engine/', '/engine/') : fs.readFileSync(f));
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const at = `http://127.0.0.1:${srv.address().port}`, b = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch());
  const open = async (url, o = {}) => { // o: locale · w · h · keep(미리 넣어 둘 기억) · block(저장이 막힌 브라우저)
    const c = await b.newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, locale: o.locale || 'en-US', reducedMotion: 'reduce' }), p = await c.newPage(), got = [];
    await p.route(/fonts\.g(oogleapis|static)\.com/, r => r.abort());
    if (o.keep) await p.addInitScript(k => { try { if (!sessionStorage.getItem('__once')) { sessionStorage.setItem('__once', '1'); localStorage.setItem('archi-board:lang', k); } } catch (e) {} }, o.keep);
    if (o.block) await p.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('막힘', 'SecurityError'); } }); });
    p.on('response', r => got.push([r.url(), r.status()])); await p.goto(/^file:/.test(url) ? url : at + url); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang); return { p, got, close: () => c.close() };
  };
  const state = p => p.evaluate(() => ({ lang: ArchiBoard.lang, html: document.documentElement.lang, btn: !document.getElementById('abLang').hidden, on: (document.querySelector('#abLang [aria-pressed="true"]') || {}).textContent, more: document.getElementById('bMore').textContent.trim(), tour: document.getElementById('tT') && document.getElementById('bTour').textContent }));
  const han = async p => [...new Set((await Promise.all(p.frames().map(f => f.evaluate(`(${C.texts})()`).catch(() => [])))).flat().filter(t => HAN.test(t)))];

  // 1) 두 보드의 모든 화면 — 한글 0자 · 잘린 글 0. 폭 넷 + 글자 200%(1440 × 900을 두 배로 크게 본 것 = 720 × 450)
  const SIZES = [[1440, 900], [1280, 800], [768, 1024], [390, 844], [720, 450]], seenN = {};
  await Promise.all(['/docs/board/', '/examples/memo/'].flatMap(u => SIZES.map(async ([w, h]) => {
    const { p, close } = await open(u, { w, h });
    const r = await p.evaluate(`(async () => { const crawl = ${C.crawl}, texts = ${C.texts}, cut = ${C.cut}, H = /[ㄱ-ㅎㅏ-ㅣ가-힣]/, han = {}, over = {}; let n = 0;
      const look = (el, name) => { texts(el).forEach(t => { if (H.test(t)) han[t] = han[t] || name; }); cut(el).forEach(c => { const k = c.join(' | '); over[k] = over[k] || name; }); };
      await crawl(async name => { n++; const all = n < 3 || /보는 쪽|더 보기|창 고르기|읽는 법/.test(name); if (all) return look(document.body, name);
        ['#panel', '#tour', '#presBar', '#presNote', '#lightbox'].forEach(q => { const e = document.querySelector(q); if (e && !e.hidden) look(e, name); }); if (/발표/.test(name)) cut(document.querySelector('#els')).forEach(c => { const k = c.join(' | '); over[k] = over[k] || name; }); });
      ArchiBoard.setMode('build'); document.querySelector('#bFit').click(); look(document.body, '전체 보기'); for (let i = 0; i < 40 && parseInt(document.querySelector('#zLv').textContent) < 95; i++) { document.querySelector('#zIn').click(); await new Promise(r => requestAnimationFrame(r)); } await new Promise(r => setTimeout(r, 400)); look(document.body, '가까이');
      return { n, han, over }; })()`);
    seenN[u] = r.n; Object.entries(r.han).forEach(([t, n]) => bad(`${u} ${w} [${n}]: 한글이 남았다 — "${t.slice(0, 80)}"`)); Object.entries(r.over).forEach(([t, n]) => bad(`${u} ${w} [${n}]: ${t.slice(0, 140)}`)); await close();
  })));
  console.log(`열어서 보기: ${Object.entries(seenN).map(([u, n]) => `${u} 화면 ${n}개`).join(' · ')} × 크기 ${SIZES.length}`);

  // 2) 사이트 — 보드 셋 · 스튜디오 · 가이드
  for (const u of ['/index.html', '/index.html?board=memo', '/index.html?board=custom', '/index.html?view=docs', '/index.html?view=studio']) for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { p, close } = await open(u, { w, h }); await p.waitForTimeout(700);
    if (/studio/.test(u)) for (const k of ['starter', 'memo', 'self']) { await p.click(`[data-preset="${k}"]`); await p.waitForTimeout(900); (await han(p)).forEach(t => bad(`${u} ${k}: 한글이 남았다 — "${t.slice(0, 80)}"`)); need(/^(No errors|\d+ to review)$/.test(await p.textContent('#stCheckBadge')), `${u} ${k}: 점검에 걸렸다`); }
    (await han(p)).forEach(t => bad(`${u} ${w}: 한글이 남았다 — "${t.slice(0, 80)}"`)); need(!HAN.test(await p.title()), `${u}: 제목에 한글`);
    if (!/board=|html$/.test(u)) (await p.evaluate(`(${C.cut})()`)).forEach(c => bad(`${u} ${w}: ${c.join(' | ').slice(0, 140)}`));
    need(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${u} ${w}: 옆으로 넘친다`); await close();
  }

  // 3) 말을 고르는 차례
  for (const [what, url, o, want] of [
    ['주소가 먼저', '/docs/board/?lang=en', { locale: 'ko-KR' }, 'en'], ['주소가 기억을 이긴다', '/docs/board/?lang=en', { locale: 'ko-KR', keep: 'ko' }, 'en'], ['주소 ko', '/docs/board/?lang=ko', {}, 'ko'], ['모르는 주소는 건너뛴다', '/docs/board/?lang=fr', { locale: 'ko-KR' }, 'ko'],
    ['기억이 브라우저를 이긴다', '/docs/board/', { keep: 'ko' }, 'ko'], ['기억 en', '/docs/board/', { locale: 'ko-KR', keep: 'en' }, 'en'], ['브라우저 영어', '/docs/board/', {}, 'en'], ['브라우저 한국어', '/docs/board/', { locale: 'ko-KR' }, 'ko'], ['브라우저 일본어는 영어', '/docs/board/', { locale: 'ja-JP' }, 'en'],
    ['저장이 막힘 · 영어', '/docs/board/', { block: true }, 'en'], ['저장이 막힘 · 주소', '/docs/board/?lang=ko', { block: true }, 'ko'], ['사이트 링크', '/index.html?lang=en', { locale: 'ko-KR' }, 'en'], ['글 표를 못 받으면 보드의 말', '/lost/', {}, 'ko'] ]) {
    const { p, got, close } = await open(url, o), s = await state(p);
    need(s.lang === want && s.html === want, `${what}: ${want}여야 하는데 ${s.lang}(html ${s.html})`); need(what.startsWith('글 표를') ? !s.btn : s.btn && s.on === (want === 'en' ? 'English' : '한국어'), `${what}: 언어 단추가 ${JSON.stringify(s)}`);
    if (want === 'ko' && !what.startsWith('글 표를')) need(!got.some(([x]) => /\.en\.js/.test(x)), `${what}: 한국어로 보는데 영어 글 표를 받았다`);
    if (what === '사이트 링크') { const hrefs = await p.$$eval('#mm a[href^="?"], .io-logo', l => l.map(a => a.getAttribute('href'))); need(hrefs.length && hrefs.every(h => /lang=en/.test(h)), `사이트 링크: 안쪽 링크가 말을 잇지 않는다 — ${hrefs}`); }
    await close();
  }

  // 4) 남의 보드 — 글 표도 lang도 없으면 무엇을 해도 한국어이고 언어 단추가 없다. lang: 'en'이면 엔진 글이 모두 영어. 엔진 다음 줄에서 ArchiBoard를 부르는 쪽도 그대로 돈다
  for (const u of ['/plain/', '/plain/?lang=en']) { const { p, close } = await open(u, { keep: 'en' }), s = await state(p); need(s.lang === 'ko' && s.html === 'ko' && !s.btn && s.more === '더 보기', `${u}: 남의 보드가 달라졌다 — ${JSON.stringify(s)}`); await close(); }
  { const { p, close } = await open('/lang-en/', { locale: 'ko-KR' }), s = await state(p); need(s.lang === 'en' && s.html === 'en' && !s.btn && s.more === 'More', `lang: 'en' 보드: ${JSON.stringify(s)}`);
    const left = await p.evaluate(`(async () => { const crawl = ${C.crawl}, texts = ${C.texts}, o = new Set(); await crawl(async () => texts().forEach(t => { if (/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(t)) o.add(t); })); return [...o]; })()`); left.forEach(t => bad(`lang: 'en' 보드: 한글이 남았다 — "${t}"`)); await close(); }
  { const { p, close } = await open('/memo-after/'); need(await p.evaluate(() => window.AFTER && ArchiBoard.lang === 'en'), '글 표를 받는 동안 엔진 다음 줄이 먼저 돌았다'); await close(); }

  // 5) 바꾸기 — 보던 창 · 확대 · 보는 쪽이 이어진다. 저장이 막혀도 된다. 처음 저장해 둔 보는 쪽(한국어 제목의 열쇠)도 산다
  for (const block of [false, true]) {
    const { p, close } = await open('/docs/board/', { locale: 'ko-KR', block }), look = () => p.evaluate(() => ({ now: document.querySelector('.wp-c[aria-current]') && document.querySelector('.wp-c[aria-current]').dataset.wf, k: parseInt(document.getElementById('zLv').textContent), mode: ArchiBoard.mode() }));
    await p.evaluate(() => { ArchiBoard.setMode('build'); ArchiBoard.openFrame(BOARD.frames.find(f => f.layout === 'insight').id); }); await p.waitForTimeout(300); await p.click('#zIn'); await p.waitForTimeout(300); const was = await look();
    await p.click('#bMore'); await Promise.all([p.waitForNavigation(), p.click('#abLang [data-lang="en"]')]); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang === 'en'); await p.waitForTimeout(400); const now = await look();
    need(was.now && now.now === was.now && Math.abs(now.k - was.k) <= 1 && now.mode === 'build' && /lang=en/.test(p.url()), `바꾸기${block ? '(저장이 막힘)' : ''}: ${JSON.stringify(was)} → ${JSON.stringify(now)}`);
    if (!block) { await p.goto(at + '/docs/board/'); await p.waitForFunction(() => window.ArchiBoard); const s = await p.evaluate(() => [ArchiBoard.lang, ArchiBoard.mode()]); need(s.join() === 'en,build', `다시 열기: 고른 말과 보는 쪽을 잊었다 — ${s}`); }
    await close();
  }

  { // 자판으로 바꾸면 다시 열린 뒤 초점이 더 보기에 있다
    const { p, close } = await open('/docs/board/'); await p.focus('#bMore'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); await p.focus('#abLang [data-lang="ko"]'); await Promise.all([p.waitForNavigation(), p.keyboard.press('Enter')]); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang === 'ko');
    need(await p.evaluate(() => document.activeElement.id === 'bMore'), '자판으로 말을 바꾼 뒤 초점을 잃었다'); await close();
  }

  // 6) 묶은 한 파일 — 인터넷 없이도 말이 바뀐다
  { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-en-')), f = path.join(tmp, 'b.html'); execFileSync(process.execPath, [path.join(root, 'skills/archi-board/scripts/inline.mjs'), path.join(root, 'examples/memo'), f], { stdio: 'ignore' });
    const { p, close } = await open('file://' + f); need((await state(p)).lang === 'en' && !(await han(p)).length, '묶은 파일: 영어로 열리지 않는다'); await p.click('#bMore'); await Promise.all([p.waitForNavigation(), p.click('#abLang [data-lang="ko"]')]); await p.waitForFunction(() => window.ArchiBoard && ArchiBoard.lang); need((await state(p)).lang === 'ko', '묶은 파일: 한국어로 바뀌지 않는다'); await close(); fs.rmSync(tmp, { recursive: true }); }
  await b.close(); srv.close();
}
if (fails.length) { console.error(fails.slice(0, 80).join('\n') + (fails.length > 80 ? `\n… 외 ${fails.length - 80}개` : '')); console.error(`영어 시험: 걸린 것 ${fails.length}`); process.exit(1); }
console.log('영어 시험: 걸린 것 0');
