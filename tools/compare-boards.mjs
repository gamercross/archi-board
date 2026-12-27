#!/usr/bin/env node
// 판 견주기 — 이미 만든 보드들을 옛 엔진과 새 엔진으로 열어 나란히 놓는다. 새 판을 내기 전에 돌린다.
// 쓰는 법: node tools/compare-boards.mjs [--old <엔진 자리>] [--new <엔진 자리>] [--out <폴더>] <보드 폴더 …>
//          node tools/compare-boards.mjs --list 보드목록.txt      → 한 줄에 폴더 하나(# 은 메모, ~ 를 쓸 수 있다)
//   엔진 자리: v1/ · v2/ 가 들어 있는 engine 폴더나 주소. --old는 공개된 판, --new는 이 저장소의 engine/이 기본이다.
//   --out: 결과 폴더(기본은 임시 폴더). 보드가 비공개일 수 있어 이 저장소 안에는 쓰지 않는다.
// 하는 일: 보드마다 1440 · 390 폭에서 첫 화면과 상자 하나를 연 화면을 찍고, 오류 · 상자 수 · 선 수 · 잘린 글을 세고 두 그림을 견준다.
//   <out>/index.html(나란히 놓은 그림, 달라진 보드가 맨 위) · result.json. 모두 같으면 0, 달라졌거나(그림만 달라도) 못 열면 1, 쓰는 법이 틀리면 2로 끝난다.
// 못 보는 것: 화면이 멎은 뒤 늦게 나는 오류 · 화면의 0.05%보다 작은 그림 차이. 일부러 모양을 바꾼 판도 「달라짐」이 된다 — 나란히 놓은 그림을 보고 뜻한 것인지 사람이 정한다.
// 보드 파일은 읽기만 한다. 보드가 부르는 엔진 주소(…/engine/v1/board.js)만 가로채 다른 판을 내준다.
// 바깥에서 받는 것은 공개된 엔진과 구글 글꼴뿐이고 나머지 부름은 막는다. playwright-cli가 깔려 있어야 한다.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = 'https://gamercross.github.io/archi-board/engine/';
const SIZES = [{ w: 1440, h: 900 }, { w: 390, h: 844 }];
const SEEN = 0.05; // 이 몫(%)을 넘게 달라야 「그림이 다르다」고 한다 — 넘으면 「달라짐」이다
const AT_ONCE = 4; // 나란히 여는 보드 수
const HOST = 'http://board.test'; // 진짜로 있는 곳이 아니다 — 이 주소의 부름은 모두 보드 폴더의 파일로 답한다
const ENGINE = /\/engine\/((?:v\d+|\d+\.\d+\.\d+)\/[^?#]+)/;
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
// 엔진이 새 모양의 상자나 선을 그리게 되면 여기에 더한다
const BOX = '.el, .ob, .dmc, .cd, .mc, #cards .card', LINE = '#world path.e, #world path.oe, #world path.flow, #world path.sa, #wires .wire';
const PICK = '.el, .oh, #cards .card'; // 누르면 옆 칸이 열리는 것
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2' };

// ───────── 판정 — 브라우저 없이도 시험한다(tools/test-compare.mjs) ─────────
// 한 장면의 잰 값: {errors: [글], boxes, lines, boxesSeen · linesSeen: 그 가운데 눈에 보이는 것, cut: [잘린 글], opened: 눌러서 열렸나}. 장면의 diff는 흔들림을 걸러 낸 그림 차이(%)
const minus = (a, b) => { const n = {}; b.forEach(x => { n[x] = (n[x] || 0) + 1; }); return a.filter(x => !(n[x] > 0 && n[x]--)); };
export function judge(shots) {
  const why = []; let rank = 0; // 3 못 엶 · 2 오류가 늚 · 1 수 · 잘린 글 · 그림이 다름 · 0 같음
  const add = (r, t) => { rank = Math.max(rank, r); why.push(t); };
  for (const s of shots) {
    const { old: a, new: b } = s;
    if (a.dead || b.dead) { add(3, `${s.name}: ${a.dead ? `옛 판이 안 열림(${a.dead})` : ''}${a.dead && b.dead ? ' · ' : ''}${b.dead ? `새 판이 안 열림(${b.dead})` : ''}`); continue; }
    if (a.errors.length !== b.errors.length) add(b.errors.length > a.errors.length ? 2 : 1, `${s.name}: 콘솔 오류 ${a.errors.length} → ${b.errors.length}`);
    if (a.boxes !== b.boxes) add(1, `${s.name}: 상자 ${a.boxes} → ${b.boxes}`);
    if (a.lines !== b.lines) add(1, `${s.name}: 선 ${a.lines} → ${b.lines}`);
    if (a.boxes === b.boxes && a.boxesSeen !== b.boxesSeen) add(1, `${s.name}: 보이는 상자 ${a.boxesSeen} → ${b.boxesSeen}`);
    if (a.lines === b.lines && a.linesSeen !== b.linesSeen) add(1, `${s.name}: 보이는 선 ${a.linesSeen} → ${b.linesSeen}`);
    const cut = minus(b.cut, a.cut), freed = minus(a.cut, b.cut);
    if (cut.length) add(1, `${s.name}: 새로 잘린 글 ${cut.length} — ${cut.slice(0, 3).map(t => `「${t.slice(0, 24)}」`).join(' ')}`);
    if (freed.length) add(1, `${s.name}: 이제 안 잘리는 글 ${freed.length}`);
    if (a.opened !== b.opened) add(1, `${s.name}: 상자를 누르면 ${a.opened ? '열리던 것이 안 열림' : '안 열리던 것이 열림'}`);
    if (s.diff > SEEN) add(1, `${s.name}: 그림이 ${pct(s.diff)} 다름`);
    else if (s.newShakes) add(1, `${s.name}: 옛 판은 늘 같은데 새 판만 열 때마다 그림이 다름(처음 ${pct(s.newShakes)})`);
  }
  return { rank, why };
}

// ───────── 쪽 안에서 도는 것 ─────────
const measure = ({ BOX, LINE }) => {
  const seen = e => e.offsetWidth > 0 && e.offsetHeight > 0 && getComputedStyle(e).visibility !== 'hidden', cut = [], range = document.createRange();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const p = n.parentElement, t = n.data.trim().replace(/\s+/g, ' ');
    if (!t || !p || !(p instanceof HTMLElement) || p.closest('script,style,svg') || !seen(p)) continue;
    range.selectNodeContents(n); const r = range.getBoundingClientRect(); if (!r.width) continue;
    for (let a = p, up = 0; a && up < 4 && a.id !== 'world' && a !== document.body; a = a.parentElement, up++) {
      const c = getComputedStyle(a); if (a.offsetWidth < 4) break; // 화면 읽개만 읽는 1px짜리 글은 세지 않는다
      const x = /hidden|clip/.test(c.overflowX), y = /hidden|clip/.test(c.overflowY); if (!x && !y) { if (/auto|scroll/.test(c.overflowX + c.overflowY)) break; continue; }
      const q = a.getBoundingClientRect(), k = q.width / a.offsetWidth || 1, gap = 2 * k, tall = parseFloat(getComputedStyle(p).fontSize) * .6 * k; // 글꼴의 위아래 여백은 줄보다 높을 수 있다 — 글자 반 줄 넘게 나갈 때만 잘린 것으로 본다
      if ((x && (r.right > q.right + gap || r.left < q.left - gap)) || (y && (r.bottom > q.bottom + tall || r.top < q.top - tall))) { cut.push(t.slice(0, 80)); break; }
    }
  }
  const all = q => [...document.querySelectorAll(q)], shown = q => all(q).filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length; // 숨김 · 투명은 있어도 안 보이는 것이다
  return { boxes: all(BOX).length, lines: all(LINE).length, boxesSeen: shown(BOX), linesSeen: shown(LINE), cut, version: (window.ArchiBoard || {}).version || '' };
};
// 눌러 볼 상자 — 화면 가운데에서 가장 가까운, 가려지지 않은 상자. 첫 화면에 없으면(멀리서 보는 보드) 보드의 첫 상자를 바로 누른다(far)
const pickBox = ({ PICK, want }) => {
  const all = [...document.querySelectorAll(PICK)], at = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = r.width > 4 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && document.elementFromPoint(x, y); return top && e.contains(top) ? { x, y, d: Math.hypot(x - innerWidth / 2, y - innerHeight / 2) } : null; };
  const name = e => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80);
  const key = e => { const c = e.cloneNode(true); c.querySelectorAll('.vno').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ''); }; // 새 판이 이름 앞에 붙이는 차례 번호와 빈칸은 빼고 같은 상자를 찾는다
  if (want) { const e = all.filter(x => key(x) === want.key)[want.nth], p = e && !want.far && at(e); if (!e) return null; if (!p) e.click(); return { ...p, ...want, far: !p }; }
  const best = all.map(e => ({ e, p: at(e) })).filter(x => x.p).sort((a, b) => a.p.d - b.p.d)[0] || { e: all.find(e => e.offsetWidth), far: true }; if (!best.e) return null;
  if (best.far) best.e.click();
  const k = key(best.e); return { x: best.p && best.p.x, y: best.p && best.p.y, far: !!best.far, name: name(best.e), key: k, nth: all.filter(e => key(e) === k).indexOf(best.e) };
};
const isOpen = () => { const p = document.querySelector('#panel'); return !!p && !p.hidden && p.offsetWidth > 0; };
const pixels = async ([a, b]) => { // 두 그림에서 눈에 띄게 다른 점의 몫(%)
  const load = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
  const [p, q] = [await load(a), await load(b)]; if (p.width !== q.width || p.height !== q.height) return 100;
  let n = 0; for (let i = 0; i < p.data.length; i += 4) if (Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]), Math.abs(p.data[i + 2] - q.data[i + 2])) > 24) n++;
  return n / (p.data.length / 4) * 100;
};

