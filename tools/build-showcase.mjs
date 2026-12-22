#!/usr/bin/env node
// 쇼케이스(루트 index.html)를 만든다. 꼴이 둘이다.
//   · 가벼운 것(index.html, 공개 페이지): 엔진 · 스타일 · 첫 보드만 쪽 안에 있다. 그림 · 그리개(diagram.js) · 메모 앱 보드 · 영어 글은 쓸 때 옆 파일에서 받는다
//   · 한 파일(인터넷 없이 열림): 그 모두를 안에 넣은 것. 저장소에는 두지 않고, 더 보기의 "한 파일로 내려받기"나 --single로 그때 묶는다(묶는 함수는 showcase/single.js 하나)
// 원본: showcase/index.src.html + docs/board/board-data.js · diagrams.js(스킬 아키텍처) + examples/memo/board-data.js(메모 앱) + engine/v1/
// 옆 파일의 주소 뒤에는 내용으로 만든 짧은 표(?v=)를 붙인다 — 새로 올린 뒤 옛 그림 · 옛 글이 섞이지 않게.
// 쓰는 법: node tools/build-showcase.mjs                  → index.html을 새로 쓴다
//          node tools/build-showcase.mjs --check          → index.html이 원본과 같은지, 한 파일로 묶은 것에 원본이 그대로 들어가는지 본다(다르면 1로 끝난다)
//          node tools/build-showcase.mjs --single <자리>   → 한 파일을 그 자리에 쓴다
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), die = t => { console.error(t); process.exit(2); };
const guard = s => s.replace(/<\/script/gi, '<\\/script'), unguard = s => s.replace(/<\\\/script/gi, '</script');   // 데이터나 엔진 안의 </script가 묶음을 끊지 않게. 스튜디오는 되돌려 읽는다
const ver = f => `${f}?v=${createHash('sha1').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8)}`;
const BOARDS = { self: 'docs/board', memo: 'examples/memo' };
// 그림의 폭 · 높이 — 그림이 오기 전에 자리를 잡아 화면이 밀리지 않게 한다
function size(f) {
  const b = fs.readFileSync(path.join(root, f));
  if (/\.svg$/i.test(f)) { const m = b.toString('utf8').match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/); return m ? [Math.round(m[1]), Math.round(m[2])] : [0, 0]; }
  if (/\.png$/i.test(f)) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  const k = b.toString('latin1', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, (n >>> 14 & 0x3fff) + 1]; }
  if (k === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return [0, 0];
}
const FILES = ['examples/memo/board-data.js', 'docs/board/board-text.en.js', 'docs/board/board-pics.en.js', 'examples/memo/board-text.en.js', 'showcase/text.en.js', 'showcase/single.js', 'engine/v1/diagram.js', 'engine/v1/seal-art.js', 'engine/v1/seal.js'];
const img = {};
for (const dir of Object.values(BOARDS)) for (const f of ['board-data.js', 'board-pics.en.js'].filter(f => fs.existsSync(path.join(root, dir, f)))) for (const [, , p] of read(`${dir}/${f}`).matchAll(/(['"])((?!data:|https?:|\/\/)[^'"\n]+\.(?:png|jpe?g|webp|gif|svg))\1/gi)) {
  const full = path.join(dir, p); if (img[p] || !fs.existsSync(path.join(root, full))) continue; // 폴더에 없는 길(글 속에 나오는 파일 이름)은 그대로 둔다
  img[p] = [ver(full), ...size(full)];
}
const LIGHT = { img, dia: ver('engine/v1/diagram.js'), diaFile: 'engine/v1/diagram.js', seal: [ver('engine/v1/seal-art.js'), ver('engine/v1/seal.js')], fonts: true, files: Object.fromEntries(FILES.map(f => [f, ver(f)])) };

let html = read('showcase/index.src.html');
const put = (mark, text) => { if (html.split(mark).length !== 2) die(`원본에 ${mark}가 정확히 하나여야 한다`); html = html.replace(mark, () => text); };
put('<!--@CSS-->', `<style>\n${read('engine/v1/board.css')}\n</style>`);
// 첫 보드의 원본 글을 그대로 담는다 — 그리는 데도 쓰고, 스튜디오 편집기도 이 글을 읽는다(두 벌을 넣지 않는다). diagrams.js가 있으면 내용 뒤에 붙인다
const self = read(`${BOARDS.self}/board-data.js`) + '\n' + read(`${BOARDS.self}/diagrams.js`);
if (unguard(guard(self)) !== self) die('보드 내용에 <\\/script가 있어 스튜디오가 원본 글을 되찾지 못한다');
put('<!--@BOARDS-->', `<script id="archiLight">window.ARCHI_LIGHT = ${JSON.stringify(LIGHT)};</script>\n<script id="srcSelf">\n${guard(self)}\n</script>`);
// 스튜디오의 점검이 창 종류를 따로 적어 두지 않게 check.mjs의 목록을 그대로 넣는다(상자 · 선 종류는 쪽 안의 엔진에서 읽는다)
const layouts = read('skills/archi-board/scripts/check.mjs').match(/const LAYOUTS = (\[[^\]]*\]);/);
if (!layouts || !/\/\*MODEL-START\*\/[\s\S]*TYPES[\s\S]*\/\*MODEL-END\*\//.test(read('engine/v1/board.js'))) die('check.mjs의 LAYOUTS나 엔진의 MODEL 표를 찾지 못했다 — 스튜디오 점검이 쓰는 것이다');
put('/*@LAYOUTS*/', layouts[1]);
put('<!--@ENGINE-->', `<script id="archiEngine">\n${guard(read('engine/v1/board.js'))}\n</script>`);
html = html.replace('<!doctype html>', '<!doctype html>\n<!-- 이 파일은 tools/build-showcase.mjs가 만든다 — 고치려면 showcase/index.src.html과 보드 데이터를 고치고 다시 만든다. -->');

// 한 파일 — 브라우저와 같은 함수로 묶는다
const win = {}; new Function('window', read('showcase/single.js'))(win);
const single = () => win.archiSingle(html, async u => read(u.split('?')[0]), async u => fs.readFileSync(path.join(root, u.split('?')[0])).toString('base64'));
const kb = s => (Buffer.byteLength(s) / 1024).toFixed(0) + 'KB', out = path.join(root, 'index.html'), at = process.argv.indexOf('--single');

if (at >= 0) {
  const to = process.argv[at + 1]; if (!to) die('쓰는 법: node tools/build-showcase.mjs --single <자리>');
  const one = await single(); fs.writeFileSync(to, one); console.log(`${to}: ${kb(one)} — 인터넷 없이 열리는 한 파일`);
} else if (process.argv.includes('--check')) {
  const bad = []; if ((fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '') !== html) bad.push('index.html이 원본과 다르다 — node tools/build-showcase.mjs 로 다시 만든다');
  const one = await single(), has = (what, t) => { if (!one.includes(t)) bad.push(`한 파일에 ${what}이 원본 그대로 들어 있지 않다`); };
  FILES.filter(f => f !== LIGHT.diaFile).forEach(f => has(f, `data-file="${f}">\n${guard(read(f))}\n</script>`));
  has('그리개', guard(read(LIGHT.diaFile))); has('보드 내용', guard(self)); has('엔진', guard(read('engine/v1/board.js'))); has('스타일', read('engine/v1/board.css'));
  Object.values(img).forEach(([u]) => has(u, fs.readFileSync(path.join(root, u.split('?')[0])).toString('base64')));
  if (Buffer.byteLength(one) > 3 * 1024 * 1024) bad.push(`한 파일이 ${kb(one)} — 3MB를 넘는다`);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`index.html은 원본과 같다(${kb(html)}) · 한 파일로 묶으면 ${kb(one)}이고 원본이 그대로 들어 있다`);
} else { fs.writeFileSync(out, html); console.log(`index.html: ${kb(html)} — 그림 ${Object.keys(img).length}장 · 파일 ${FILES.length}개는 쓸 때 받는다`); }
