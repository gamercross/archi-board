#!/usr/bin/env node
// 엔진과 데이터를 한 HTML에 넣어 묶는다 — 인터넷 없이 열거나 claude.ai 아티팩트로 올릴 때. 묶은 파일은 자동 업데이트되지 않는다.
// 쓰는 법: node inline.mjs <보드 폴더> [나갈 파일]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { inlineImages } from './lib-inline-images.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2];
if (!dir) { console.error('쓰는 법: node inline.mjs <보드 폴더> [나갈 파일]'); process.exit(2); }
const out = process.argv[3] || path.join(dir, 'board.single.html');
const eng = path.resolve(here, '../../../engine/v1');
const read = f => fs.readFileSync(f, 'utf8');
const {data, n: imgN} = inlineImages(read(path.join(dir, 'board-data.js')), dir); // 폴더 안 사진은 data: 주소로 — 파일 하나만 옮겨도 사진이 보이게
const title = (data.match(/["']?title["']?\s*:\s*['"]([^'"]+)['"]/) || [])[1] || 'archi-board';  // JS 칸 이름 · JSON 둘 다
const guard = s => s.replace(/<\/script/gi, '<\\/script');
// 폴더에 head.html(unpack.mjs가 남긴 머리 주석)이 있으면 <title> 아래에 그대로 붙인다
const headFile = path.join(dir, 'head.html');
const head = fs.existsSync(headFile) ? read(headFile).trimEnd() + '\n' : '';
// 다이어그램 — 보드 폴더에 diagrams.js가 있거나 내용에 diagrams 칸이 있으면 그리개(engine/v1/diagram.js)도 함께 넣는다. 없는 보드는 예전과 똑같이 묶인다
const diaFile = path.join(dir, 'diagrams.js'), diaData = fs.existsSync(diaFile) ? read(diaFile).trimEnd() : '';
const hasDia = !!diaData || /\bdiagrams["']?\s*[:=]/.test(data);
const diaHtml = (diaData ? `<script>\n/*@diagrams.js*/\n${guard(diaData)}\n</script>\n` : '') + (hasDia ? `<script>\n${guard(read(path.join(eng, 'diagram.js')))}\n</script>\n` : '');
// 글 표(texts: {en: 'board-text.en.js'}) — 폴더 안에 있으면 함께 넣는다. 인터넷 없이도 말이 바뀌고, unpack.mjs가 같은 이름으로 꺼낸다
const B = (() => { try { const w = {}; vm.runInNewContext(data, {window: w}); return w.BOARD || {}; } catch (e) { return {}; } })();
const texts = [...new Set(Object.values(Object(B.texts)).flat())].filter(t => /^[\w.-]+\.js$/.test(t) && fs.existsSync(path.join(dir, t)));
// 길잡이 물범 — 그림(seal-art.js)과 움직임(seal.js)을 돌지 않는 글(type="text/plain")로 넣는다. 엔진이 첫 화면을 그린 뒤 꺼내 쓴다. 보드에 guide: false가 있거나 엔진 폴더에 물범 파일이 없으면(옛 엔진) 넣지 않는다
const SEAL = ['seal-art.js', 'seal.js'];
const sealHtml = B.guide === false || !SEAL.every(f => fs.existsSync(path.join(eng, f))) ? '' : SEAL.map(f => `<script type="text/plain" data-file="engine/v1/${f}">\n${guard(read(path.join(eng, f)))}\n</script>\n`).join('');
const textHtml = texts.map(t => `<script>\n/*@${t}*/\n${guard(read(path.join(dir, t)).trimEnd())}\n</script>\n`).join('');
const html = `<!doctype html>
<html lang="${B.lang === 'en' ? 'en' : 'ko'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replace(/[<&]/g, '')}</title>
${head}<style>
${read(path.join(eng, 'board.css'))}
</style>
</head>
<body>
<script>
${guard(data)}
</script>
${textHtml}${diaHtml}${sealHtml}<script>
${guard(read(path.join(eng, 'board.js')))}
</script>
</body>
</html>
`;
fs.writeFileSync(out, html);
console.log(`묶음: ${out} (${(html.length / 1024).toFixed(0)}KB${imgN ? ` · 사진 ${imgN}장` : ''}${hasDia ? ' · 다이어그램 그리개' : ''}${texts.length ? ` · 글 표 ${texts.length}개` : ''}${sealHtml ? ' · 길잡이 물범' : ''}) — 엔진이 새로 나오면 다시 묶는다`);