// ───────── 내어 주는 것 ─────────
const cache = new Map(), once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const get = url => once(url, async () => { for (let i = 0; ; i++) try { const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' }, signal: AbortSignal.timeout(15000) }); return { status: r.status, type: r.headers.get('content-type') || '', body: Buffer.from(await r.arrayBuffer()) }; } catch (e) { if (i > 1) return { status: 502, type: 'text/plain', body: Buffer.from('') }; } });
const file = f => (fs.existsSync(f) && fs.statSync(f).isFile() ? { status: 200, type: TYPE[path.extname(f).toLowerCase()] || 'application/octet-stream', body: fs.readFileSync(f) } : { status: 404, type: 'text/plain', body: Buffer.from('') });
const engineFile = (root, rel) => { if (/^https?:/.test(root)) return get(root.replace(/\/?$/, '/') + rel); const f = path.resolve(root, rel); return f.startsWith(path.resolve(root) + path.sep) ? file(f) : file(''); };

async function side(browser, board, root, size, want) {
  const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, locale: 'ko-KR', reducedMotion: 'reduce', colorScheme: 'light', isMobile: size.w < 500, hasTouch: size.w < 500 });
  const errors = [], used = new Set(), blocked = new Set(), missing = [];
  try {
    await ctx.route('**/*', async r => {
      const url = r.request().url(), e = ENGINE.exec(decodeURIComponent(url)); let a;
      if (e) { a = await engineFile(root, e[1]); if (a.status === 200) used.add(e[1]); else missing.push(e[1]); }
      else if (url.startsWith(HOST + '/')) { const f = path.resolve(board.top, '.' + decodeURIComponent(new URL(url).pathname)); a = f.startsWith(board.top + path.sep) ? file(f) : file(''); }
      else if (FONTS.test(url)) a = await get(url);
      else { blocked.add(new URL(url).host); return r.abort(); }
      return r.fulfill({ status: a.status, contentType: a.type, body: a.body, headers: { 'access-control-allow-origin': '*' } });
    });
    const p = await ctx.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
    p.on('pageerror', e => errors.push(String(e.message || e).slice(0, 300)));
    // 화면이 멈출 때까지(이어 찍은 석 장이 같을 때까지, 길어도 6초) 기다린 뒤의 그림을 쓴다
    const still = async () => { await p.evaluate(() => Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 8000))])); let last, same = 0; for (const end = Date.now() + 6000; same < 2 && Date.now() < end;) { await p.waitForTimeout(250); const now = await p.screenshot({ animations: 'disabled', caret: 'hide' }); same = last && now.equals(last) ? same + 1 : 0; last = now; } return last; };
    await p.goto(`${HOST}/${path.relative(board.top, board.dir).split(path.sep).map(encodeURIComponent).join('/')}/index.html`, { waitUntil: 'load', timeout: 30000 });
    await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    const shot = async () => { const png = await still(); return { ...(await p.evaluate(measure, { BOX, LINE })), png }; };
    const first = { ...(await shot()), errors: [...errors], opened: false };
    first.dead = !used.size ? '엔진 주소를 부르지 않음' : missing.length ? `엔진 파일 없음: ${missing.join(' ')}` : !first.boxes ? `상자가 하나도 없음${errors[0] ? ' — ' + errors[0].slice(0, 90) : ''}` : '';
    const from = errors.length, box = first.dead ? null : await p.evaluate(pickBox, { PICK, want });
    let open = { ...first, errors: [], opened: false, box: null };
    if (box) {
      if (!box.far) await (size.w < 500 ? p.touchscreen.tap(box.x, box.y) : p.mouse.click(box.x, box.y));
      open = { ...(await shot()), errors: errors.slice(from), opened: await p.evaluate(isOpen), dead: '', box };
    }
    return { first, open, used: [...used].sort(), blocked: [...blocked] };
  } catch (e) { const dead = { dead: String(e.message || e).split('\n')[0].slice(0, 160), errors, boxes: 0, lines: 0, cut: [], opened: false, png: null }; return { first: dead, open: dead, used: [...used], blocked: [...blocked] }; }
  finally { await ctx.close(); }
}

