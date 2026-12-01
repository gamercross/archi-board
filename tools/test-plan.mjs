#!/usr/bin/env node
// 계획서 뽑기 시험 — 두 보드에서 계획서 · 분석서를 뽑아 항목 차례 · [아직] 칸 · 깨진 글이 없는지 보고,
// 저장소의 견본(docs/board/plan/)이 지금 보드에서 뽑은 것과 같은지 본다.
// 쓰는 법: node tools/test-plan.mjs            → 시험
//          node tools/test-plan.mjs --write    → 견본을 새로 쓴다 (보드나 plan.mjs를 고친 뒤)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plan = path.join(root, 'skills/archi-board/scripts/plan.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-plan-'));
const write = process.argv.includes('--write');
const SAMPLE = { plan: 'docs/board/plan/프로젝트관리계획서.md', req: 'docs/board/plan/요구사항분석서.md' };
const fails = [], bad = (b, t) => fails.push(`${b}: ${t}`);

// 과목 요구의 항목 차례 — 이 머리들이 이 차례로 다 나와야 한다
const HEADS = {
  plan: ['## 1. 서론', '### 1.1 ', '### 1.2 ', '### 1.3 ', '### 1.4 ', '### 1.5 ', '## 2. 개발 계획', '### 2.1 ', '### 2.2 ', '### 2.3 ', '#### 2.3.1 정적', '#### 2.3.2 동적', '#### 2.3.3 데이터',
    '### 2.4 ', '## 3. 팀 구성', '### 3.1 ', '### 3.2 ', '## 4. 품질 관리', '### 4.1 ', '### 4.2 ', '### 4.3 ', '## 5. 개발 환경', '### 5.1 ', '### 5.2 ', '### 5.3 ', '## 6. 산출물', '### 6.1 ', '### 6.2 ', '### 6.3 ',
    '## 7. 기타 사항', '### 7.1 ', '## 8. 참고문헌 및 부록'],
  req: ['## 1. 서론', '### 1.1 ', '### 1.2 ', '### 1.3 ', '## 2. 시스템 개요', '### 2.1 ', '#### 2.1.1 ', '#### 2.1.2 ', '### 2.2 ', '## 3. 요구사항 명세', '### 3.1 ', '### 3.2 ', '### 3.3 ',
    '## 4. 인터페이스 분석', '## 5. 제약사항', '## 6. 요구사항 추적표', '## 7. 참고문헌 및 부록']
};
// 보드에 사람 · 날짜 · 회의가 없으니 어느 보드에서든 [아직]으로 남아야 하는 항목
const ALWAYS = { plan: ['3.1 팀 구조', '3.2 역할 및 책임', '4.1 팀 미팅 계획', '5.1 하드웨어 환경', '6.2 산출물 작성일 및 담당자'], req: [] };
// 자기 보드에서 찾은 빈 칸 — 대응표가 일부 · 아직이라고 한 항목
const SELF = { plan: ['2.2 WBS', '7.1 리스크 관리'], req: ['4 인터페이스 분석'] };

function run(board, extra = []) {
  const p = path.join(tmp, 'p.md'), r = path.join(tmp, 'r.md');
  const log = execFileSync('node', [plan, path.join(root, board), '--plan', p, '--req', r, ...extra], { encoding: 'utf8' });
  return { plan: fs.readFileSync(p, 'utf8'), req: fs.readFileSync(r, 'utf8'), log };
}
const left = md => (md.split('**부록 2.')[1] || '').split('**부록 3.')[0].split('\n').filter(l => l.startsWith('- [ ] '));

for (const board of ['docs/board/board-data.js', 'examples/memo/board-data.js']) {
  const out = run(board);
  for (const k of ['plan', 'req']) {
    const md = out[k], name = `${board} ${k}`;
    let at = -1;
    HEADS[k].forEach(h => { const i = md.indexOf('\n' + h, at + 1); if (i < 0) bad(name, `머리가 없거나 차례가 다르다 — ${h}`); else at = i; });
    if (/undefined|\[object Object\]|NaN/.test(md)) bad(name, '깨진 글(undefined · [object Object] · NaN)이 있다');
    md.split('\n').filter(l => l.startsWith('|')).forEach(l => { if (!l.trimEnd().endsWith('|')) bad(name, `표 줄이 닫히지 않았다 — ${l.slice(0, 40)}`); });
    const yet = left(md);
    if ((md.match(/\*\*\[아직\]\*\* \S/g) || []).length < yet.length) bad(name, '부록 2의 칸 수가 본문의 [아직]보다 많다');
    [...ALWAYS[k], ...(board.startsWith('docs/') ? SELF[k] : [])].forEach(s => { if (!yet.some(l => l.startsWith(`- [ ] ${s}`))) bad(name, `[아직]으로 남아야 할 항목이 채워졌다 — ${s}`); });
    if (!out.log.includes(`아직 ${yet.length}칸`)) bad(name, '터미널의 칸 수가 문서와 다르다');
  }
  if (run(board).plan !== out.plan) bad(board, '같은 보드인데 뽑을 때마다 글이 다르다');
  const bare = run(board, ['--bare', '--date', '2026-12-06']).plan;
  if (bare.includes('> 보드:') || !bare.includes('| 초안 | 2026-12-06 |')) bad(board, '--bare · --date가 듣지 않는다');
  if (board.startsWith('docs/')) {
    if (!out.plan.includes('> 보드: 「답하는 칸 없음」')) bad(board, '대응표의 "답하는 칸 없음"을 읽지 못했다');
    for (const k of ['plan', 'req']) {
      const f = path.join(root, SAMPLE[k]);
      if (write) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, out[k]); }
      else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== out[k]) bad(board, `견본이 지금 보드와 다르다 — ${SAMPLE[k]} (node tools/test-plan.mjs --write 로 다시 쓴다)`);
    }
  }
  console.log(`${board}: 계획서 [아직] ${left(out.plan).length}칸 · 분석서 [아직] ${left(out.req).length}칸`);
}
fails.forEach(f => console.error('잘못 — ' + f));
console.log(fails.length ? `잘못 ${fails.length}개` : write ? '견본을 새로 썼다' : '계획서 뽑기 시험 통과');
process.exit(fails.length ? 1 : 0);
