#!/usr/bin/env node
// 있이 / 없이 시험(evals/)의 틀을 본다 — 모델은 부르지 않는다.
//   1. 본보기 프로젝트가 파일 열 개 안쪽이고, 그 프로젝트의 시험이 지나는지
//   2. 정답 표(evals/README.md)의 줄마다 그 파일에 그 글이 정말 있는지 · 관계없는 파일에는 없는지
//   3. 케이스마다 물음과 채점이 있고, 채점 글에 스킬만 아는 낱말이 없는지
// 쓰는 법: node tools/test-evals.mjs
import {readFileSync, readdirSync, statSync, existsSync} from 'node:fs';
import {join, relative, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const evals = join(root, 'evals');
const project = join(evals, 'fixture', 'bookshelf');
let bad = 0;
const fail = (msg) => { bad += 1; console.log('잘못 · ' + msg); };
const read = (p) => readFileSync(p, 'utf8');
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

// 1. 본보기 프로젝트
const files = walk(project).map((p) => relative(project, p).split('\\').join('/')).sort();
if (files.length > 10) fail(`본보기 프로젝트 파일이 ${files.length}개다 — 열 개 안쪽으로 둔다`);
// 시험 파일을 하나씩 넘긴다 — 폴더를 넘기면 Node 판에 따라 폴더를 파일처럼 돌리려다 멈춘다
const tests = files.filter((f) => /^test\/.*\.test\.js$/.test(f)).map((f) => join(project, f));
const ran = spawnSync(process.execPath, ['--test', ...tests], {encoding: 'utf8'});
if (ran.status !== 0) fail('본보기 프로젝트의 시험이 지나지 않는다\n' + ran.stdout + ran.stderr);

// 2. 정답 표 — evals/README.md의 「정답 표」 아래 표를 읽는다. 칸: 물음 | 파일 | 찾을 글 | 있어야 하나
const readme = read(join(evals, 'README.md'));
const rows = readme.split('\n')
  .filter((l) => /^\|\s*(①|②|③)/.test(l))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
if (rows.length < 12) fail(`정답 표에서 읽은 줄이 ${rows.length}개다 — 표 꼴이 바뀌었는지 본다`);
const unTick = (s) => s.replace(/^`|`$/g, '');
for (const [q, fileCell, needleCell, want] of rows) {
  const file = unTick(fileCell);
  const needle = unTick(needleCell);
  if (file !== '*' && !files.includes(file)) { fail(`정답 표 ${q}: 본보기 프로젝트에 ${file}이 없다`); continue; }
  const where = file === '*' ? files : [file];   // * = 파일 모두
  const has = where.some((f) => read(join(project, f)).includes(needle));
  if (want === '있다' && !has) fail(`정답 표 ${q}: ${file}에 「${needle}」이 없다`);
  if (want === '없다' && has) fail(`정답 표 ${q}: ${file}에 「${needle}」이 있다 — 없어야 한다`);
  if (want !== '있다' && want !== '없다') fail(`정답 표 ${q}: 넷째 칸은 「있다」나 「없다」다 (${want})`);
}

// 3. 케이스
const skillOnly = /board-data|check\.mjs|archimate|아키보드|archi-board|앞면|뒷면|객체 지도|데이터 지도|ab impact/i;
const types = new Set(['regex', 'tool_used', 'tool_order', 'file_exists', 'llm', 'baseline']);
const cases = readdirSync(evals).filter((n) => existsSync(join(evals, n, 'prompt.md')));
if (cases.length !== 3) fail(`케이스가 ${cases.length}개다 — 셋이어야 한다`);
for (const name of cases) {
  const dir = join(evals, name);
  const prompt = read(join(dir, 'prompt.md'));
  if (skillOnly.test(prompt.replace(/^---[\s\S]*?---/, ''))) fail(`${name}: 물음에 스킬만 아는 낱말이 있다`);
  if (!existsSync(join(dir, 'fixture.sh'))) fail(`${name}: fixture.sh가 없다`);
  const graders = existsSync(join(dir, 'graders')) ? readdirSync(join(dir, 'graders')).filter((n) => n.endsWith('.md')) : [];
  let scored = 0;
  let fired = 0;
  for (const g of graders) {
    const text = read(join(dir, 'graders', g));
    const type = (text.match(/^type:\s*(\S+)/m) || [])[1];
    if (!types.has(type)) fail(`${name}/${g}: type이 없거나 모르는 값이다 (${type})`);
    const isFired = type === 'tool_used' && /^tool:\s*Skill\s*$/m.test(text);
    if (isFired) { fired += 1; continue; }   // 「스킬이 불렸나」는 점수 밖 — 스킬 이름을 써도 된다
    scored += 1;
    if (/^arm:/m.test(text)) fail(`${name}/${g}: 점수에 드는 채점은 두 쪽에서 똑같이 센다 — arm을 적지 않는다`);
    if (skillOnly.test(text)) fail(`${name}/${g}: 채점 글에 스킬만 아는 낱말이 있다 — 스킬 편을 들게 된다`);
  }
  if (scored < 1) fail(`${name}: 점수에 드는 채점이 없다`);
  if (fired !== 1) fail(`${name}: 「스킬이 불렸나」 채점은 하나만 둔다 (${fired}개)`);
}

console.log(`본보기 프로젝트 파일 ${files.length} · 정답 표 ${rows.length}줄 · 케이스 ${cases.length} — 잘못 ${bad}`);
process.exit(bad ? 1 : 0);