export async function compare(boards, { oldRoot, newRoot, out, log = () => {}, sizes = SIZES }) {
  let pw; try { pw = createRequire(fs.realpathSync(execFileSync('which', ['playwright-cli'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()))('playwright'); } catch (_) { throw new Error('playwright-cli가 있어야 견준다'); }
  const browser = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch()), dirs = boards.map(d => path.resolve(d));
  fs.mkdirSync(path.join(out, 'shots'), { recursive: true });
  const one = async (dir, i) => {
    let top = dir; try { top = execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (_) {} // 보드가 폴더 밖의 그림을 부를 수 있어 저장소 뿌리부터 내준다
    const r = { name: path.relative(path.dirname(top), dir), dir, shots: [], used: [], blocked: [], versions: ['', ''] };
    if (!fs.existsSync(path.join(dir, 'index.html'))) return { ...r, rank: 3, why: ['index.html이 없음'], diff: 0 };
    const board = { dir: fs.realpathSync(dir), top: fs.realpathSync(top) }, tab = await browser.newPage();
    r.shots = (await Promise.all(sizes.map(async size => { const shots = [];
      const pair = async () => { const a = await side(browser, board, oldRoot, size, null), b = await side(browser, board, newRoot, size, a.open.box && { name: a.open.box.name, key: a.open.box.key, nth: a.open.box.nth, far: a.open.box.far }); return [a, b]; };
      const [a, b] = await pair(), tries = [[a, b]];
      r.used = b.used; r.blocked = [...new Set([...r.blocked, ...a.blocked, ...b.blocked])]; r.versions = [a.first.version || r.versions[0], b.first.version || r.versions[1]];
      for (const [k, label] of [['first', '첫 화면'], ['open', '상자를 연 화면']]) {
        if (k === 'open' && !a.open.box && !a.first.dead) { shots.push({ name: `${size.w} ${label}`, skip: '누를 상자가 없음' }); continue; }
        const s = { name: `${size.w} ${label}`, box: k === 'open' && a.open.box ? a.open.box.name : '', diff: 100 }; let best = [a[k], b[k]];
        const gap = async (p, q) => { const d = p.png && q.png ? await tab.evaluate(pixels, [p.png.toString('base64'), q.png.toString('base64')]) : 100; if (d < s.diff) { s.diff = d; best = [p, q]; } };
        await gap(...best);
        // 수는 같은데 그림만 다르면 그 보드가 열 때마다 흔들리는지 본다 — 두 번까지 더 열어, 어느 한 번이라도 같은 그림이 나오면 같은 것으로 친다(까닭은 쪽에 남긴다)
        const first = s.diff; for (let n = 1; n < 3 && s.diff > SEEN && !judge([{ name: '', old: a[k], new: b[k] }]).rank; n++) { if (!tries[n]) tries.push(await pair()); for (const [p, q] of tries) for (const [u, v] of tries) if (p === tries[n][0] || v === tries[n][1]) await gap(p[k], v[k]); }
        if (first > SEEN && s.diff <= SEEN) { // 옛 판도 흔들려야 보드가 흔들리는 것이다 — 옛 판 석 장이 다 같으면 새 판이 들인 흔들림이다
          while (tries.length < 3) tries.push(await pair());
          let old = 0; for (const [p] of tries.slice(1)) old = Math.max(old, p[k].png ? await tab.evaluate(pixels, [a[k].png.toString('base64'), p[k].png.toString('base64')]) : 100);
          s[old > SEEN ? 'shaky' : 'newShakes'] = first;
        }
        for (const [n, v] of [['old', best[0]], ['new', best[1]]]) { const { png, box, version, ...rest } = v; if (png) { rest.img = `shots/${i}_${size.w}_${k}_${n}.png`; fs.writeFileSync(path.join(out, rest.img), png); } s[n] = rest; }
        shots.push(s);
      }
      return shots;
    }))).flat();
    await tab.close();
    const real = r.shots.filter(s => !s.skip); Object.assign(r, judge(real), { diff: Math.max(0, ...real.map(s => s.diff)) });
    log(`${RANK[r.rank]}  ${r.name}`); return r;
  };
  const res = [], todo = dirs.map((d, i) => [d, i]);
  try { await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let t; (t = todo.shift());) res.push(await one(...t)); })); } finally { await Promise.race([browser.close(), new Promise(ok => setTimeout(ok, 1500))]); } // 크롬이 닫히는 데 10초쯤 걸리기도 한다 — 남은 것은 이 프로세스가 끝날 때 playwright가 치운다
  res.sort((a, b) => b.rank - a.rank || b.diff - a.diff || a.name.localeCompare(b.name));
  fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify({ old: oldRoot, new: newRoot, boards: res }, null, 1));
  fs.writeFileSync(path.join(out, 'index.html'), page(res, oldRoot, newRoot));
  return res;
}

