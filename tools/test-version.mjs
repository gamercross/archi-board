#!/usr/bin/env node
// 번호 하나 — 엔진 · 스킬 · ab · 플러그인이 같은 번호를 쓰는지, CHANGELOG.md에 그 판이 있는지 본다.
// 쓰는 법: node tools/test-version.mjs [--tag v1.9.0]     (--tag: 낼 때 꼬리표가 그 번호인지도 본다)
// 플러그인 번호는 ab의 확인값(ab-release.txt)과 함께 움직인다: plugin.json에 번호를 적으면 깐 사람은 그 번호가 바뀔 때까지 새 파일을 받지 않는다.
//   확인값보다 먼저 번호를 올리면 그 사람은 새 ab를 받을 길이 없다. 그래서 둘 다 새 번호이거나 둘 다 아직이어야 한다(차례는 rust/내는_법.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const fails = [], find = (f, re) => (re.exec(read(f)) || [])[1] || '(없음)';
const V = find('engine/v1/board.js', /^const VERSION = '([^']+)'/m);
const same = [
  ['engine/v1/board.js 머리', find('engine/v1/board.js', /^\/\*! archi-board engine v(\S+)/)],
  ['engine/v1/board.css 머리', find('engine/v1/board.css', /^\/\*! archi-board engine v(\S+)/)],
  ['engine/v1/diagram.js', find('engine/v1/diagram.js', /^const VERSION = '([^']+)'/m)],
  ['skills/archi-board/SKILL.md', find('skills/archi-board/SKILL.md', /^metadata:\n {2}version: "([^"]+)"/m)],
  ['rust/Cargo.toml', find('rust/Cargo.toml', /^version = "([^"]+)"/m)],
  ['rust/Cargo.lock', find('rust/Cargo.lock', /name = "ab"\nversion = "([^"]+)"/)],
];
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(V)) fails.push(`engine/v1/board.js의 VERSION이 번호 꼴이 아니다: ${V}`);
for (const [n, v] of same) if (v !== V) fails.push(`${n}: ${v} — 엔진은 ${V}`);

const plugin = JSON.parse(read('.claude-plugin/plugin.json')).version || '', rel = find('skills/archi-board/scripts/ab-release.txt', /^version\s+(\S+)/m), out = rel === `v${V}`;
if (plugin && plugin !== V) fails.push(`.claude-plugin/plugin.json: ${plugin} — 엔진은 ${V}`);
if (out && !plugin) fails.push(`ab-release.txt는 ${rel}인데 plugin.json에 version이 없다 — 같은 PR에서 "version": "${V}"를 적는다`);
if (plugin && !out) fails.push(`plugin.json은 ${plugin}인데 ab-release.txt는 아직 ${rel} — 확인값을 적는 PR에서 함께 올린다`);

const heads = [...read('CHANGELOG.md').matchAll(/^## (.+)$/gm)].map(m => m[1]);
if (heads[0] !== '다음 판') fails.push(`CHANGELOG.md의 맨 위 칸이 「다음 판」이 아니다: ${heads[0]}`);
if (!heads.some(h => h.split(' ')[0] === V)) fails.push(`CHANGELOG.md에 ${V} 칸이 없다`);
const t = process.argv.indexOf('--tag'); if (t > 0) {
  if (process.argv[t + 1] !== `v${V}`) fails.push(`꼬리표 ${process.argv[t + 1]} — v${V}여야 한다`);
  if (heads.some(h => h.startsWith(`${V} `) && /아직/.test(h))) fails.push(`CHANGELOG.md의 ${V} 칸에 낸 날짜를 적는다`);
}
if (fails.length) { console.error(fails.map(f => '다름 · ' + f).join('\n')); process.exit(1); }
console.log(`번호 하나 — ${V} (자리 ${same.length + 1}곳) · 플러그인과 확인값은 ${out ? '함께 올라감' : `아직 ${rel}, 낸 뒤 확인값 PR에서 함께 올린다`}`);