// ───────── 나란히 놓은 쪽 ─────────
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RANK = ['같음', '달라짐', '오류가 늚', '못 엶'], pct = d => (d === 0 ? '0' : d < 0.01 ? '0.01 미만' : d.toFixed(2)) + '%';
const sum = (r, side, f) => r.shots.filter(s => !s.skip).map(s => f(s[side])).join(' · ');
function page(res, a, b) {
  const nums = (r, f) => { const x = sum(r, 'old', f), y = sum(r, 'new', f); return x === y ? esc(x) : `<b>${esc(x)} → ${esc(y)}</b>`; };
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>보드 견주기</title><style>
body{font:16px/1.6 system-ui,sans-serif;margin:24px;color:#1d2433;background:#fff}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:8px;border-bottom:1px solid #d5dae4}.scroll{overflow-x:auto}
h2{margin:48px 0 8px;font-size:20px;overflow-wrap:anywhere}.r1,.r2,.r3{color:#a3261b;font-weight:700}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0 24px}.pair.s390{max-width:820px}figure{margin:0}figcaption{font-size:14px}img{width:100%;border:1px solid #d5dae4;display:block}</style></head><body>
<h1>보드 견주기</h1><p>옛 판 ${esc(a)}<br>새 판 ${esc(b)}</p><p>보드 ${res.length}개 가운데 연 것 ${res.filter(r => r.rank < 3).length}개 · 달라진 것 ${res.filter(r => r.rank).length}개. 칸의 수는 1440 첫 화면 · 1440 연 화면 · 390 첫 화면 · 390 연 화면 차례다.</p>
<div class="scroll"><table><tr><th>보드</th><th>판정</th><th>오류</th><th>상자</th><th>선</th><th>잘린 글</th><th>그림 차이</th></tr>${res.map((r, i) => `<tr><td><a href="#b${i}">${esc(r.name)}</a></td><td class="r${r.rank}">${RANK[r.rank]}</td><td>${nums(r, s => s.errors.length)}</td><td>${nums(r, s => s.boxes)}</td><td>${nums(r, s => s.lines)}</td><td>${nums(r, s => s.cut.length)}</td><td>${pct(r.diff)}</td></tr>`).join('')}</table></div>
${res.map((r, i) => `<h2 id="b${i}">${esc(r.name)} — ${RANK[r.rank]}</h2><p>엔진 ${esc(r.versions[0] || '?')} → ${esc(r.versions[1] || '?')} · 받은 엔진 파일 ${esc(r.used.join(', ') || '없음')}${r.blocked.length ? ` · 막은 바깥 부름 ${esc(r.blocked.join(', '))}` : ''}</p>${r.why.length ? `<ul>${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}${r.shots.map(s => (s.skip ? `<p>${esc(s.name)}: ${esc(s.skip)}</p>` : `<h3>${esc(s.name)}${s.box ? ` (누른 상자: ${esc(s.box.slice(0, 40))})` : ''}· 그림 차이 ${pct(s.diff)}${s.shaky ? ` (처음에는 ${pct(s.shaky)} — 열 때마다 흔들리는 보드라 다시 열어 같은 그림을 확인함)` : ''}</h3><div class="pair s${s.name.split(' ')[0]}">${['old', 'new'].map(n => `<figure><figcaption>${n === 'old' ? '옛 판' : '새 판'}</figcaption>${s[n].img ? `<img loading="lazy" src="${s[n].img}" alt="${esc(r.name)} ${esc(s.name)} ${n === 'old' ? '옛 판' : '새 판'}">` : '<p>찍지 못함</p>'}</figure>`).join('')}</div>`)).join('')}`).join('')}</body></html>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2), o = {}, boards = [];
  for (let i = 0; i < args.length; i++) if (/^--(old|new|out|list)$/.test(args[i])) o[args[i].slice(2)] = args[++i]; else if (args[i].startsWith('--')) o.bad = args[i]; else boards.push(args[i]);
  if (o.list) boards.push(...fs.readFileSync(o.list, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => l.replace(/^~(?=\/)/, os.homedir())));
  const out = path.resolve(o.out || fs.mkdtempSync(path.join(os.tmpdir(), 'compare-boards-')));
  if (!boards.length || o.bad) { console.error('쓰는 법: node tools/compare-boards.mjs [--old <엔진 자리>] [--new <엔진 자리>] [--out <폴더>] [--list <목록 파일>] <보드 폴더 …>'); process.exit(2); }
  if ((out + path.sep).startsWith(repo + path.sep)) { console.error('이 저장소 안에는 쓰지 않는다 — 비공개 보드의 그림이 섞일 수 있다. --out으로 다른 폴더를 준다'); process.exit(2); }
  try {
    const res = await compare(boards, { oldRoot: o.old || PUBLIC, newRoot: o.new || path.join(repo, 'engine'), out, log: t => console.log(t) });
    res.filter(r => r.rank).forEach(r => console.log(`\n${RANK[r.rank]} · ${r.name}\n  ${r.why.join('\n  ')}`));
    console.log(`\n보드 ${res.length}개 · 연 것 ${res.filter(r => r.rank < 3).length} · 달라진 것 ${res.filter(r => r.rank).length} → ${path.join(out, 'index.html')}`);
    process.exit(res.some(r => r.rank) ? 1 : 0);
  } catch (e) { console.error(e.message); process.exit(2); }
}
