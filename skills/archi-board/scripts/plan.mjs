#!/usr/bin/env node
// archi-board 계획서 뽑기 — board-data.js를 읽어 프로젝트 관리 계획서 · 요구사항 분석서 초안(마크다운)을 쓴다. 브라우저 없이 돈다.
// 쓰는 법: node plan.mjs <board-data.js> [--plan 계획서.md] [--req 분석서.md] [--shots 사진 폴더] [--html] [--date 2026-12-06] [--bare] [--ab ab 길]
//   --plan  프로젝트 관리 계획서 (서론 · 개발 계획 · 팀 · 품질 · 환경 · 산출물 · 리스크)
//   --req   요구사항 분석서 (행위자 · 유즈케이스 · 정적 · CRC · 동적 · 인터페이스 · 제약 · 추적표)
//   --date  문서 머리에 적을 날짜. 없으면 [아직]으로 둔다 — 같은 보드면 늘 같은 글이 나온다.
//   --bare  "보드: …" 줄(어느 칸에서 읽었나)을 뺀다.
//   --html  마크다운 옆에 같은 이름의 .html(A4 인쇄용)도 쓴다 — 브라우저로 열어 PDF로 인쇄한다.
//   --shots 창 사진 폴더(<창 id>.png — shots.mjs가 찍는다). 사진이 있는 창은 [그림] 줄 대신 그림으로 들어간다.
//   --ab    요구 번호를 읽을 ab 실행 파일 — 없으면 ~/.archi-board/bin/ab, 저장소의 rust/target/release/ab. 추적표의 그림 · 순서도 칸과 그림 아래 번호를 ab req의 번호 표에서 쓴다
// 보드에 없는 칸은 지어내지 않고 **[아직]**으로 남긴다. 남은 칸은 문서 끝과 터미널에 모아 보여 준다. 규칙: references/plan.md
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const [dataFile, ...rest] = process.argv.slice(2);
const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : null; };
const outPlan = opt('--plan'), outReq = opt('--req'), date = opt('--date'), bare = rest.includes('--bare'), shots = opt('--shots'), html = rest.includes('--html');
if (!dataFile || dataFile.startsWith('--') || (!outPlan && !outReq)) { console.error('쓰는 법: node plan.mjs <board-data.js> [--plan 계획서.md] [--req 분석서.md] [--shots 사진 폴더] [--html] [--date 날짜] [--bare] [--ab ab 길]'); process.exit(2); }

// 엔진의 종류 표를 그대로 읽는다 — 표가 바뀌어도 이 파일을 고치지 않게 (check.mjs와 같은 길)
const eng = fs.readFileSync(opt('--engine') || path.resolve(here, '../../../engine/v1/board.js'), 'utf8');
const mm = eng.match(/\/\*MODEL-START\*\/([\s\S]*?)\/\*MODEL-END\*\//);
if (!mm) { console.error('엔진에서 MODEL 표를 찾지 못했다'); process.exit(2); }
const M = vm.runInNewContext(mm[1] + "\n;({TYPES, TST: typeof TST === 'undefined' ? {} : TST, RVER: typeof RVER === 'undefined' ? {} : RVER})");
const win = {};
try { vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), { window: win }, { filename: dataFile }); }
catch (e) { console.error('board-data.js를 실행하지 못했다:', e.message); process.exit(1); }
// 같은 폴더의 diagrams.js — 그림 이름만 쓴다(엔진이 불러오는 차례와 같이 board-data.js 다음에)
const diaFile = path.join(path.dirname(dataFile), 'diagrams.js');
if (win.BOARD && fs.existsSync(diaFile)) { try { vm.runInNewContext(fs.readFileSync(diaFile, 'utf8'), { window: win }, { filename: diaFile }); } catch { /* 읽지 못하면 그림 id로 쓴다 */ } }
const B = win.BOARD;
if (!B) { console.error('window.BOARD가 없다'); process.exit(1); }

/* ───────── 보드 읽기 ───────── */
const arr = v => (Array.isArray(v) ? v : []);
const all = arr(B.elements).map(x => Array.isArray(x) ? { f: x[0], id: x[1], t: x[2], n: x[3], d: x[4], s: x[5], c: x[6], ...(x[7] || {}) } : x);
const rels = arr(B.relations).map(r => Array.isArray(r) ? { a: r[0], b: r[1], k: r[2] } : r);
const frames = arr(B.frames), frame = id => frames.find(f => f.id === id);
const byId = Object.fromEntries(all.map(e => [e.id, e]));
const OM = B.objectMap || {}, objs = OM.objects || {}, DM = B.dataMap || {}, lanes = B.lanes || {};
const dataById = Object.fromEntries(arr(DM.data).map(d => [d.id, d]));
const nameOf = id => (byId[id] && byId[id].n) || (objs[id] && objs[id].name) || (dataById[id] && dataById[id].n) || (lanes[id] && lanes[id][0]) || (id == null ? '사람' : String(id));
const strip = s => String(s == null ? '' : s).replace(/^\d+\.\s*/, '');
const uniq = (list, key = e => e.n) => { const s = new Set(); return list.filter(e => { const k = key(e); if (s.has(k)) return false; s.add(k); return true; }); };
const say = e => e.d || e.sub || '';
const WORD = { done: '있음', part: '일부', todo: '아직', cand: '후보', gone: '뺌' };
const nm = e => e.n + ({ part: ' (일부만 됨)', todo: ' (아직 안 지음)', cand: ' (후보)', gone: ' (뺌)' }[e.s] || '');   // 다 된 것이 아니면 이름 옆에 밝힌다

// 과목 요구 대응표 — 요구 상자의 no가 '계획서 2.2 · 2.4' · '분석서 4' 꼴이면 그 항목의 상태와 답하는 칸으로 읽는다
const secNums = s => String(s).split(/[·,]/).flatMap(p => {
  const m = p.trim().match(/^(\d+)(?:\.(\d+))?\s*(?:[~\-–]\s*(\d+)(?:\.(\d+))?)?$/); if (!m) return [];
  if (m[2] && m[3] === m[1] && m[4]) return Array.from({ length: +m[4] - +m[2] + 1 }, (_, i) => `${m[1]}.${+m[2] + i}`);
  return [m[2] ? `${m[1]}.${m[2]}` : m[1], ...(m[3] ? [m[4] ? `${m[3]}.${m[4]}` : m[3]] : [])];
});
const course = { 계획서: {}, 분석서: {} }, courseReqs = { 계획서: [], 분석서: [] }, courseFrames = new Set();
all.filter(e => e.t === 'requirement' && e.no).forEach(e => {
  const m = String(e.no).match(/^\s*(계획서|분석서)\s*(.+)$/); if (!m) return;
  courseFrames.add(e.f);
  const ans = rels.filter(r => r.k === 'realization' && r.b === e.id).map(r => byId[r.a]).filter(Boolean);
  const same = all.find(x => x.f === e.f && x.t !== 'requirement' && x.row != null && x.row === e.row);   // 선이 없으면 같은 줄의 칸
  const c = { req: e, ans: ans.length ? ans : (same ? [same] : []) };
  courseReqs[m[1]].push(c);
  secNums(m[2]).forEach(n => { course[m[1]][n] = c; });
});
// 대응표 창의 상자와 '읽는 법 · 범례' 틀(과 그 안의 상자)은 내용으로 읽지 않는다
const legendIds = new Set(all.filter(e => /^(읽는 법|범례)$/.test(String(e.n).trim())).flatMap(e => [e.id, ...arr(e.kids)]));
// 설계 지도(map) 창은 다른 칸을 다시 모은 그림이다 — 요구 상자만 읽고, 분석 · 설계 칸은 원래 칸(객체 · 데이터 · 순서도)에서 읽는다
const mapFrames = new Set(frames.filter(f => f.map).map(f => f.id));
const els = all.filter(e => !courseFrames.has(e.f) && !legendIds.has(e.id) && (!mapFrames.has(e.f) || e.t === 'requirement'));
const frameOf = id => frame(id) || (byId[id] && frame(byId[id].f)) || (objs[id] && frames.find(f => f.layout === 'objects')) || null;

/* ───────── 문서 쓰는 틀 ───────── */
const cell = v => String(v == null || v === '' ? '—' : v).replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
const table = (head, rows) => rows.length ? ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map(r => '| ' + r.map(cell).join(' | ') + ' |'), ''] : [];
const YET = '**[아직]**';
// 창 사진 — --shots 폴더에 <창 id>.png(webp · jpg)가 있으면 그 그림을 문서에 넣는다. 길은 문서가 놓이는 폴더에서 본 길로 쓴다
const shotOf = id => shots ? ['png', 'webp', 'jpg', 'jpeg'].map(x => path.join(shots, `${id}.${x}`)).find(p => fs.existsSync(p)) : null;
function mkDoc(kind, docName, outFile) {
  const out = [], left = [], pics = []; let cur = '', skip = false, figs = 0;
  const relTo = p => encodeURI(path.relative(path.dirname(path.resolve(outFile)), path.resolve(p)).split(path.sep).join('/'));
  const D = {
    kind, out, left, pics, figs: () => figs,
    look(no) { const m = course[kind]; for (let p = String(no).split('.'); p.length; p.pop()) if (m[p.join('.')]) return m[p.join('.')]; return null; },   // 그 항목, 없으면 윗항목
    seeFrame(no) { const c = D.look(no), a = c && c.ans.find(x => x.see); return a ? frameOf(a.see) : null; },
    h(no, title) {
      cur = no ? `${no} ${title}` : title;
      out.push('', `${'#'.repeat(!no || !String(no).includes('.') ? 2 : String(no).split('.').length + 1)} ${no ? (String(no).includes('.') ? no : no + '.') + ' ' : ''}${title}`, '');
      const c = no ? course[kind][no] : null;
      if (c && !bare) out.push(`> 보드: ${c.ans.map(a => { const f = a.see && frameOf(a.see); return `「${a.n}」${f ? ` → 「${f.title}」 창` : ''}${a.sub ? ` (${a.sub})` : ''}`; }).join(' · ') || '답하는 칸 없음'} · 대응표: ${WORD[c.req.s] || '—'}`, '');
      // 대응표가 "답하는 칸 없음"(todo)이라고 한 항목은 읽지 않는다 — 다음 머리까지 [아직] 한 줄만 남긴다
      const up = no && D.look(no); skip = false;
      if (up && up.req.s === 'todo') { out.push(D.yet(`${title} — 보드에 답하는 칸이 없다`), ''); skip = true; }
    },
    p(...lines) { if (!skip) out.push(...lines.flat()); },
    yet(what) { if (skip) return ''; left.push([cur, what]); return `${YET} ${what}`; },
    pic(f, what) {
      if (!f || skip) return;
      const img = shotOf(f.id), nos = nosOf(f.id), tag = nos.length ? ` (${nos.join(' · ')})` : '';   // 그림 아래 요구 번호
      if (img) { figs++; out.push(`![${f.title}](${relTo(img)})`, '', `*그림 ${figs}. 보드의 「${f.title}」 창${what ? ` — ${what}` : ''}${tag}*`, ''); return; }
      if (!pics.some(p => p[0] === cur && p[1] === f.title)) pics.push([cur, f.title, f.id]);
      const inner = [what, nos.join(' · ')].filter(Boolean).join(' — ');
      out.push(`**[그림]** 보드의 「${f.title}」 창${inner ? ` (${inner})` : ''} — 찍어서 여기에 붙인다.`, '');
    },
    head() {
      out.push(`# ${B.title || 'archi-board'} — ${docName}`, '',
        `> archi-board 보드(board-data.js)에서 뽑은 초안이다. 보드에 없는 칸은 지어내지 않고 ${YET}으로 남겼다 — 그 칸은 사람이 채운다.${bare ? '' : ' 채운 뒤에는 이 줄과 "보드:" 줄, 끝의 "아직 남은 칸"을 지운다.'}`, '');
      cur = '문서 머리'; skip = false;
      out.push(...table(['판', '날짜', '바꾼 것', '쓴 사람'], [['초안', date || D.yet('날짜'), '보드에서 뽑음', D.yet('쓴 사람 · 팀 이름')]]));
    },
    tail(no) {
      D.h(no, '참고문헌 및 부록');
      const list = courseReqs[kind];
      out.push('**부록 1. 이 문서가 읽은 보드 칸**', '');
      if (list.length) out.push(...table(['항목', '보드 칸', '상태'], list.map(c => [`${c.req.no} ${c.req.n}`, c.ans.map(a => a.n + (a.see && frameOf(a.see) ? ` → 「${frameOf(a.see).title}」` : '')).join(' · ') || '답하는 칸 없음', WORD[c.req.s] || '—'])));
      else out.push(...table(['보드 창', '한 줄'], frames.filter(f => !courseFrames.has(f.id)).map(f => [f.title, f.sub || ''])));
      out.push('**부록 2. 아직 남은 칸 — 사람이 채울 것**', '');
      out.push(...(left.length ? left.map(([s, w]) => `- [ ] ${s} — ${w}`) : ['- 없음']), '');
      if (pics.length) out.push('**부록 3. 붙일 그림**', '', ...pics.map(([s, t]) => `- [ ] ${s} — 「${t}」 창`), '');
    },
    text() { return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'; }
  };
  return D;
}

/* ───────── 여러 항목이 함께 쓰는 읽기 ───────── */
// 차례: 시작 사건에서 '다음으로 이어진다' 선을 따라가고, 틀(kids)은 안의 단계로 펼친다
function procLines(fid) {
  const its = els.filter(e => e.f === fid), ids = new Set(its.map(e => e.id)), out = [], seen = new Set();
  const kidIds = new Set(its.flatMap(e => arr(e.kids))), isChain = e => arr(e.kids).length && e.chain !== false;
  const next = {}, hasIn = new Set();
  const STEP = ['bevent', 'bprocess', 'assessment', 'course'], isStep = id => ids.has(id) && STEP.includes(byId[id].t);   // 하는 일의 차례만 — 부품 사이 선은 따라가지 않는다
  rels.filter(r => (r.k === 'triggering' || r.k === 'flow') && isStep(r.a) && isStep(r.b)).forEach(r => { (next[r.a] = next[r.a] || []).push(r.b); hasIn.add(r.b); });
  const line = e => `${strip(e.n)}${say(e) ? ` — ${say(e)}` : ''}`;
  const expand = e => isChain(e) ? e.kids.map(k => byId[k]).filter(Boolean) : [e];
  const isStart = e => next[e.id] && !kidIds.has(e.id) && (e.t === 'bevent' || !hasIn.has(e.id));
  its.filter(isStart).forEach(st => {
    const order = [], q = [st.id], got = new Set([st.id]);
    while (q.length) {
      const e = byId[q.shift()]; order.push(e);
      if (e !== st && isStart(e)) continue;   // 다른 길의 시작 — 그 길은 따로 쓴다
      arr(next[e.id]).forEach(n => { if (!got.has(n)) { got.add(n); q.push(n); } });
    }
    order.forEach(e => seen.add(e.id));
    out.push(`- **시작: ${strip(st.n)}**${say(st) ? ` (${say(st)})` : ''}`, ...order.slice(1).flatMap(e => isStart(e) ? [{ go: e }] : expand(e)).map((e, i) => `  ${i + 1}. ${e.go ? `「${strip(e.go.n)}」 길로 넘어간다` : line(e)}`));
  });
  its.filter(e => isChain(e) && !seen.has(e.id)).forEach(b => out.push(`- **${strip(b.n)}**`, ...expand(b).map((e, i) => `  ${i + 1}. ${line(e)}`)));
  return out;
}
const glossary = D => {
  const rows = [...Object.values(objs).map(o => [o.name, o.what || o.one]), ...arr(DM.data).map(d => [d.n, d.one])].filter(r => r[0] && r[1]);
  return rows.length
    ? [...table(['용어', '설명'], uniq(rows, r => r[0])), D.yet('약어와 과목 용어 — 보드에는 용어 칸이 따로 없어 부품 · 데이터 이름만 모았다'), '']
    : [D.yet('용어 — 보드에 객체 지도 · 데이터 지도가 없어 모을 이름이 없다'), ''];
};
const refDocs = D => {
  const files = uniq([...Object.values(objs).flatMap(o => arr(o.files)), ...els.map(e => e.c)].filter(f => /\.(md|pdf|docx?|hwpx?|txt)$/i.test(String(f || ''))), f => f);
  return [`- ${path.basename(dataFile)} — 이 문서를 뽑은 보드 내용 파일`, ...files.map(f => `- ${f}`), ...(files.length ? [] : [D.yet('참조 문서 — 보드가 근거로 든 문서 파일이 없다')]), ''];
};
const usecases = arr(B.usecases).map((u, i) => ({ ...u, t: strip(u.t || u.s), no: `U_${String(i + 1).padStart(2, '0')}` }));
const laneName = k => (lanes[k] && lanes[k][0]) || nameOf(k);
const stepText = st => { const [a, b, t, , o = {}] = st; return a === b ? `${laneName(a)}: ${t} (안에서)` : `${laneName(a)} → ${laneName(b)}: ${t}${o.r ? ' (답)' : ''}`; };
const actorOf = u => { const w = u.story && u.story.who; return w ? nameOf(w) : laneName(arr(u.lanes)[0] || (arr(u.steps)[0] || [])[0]); };
const funcReqs = els.filter(e => e.t === 'requirement' && e.kind !== 'nonfunc');

/* ───────── 요구 번호 — ab req의 번호 표를 읽는다 ───────── */
// 번호가 어디에 닿는지(순서도 → 그림, realization → 순서도 같은 이어받기)는 ab req(rust/src/req.rs) 한 곳에만 둔다.
// 여기서는 그 표를 읽어 분석서 추적표의 그림 · 순서도 칸과 그림 아래 번호로 옮기기만 한다.
// ab는 --ab, ~/.archi-board/bin/ab, 저장소의 rust/target/release/ab 차례로 찾는다. PATH는 보지 않는다(맥의 /usr/sbin/ab는 다른 도구다).
const trace = (() => {
  const exe = process.platform === 'win32' ? '.exe' : '';
  const home = process.env.HOME || process.env.USERPROFILE || '';
  const cands = opt('--ab') ? [opt('--ab')] : [home && path.join(home, '.archi-board', 'bin', 'ab' + exe), path.resolve(here, '../../../rust/target/release/ab' + exe)].filter(Boolean);
  const bin = cands.find(p => fs.existsSync(p));
  if (!bin) return { why: 'ab가 없다' };
  const r = spawnSync(bin, ['req', path.resolve(dataFile)], { encoding: 'utf8' });
  const L = String(r.stdout || '').split('\n'), hi = L.findIndex(l => l.startsWith('| 번호 |'));
  if (hi < 0) return { why: `${bin}가 번호 표를 내지 않았다(req를 모르는 옛 판일 수 있다)`, bin };
  const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
  const head = cells(L[hi]), list = c => (c === '—' ? [] : c.split(' · ').map(s => s.replace(/\(놓이는 곳\)$/, '')));
  const rows = [];
  for (let i = hi + 2; i < L.length && L[i].startsWith('|'); i++) {
    const c = Object.fromEntries(cells(L[i]).map((v, k) => [head[k], v]));
    rows.push({ no: c['번호'], boxes: list(c['채우는 상자']), dias: list(c['그림']), ucs: list(c['순서도']), objs: list(c['객체']), data: list(c['데이터']), work: list(c['일']) });
  }
  return { bin, rows, byNo: Object.fromEntries(rows.map(r => [r.no, r])) };
})();
// 그림 칸 — 보드 옆 diagrams.js와 그리개의 종류 이름(engine/v1/diagram.js)으로 쓴다.
// 같은 것에서 나온 그림은 한데 묶고 무엇에서 나왔는지를 이 문서의 번호로 단다: "시퀀스 · 액티비티 (U_03) · 요구 (FR-1)"
const diaCell = (() => {
  const dias = B.diagrams || {}, dgFile = path.resolve(here, '../../../engine/v1/diagram.js');
  let types = {};
  try { const w2 = {}; new Function('window', fs.readFileSync(dgFile, 'utf8'))(w2); types = w2.ArchiDiagram.text.ko.types || {}; } catch { /* 그리개가 없으면 종류 이름 없이 */ }
  const get = id => (Array.isArray(dias) ? dias.find(x => x && x.id === id) : dias[id]);
  const from = (d, depth = 0) => {   // 그림이 나온 곳 — 순서도면 U_NN, 번호 있는 요구면 그 번호, 다른 그림이면 그 그림이 나온 곳
    if (d.t) return strip(d.t);
    const of = typeof d.of === 'string' ? d.of : null; if (!of) return '';
    const u = usecases.find(x => x.id === of); if (u) return u.no;
    if (get(of) && depth < 4) return from(get(of), depth + 1);
    return byId[of] ? (byId[of].no || byId[of].n) : of;
  };
  return ids => {
    const groups = new Map();
    ids.forEach(id => { const d = get(id), k = d ? from(d) : id, w = d ? String((types[d.type] || [d.type])[0]).replace(/ 다이어그램$/, '') : '';
      groups.set(k, [...(groups.get(k) || []), w].filter(Boolean)); });
    return [...groups].map(([k, ws]) => ws.length ? `${uniq(ws, x => x).join(' · ')} (${k})` : k).join(' · ');
  };
})();
// 그림(창) 하나에 닿는 번호 — 번호 표의 곳(상자 · 그림 · 순서도 · 객체 · 데이터 · 일)이 그 창에 놓였으면 닿는다
const placeFrames = r => {
  const fs_ = new Set(), add = f => f && fs_.add(f);
  const elF = id => (byId[id] && byId[id].f) || (arr(B.cards).find(c => c.id === id) || {}).f;
  r.boxes.forEach(id => add(elF(id))); r.work.forEach(id => add(elF(id)));
  r.ucs.forEach(id => add((arr(B.usecases).find(u => u.id === id) || {}).f));
  r.dias.forEach(id => { all.filter(e => e.rep && e.rep.dia === id).forEach(e => add(e.f)); arr(B.cards).filter(c => c.dia === id).forEach(c => add(c.f)); });
  if (r.objs.length) add((frames.find(f => f.layout === 'objects') || {}).id);
  if (r.data.length) add((frames.find(f => f.layout === 'datamap') || {}).id);
  return fs_;
};
const nosOf = fid => trace.rows ? trace.rows.filter(r => placeFrames(r).has(fid)).map(r => r.no) : [];
const rules = () => uniq([...els.filter(e => ['principle', 'constraint', 'course'].includes(e.t)), ...els.filter(e => e.t === 'requirement' && e.kind === 'nonfunc')]);

/* ───────── 프로젝트 관리 계획서 ───────── */
function plan(outFile) {
  const D = mkDoc('계획서', '프로젝트 관리 계획서', outFile), T = B.title || '이 프로젝트';
  D.head();

  D.h(1, '서론');
  D.h('1.1', '문서의 목적 및 범위');
  D.p(`이 문서는 「${T}」 프로젝트의 계획을 한곳에 적어, 일하는 동안 기준으로 삼으려고 쓴다. 다루는 범위는 다음과 같다.`, '',
    '1. 프로젝트 개요와 목표', '2. 개발 계획 — 절차 · 일의 나눔 · 내용(정적 · 동적 · 데이터 흐름) · 일정', '3. 팀 구성과 역할', '4. 품질 관리 — 회의 · 변경 · 산출물', '5. 개발 환경', '6. 산출물', '7. 리스크', '');

  D.h('1.2', '프로젝트 개요');
  const ov = D.seeFrame('1.2') || frames.find(f => f.layout === 'view');
  D.h('1.2.1', '프로젝트 정의');
  D.p(`**${T}**${B.sub ? ` — ${B.sub}` : ''}`, '');
  const users = uniq(els.filter(e => ov && e.f === ov.id && ['bactor', 'brole', 'stakeholder'].includes(e.t)));
  if (users.length) D.p('누가 쓰나:', '', ...users.map(e => `- ${e.n}${say(e) ? ` — ${say(e)}` : ''}`), '');
  D.pic(ov, '한 장 그림');
  D.h('1.2.2', '주요 기능 설명');
  if (funcReqs.length) D.p(table(['ID', '기능', '설명'], funcReqs.map(e => [e.no || e.id, e.n, e.d || e.accept])));
  else if (usecases.length) D.p(table(['ID', '기능', '설명'], usecases.map(u => [u.no, u.t + (u.prop ? ' (아직 없는 기능)' : ''), u.d])));
  else D.p(D.yet('주요 기능 — 보드에 요구 상자도 유즈케이스도 없다'), '');

  D.h('1.3', '프로젝트 목표');
  const goals = uniq(els.filter(e => ['goal', 'outcome'].includes(e.t))), prins = uniq(els.filter(e => e.t === 'principle'));
  if (goals.length) D.p(...goals.map(e => `- **${e.n}**${say(e) ? ` — ${say(e)}` : ''}`), '');
  else D.p(D.yet('목표 — 보드에 목표 상자가 없다'), '');
  if (prins.length) D.p('지키는 원칙:', '', ...prins.map(e => `- ${e.n}${say(e) ? ` — ${say(e)}` : ''}`), '');

  D.h('1.4', '용어 정의'); D.p(glossary(D));
  D.h('1.5', '참조 문서'); D.p(refDocs(D));

  D.h(2, '개발 계획');
  D.h('2.1', '개발 절차 모형');
  const ring = frames.find(f => f.layout === 'ring' && arr(f.ring).length), pf = D.seeFrame('2.1');
  const firstChain = pf || frames.find(f => f.layout === 'view' && els.some(e => e.f === f.id && arr(e.kids).length && e.chain !== false));
  let had = false;
  if (ring) {
    had = true;
    D.p(`보드의 「${ring.title}」 그림대로, 아래 ${ring.ring.length}단계를 한 바퀴로 되풀이한다.`, '', ...ring.ring.map(id => byId[id]).filter(Boolean).map((e, i) => `${i + 1}. **${strip(e.n)}**${e.d ? ` — ${e.d}` : ''}`), '');
    D.pic(ring, '순환 고리');
  }
  const pl = firstChain ? procLines(firstChain.id) : [];
  if (pl.length) { had = true; D.p(`「${firstChain.title}」의 차례:`, '', ...pl, ''); D.pic(firstChain, '차례 그림'); }
  D.p(had ? D.yet('절차 모형의 이름(폭포수 · 반복 · 애자일 등)과 고른 까닭 — 보드에는 차례만 있다') : D.yet('개발 절차 — 보드에 순환 고리도 차례 그림도 없다'), '');

  D.h('2.2', 'WBS(Work Breakdown Structure)');
  const tf = frames.find(f => f.layout === 'time'), tEls = tf ? els.filter(e => e.f === tf.id) : [];
  const plats = tEls.filter(e => e.t === 'plateau').sort((a, b) => a.col - b.col), wps = tEls.filter(e => e.t === 'wp');
  if (wps.length) {
    D.p(`- **${T}**`, ...plats.flatMap((p, i) => [`  - ${i + 1}. ${p.n}`, ...wps.filter(w => w.col === p.col).map((w, j) => `    - ${i + 1}.${j + 1} ${w.n}`)]), '');
    D.p(D.yet('일을 더 잘게 쪼갠 나무(WBS 그림) — 보드에는 시기 › 일 두 단계만 있다'), '');
  } else D.p(D.yet('WBS — 보드에 만드는 순서(time) 창이 없다'), '');

  D.h('2.3', '개발 내용');
  D.h('2.3.1', '정적 모델 — 무엇으로 이루어지나');
  const of = frames.find(f => f.layout === 'objects');
  const packs = arr(OM.packages).flatMap(p => arr(p.ids).filter(id => objs[id]).map(id => [p.n, objs[id].name, objs[id].one]));
  const comps = uniq(els.filter(e => ['acomp', 'node', 'syssw'].includes(e.t)));
  if (packs.length) { D.p(table(['묶음', '부품', '맡은 일'], packs)); D.pic(of, '객체 지도'); }
  else if (comps.length) D.p(table(['부품', '종류', '설명'], comps.map(e => [nm(e), M.TYPES[e.t][0], say(e)])));
  else D.p(D.yet('정적 모델 — 보드에 객체 지도도 부품 상자도 없다'), '');
  D.h('2.3.2', '동적 모델 — 어떤 차례로 도나');
  if (usecases.length) {
    D.p(table(['ID', '유즈케이스', '누가', '지나는 곳', '칸'], usecases.map(u => [u.no, u.t + (u.prop ? ' (아직 없는 기능)' : ''), actorOf(u), arr(u.lanes).map(laneName).join(' → '), arr(u.steps).length])));
    usecases.forEach(u => D.p(`- **${u.no} ${u.s || u.t}**: ${arr(u.steps).filter(s => !(s[4] && (s[4].r || s[4].alt))).map(s => s[2]).join(' → ')}`));
    D.p('');
    uniq(usecases.map(u => frame(u.f)).filter(Boolean), f => f.id).forEach(f => D.pic(f, '아래쪽 순서도'));
  } else D.p(D.yet('동적 모델 — 보드에 유즈케이스 순서도가 없다'), '');
  D.h('2.3.3', '데이터가 움직이는 길');
  const df = frames.find(f => f.layout === 'datamap'), moves = rels.filter(r => (r.k === 'flow' || r.k === 'access') && els.some(e => e.id === r.a) && els.some(e => e.id === r.b));
  if (arr(DM.flow).length) D.p('한 줄 흐름:', '', ...DM.flow.map((s, i) => `${i + 1}. **${nameOf(s.o)}** — ${s.t}${s.d ? `: ${s.d}` : ''}${arr(s.dm).length ? ` (닿는 데이터: ${s.dm.map(nameOf).join(' · ')})` : ''}`), '');
  if (arr(DM.data).length) {
    const who = l => arr(l).map(x => nameOf(x[0])).join(' · ');
    D.p(table(['데이터', '놓이는 곳', '쓰는 쪽', '읽는 쪽'], DM.data.map(d => [d.n, (arr(DM.stores).find(s => s.id === d.st) || {}).n, who(d.w), who(d.r)])));
    D.pic(df, '데이터 지도');
  }
  if (moves.length) {
    D.p('그림에 그린 길(넘겨준다 · 읽고 쓴다):', '', ...table(['보내는 쪽', '받는 쪽', '무엇', '그림'], moves.map(r => [byId[r.a].n, byId[r.b].n, r.k === 'flow' ? '넘겨준다' : '읽고 쓴다', (frame(byId[r.a].f) || {}).title])));
    const cnt = {}; moves.forEach(r => { cnt[byId[r.a].f] = (cnt[byId[r.a].f] || 0) + 1; });
    D.pic(frame(Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]), '길이 가장 많이 그려진 그림');
  }
  if (!arr(DM.flow).length && !arr(DM.data).length && !moves.length) D.p(D.yet('데이터 흐름 — 보드에 데이터 지도도 넘겨주는 선도 없다'), '');

  D.h('2.4', '개발 일정');
  if (wps.length) {
    const st = w => (M.TST.wp || {})[w.s] || WORD[w.s] || '—', noWhen = wps.filter(w => !w.when).length;
    D.p(table(['일', '맡은 쪽', '때', ...plats.map(p => p.n), '상태'], wps.map(w => [w.n, w.who, w.when || YET, ...plats.map(p => (p.col >= w.col && p.col < w.col + (w.span || 1) ? '■' : ' ')), st(w)])));
    if (noWhen) D.p(D.yet(`때가 비어 있는 일 ${noWhen}개`), '');
    D.pic(tf, '간트');
  } else D.p(D.yet('개발 일정 — 보드에 만드는 순서(time) 창이 없다'), '');

  D.h(3, '팀 구성');
  D.h('3.1', '팀 구조');
  D.p(D.yet('팀 구조(수평 · 팀장 중심 등) — 보드에는 사람과 팀을 적지 않는다'), '');
  D.h('3.2', '역할 및 책임');
  const whos = uniq(wps.filter(w => w.who), w => w.who).map(w => [YET, w.who, wps.filter(x => x.who === w.who).map(x => x.n).join(' · ')]);
  const roles = uniq(els.filter(e => e.t === 'brole')).map(e => [YET, e.n, say(e)]);
  if (whos.length || roles.length) D.p(table(['이름', '역할', '책임'], [...whos, ...roles]), D.yet('역할마다 사람 이름 — 보드에는 이름을 쓰지 않는다'), '');
  else D.p(D.yet('역할과 책임 — 보드에 맡은 쪽(who)도 역할 상자도 없다'), '');

  D.h(4, '품질 관리');
  D.h('4.1', '팀 미팅 계획');
  D.p(D.yet('팀 미팅 계획(회의마다 언제 · 누가 모여 · 무엇을 정하나) — 보드에 답하는 칸이 없다'), '');
  D.h('4.2', '변경 사항 관리 방법');
  {
    const ch = els.filter(e => typeof e.ch === 'string'), cf = D.seeFrame('4.2'), cl = cf ? procLines(cf.id) : [];
    D.p('- 바뀐 곳은 보드의 그 상자에 "바뀐 날 · 무엇"을 적어 표시로 남긴다.', '- 요구가 바뀌면 보드에서 그 요구 상자의 "이 요구가 바뀌면"으로 다시 볼 상자 · 데이터 · 순서도 · 시험을 모은다.', '');
    D.p(ch.length ? ['지금 보드에 남은 바뀜 표시:', '', ...ch.map(e => `- ${e.n} — ${e.ch}`), ''] : ['지금 보드에 바뀜 표시가 붙은 상자는 없다.', '']);
    if (cl.length) { D.p(`「${cf.title}」의 절차:`, '', ...cl, ''); D.pic(cf, '절차 그림'); }
    D.p(D.yet('바꿈을 누가 정하고 승인하는지 — 보드에는 절차와 표시만 있다'), '');
  }
  D.h('4.3', '산출물 관리 방법');
  {
    if (arr(DM.stores).length) D.p('놓아 두는 곳:', '', ...table(['곳', '얼마나 남나', '설명'], DM.stores.map(s => [s.n, s.life, s.d])));
    const named = arr(DM.data).filter(d => d.k);
    if (named.length) D.p('지금 쓰는 이름:', '', ...table(['산출물', '이름 · 열쇠'], named.map(d => [d.n, d.k])));
    D.p(D.yet(`이름 붙이는 규칙 · 버전 관리 방법과 담당자${arr(DM.stores).length ? ' — 보드에는 놓이는 곳과 지금 이름만 있다' : ' · 놓아 두는 곳 — 보드에 데이터 지도가 없다'}`), '');
  }

  D.h(5, '개발 환경');
  const ef = D.seeFrame('5.1'), nAll = els.filter(e => e.t === 'node'), nodes = uniq(ef && nAll.some(e => e.f === ef.id) ? nAll.filter(e => e.f === ef.id) : nAll), sw = uniq(els.filter(e => ['syssw', 'tservice'].includes(e.t)));
  D.h('5.1', '하드웨어 환경');
  if (nodes.length) D.p(table(['구분', '설명', '사양'], nodes.map(e => [nm(e), say(e), YET])), D.yet('하드웨어 사양(CPU · 메모리 등) — 보드에는 돌아가는 곳의 이름만 있다'), '');
  else D.p(D.yet('하드웨어 환경 — 보드에 노드 상자가 없다'), '');
  D.h('5.2', '소프트웨어 환경');
  if (sw.length) D.p(table(['구분', '종류', '설명'], sw.map(e => [nm(e), M.TYPES[e.t][0], say(e)])));
  else D.p(D.yet('소프트웨어 환경 — 보드에 시스템 소프트웨어 · 기술 서비스 상자가 없다'), '');
  D.pic(ef, '구성과 위치');
  D.h('5.3', '기타 개발 환경');
  D.p(D.yet('기타 개발 환경 — 보드에 칸이 없다. 없으면 "해당 없음"으로 고친다'), '');

  D.h(6, '산출물');
  const outs = uniq([...arr(DM.data).map(d => ({ n: d.n, d: d.one, at: (arr(DM.stores).find(s => s.id === d.st) || {}).n })), ...els.filter(e => e.t === 'artifact').map(e => ({ n: nm(e), d: say(e) })),
    ...(arr(DM.data).length ? [] : els.filter(e => ['dobject', 'bobject', 'product'].includes(e.t)).map(e => ({ n: e.n, d: say(e) })))]);
  D.h('6.1', '산출물 정의');
  if (outs.length) D.p(table(['산출물', '무엇', '놓이는 곳'], outs.map(o => [o.n, o.d, o.at])));
  else D.p(D.yet('산출물 — 보드에 데이터 · 산출물 상자가 없다'), '');
  D.h('6.2', '산출물 작성일 및 담당자');
  D.p(table(['산출물', '최종 작성일', '최종 검토자', '작성 책임자'], outs.map(o => [o.n, YET, YET, YET])), D.yet('산출물마다 작성일 · 검토자 · 책임자 — 보드에는 날짜와 사람을 적지 않는다'), '');
  D.h('6.3', '기타 제약사항');
  const lim = rules();
  if (lim.length) D.p(table(['종류', '지킬 것', '설명'], lim.map(e => [M.TYPES[e.t][0], e.n, e.d || e.accept || e.sub])));
  else D.p(D.yet('제약사항 — 보드에 원칙 · 제약 상자가 없다. 없으면 "해당 없음"으로 고친다'), '');

  D.h(7, '기타 사항');
  D.h('7.1', '리스크 관리');
  const risk = [];
  arr(B.insights).filter(i => i.type === 'heatmap' && !i.count && (i.scale || {}).high !== 'count').forEach(i => {   // 센 값은 걱정되는 정도가 아니다
    const good = i.scale && i.scale.high === 'good', cells = [];
    arr(i.values).forEach((r, y) => arr(r).forEach((v, x) => { if (typeof v === 'number') cells.push({ v, row: arr(i.rows)[y], col: arr(i.cols)[x] }); }));
    const vs = cells.map(c => c.v), lo = Math.min(...vs), hi = Math.max(...vs);
    if (!cells.length || lo === hi) return;   // 값이 다 같으면 어느 쪽이 걱정인지 알 수 없다
    cells.filter(c => c.v === (good ? lo : hi)).slice(0, 5).forEach(c => {
      const note = arr(i.notes).find(n => n[0] === c.row && n[1] === c.col);
      const sc = i.scale || {}, lb = arr(sc.labels), word = lb.length === sc.max - sc.min + 1 ? lb[c.v - sc.min] : (good ? '클수록 좋음' : '클수록 나쁨');
      risk.push([nameOf(c.row), `${c.col} ${c.v} (${word})`, note ? note[2] : `판단 차트 「${i.t}」`, YET, YET, YET]);
    });
  });
  if (!risk.length) D.p(D.yet('리스크 — 보드에 걱정되는 정도를 매긴 열지도가 없다'), '');
  else D.p('판단 차트(열지도)에서 가장 나쁜 쪽 값을 모았다.', '', ...table(['No', '걱정되는 곳', '정도', '근거', '줄이는 방법', '대안', '담당'], risk.map((r, i) => [i + 1, ...r])), D.yet('리스크마다 줄이는 방법 · 대안 · 담당 — 보드에는 정도와 근거만 있다'), '');

  D.tail(8);
  return D;
}

/* ───────── 요구사항 분석서 ───────── */
function req(outFile) {
  const D = mkDoc('분석서', '요구사항 분석서', outFile), T = B.title || '이 프로젝트';
  D.head();

  D.h(1, '서론');
  D.h('1.1', '목적 및 범위');
  D.p(`이 문서는 「${T}」 프로젝트가 채워야 할 요구가 무엇인지 적는다. 누가 무엇을 하는지(유즈케이스), 무엇으로 이루어지는지(정적), 어떤 차례로 도는지(동적), 사람이 만나는 곳(인터페이스), 지킬 것(제약), 요구마다 채우는 칸(추적표)을 다룬다.`, '');
  D.h('1.2', '용어 정의'); D.p(glossary(D));
  D.h('1.3', '참조 문서'); D.p(refDocs(D));

  D.h(2, '시스템 개요');
  D.h('2.1', '소프트웨어 문맥도');
  const af = D.seeFrame('2.1'), isActor = e => ['bactor', 'brole', 'stakeholder'].includes(e.t);
  const actors = uniq(els.filter(e => isActor(e) && (!af || e.f === af.id)));
  D.h('2.1.1', 'Actor Table');
  if (actors.length) D.p(table(['Actor', 'Role'], actors.map(e => [e.n, [e.sub, e.d].filter(Boolean).join(' — ')])));
  else D.p(D.yet('행위자 — 보드에 행위자 상자가 없다'), '');
  D.h('2.1.2', 'UseCase Diagram');
  const near = e => uniq(rels.filter(r => r.a === e.id || r.b === e.id).map(r => byId[r.a === e.id ? r.b : r.a]).filter(x => x && x.f === e.f && ['bservice', 'bprocess', 'aservice'].includes(x.t)));
  const want = actors.map(e => [e.n, near(e).map(x => x.n).join(' · ')]).filter(r => r[1]);
  if (want.length) D.p(table(['행위자', '하는 일'], want));
  if (usecases.length) D.p(table(['ID', '유즈케이스', 'Primary Actor'], usecases.map(u => [u.no, u.t, actorOf(u)])));
  if (!want.length && !usecases.length) D.p(D.yet('유즈케이스 — 보드에 없다'), '');
  D.pic(af || frames.find(f => f.layout === 'view'), '행위자와 하는 일');

  D.h('2.2', '기능 분류 및 설명');
  D.h('2.2.1', 'UseCase Description');
  if (!usecases.length) D.p(D.yet('유즈케이스 설명 — 보드에 순서도가 없다'), '');
  else {
    const notes = OM.usecaseNotes || {};
    usecases.forEach(u => {
      const s = u.story || {}, n = notes[u.id] || {}, steps = arr(u.steps), main = steps.filter(x => !(x[4] && x[4].alt)), alts = steps.filter(x => x[4] && x[4].alt);
      const why = [s.goal && byId[s.goal] ? byId[s.goal].n : s.want, s.why].filter(Boolean).join(' — ');
      D.p(`**${u.no} · ${u.t}**${u.prop ? ' (아직 없는 기능)' : ''}`, '',
        `- **Primary Actor**: ${actorOf(u)}`,
        `- **Brief Description**: ${u.d || s.summary || '—'}`,
        ...(why ? [`- **Stakeholders and Interests**: ${actorOf(u)} — ${why}`] : []),
        `- **Trigger**: ${n.when || (main[0] ? main[0][2] : '—')}`,
        ...(arr(n.must).length ? [`- **Include**: ${arr(n.must).join(' · ')}`] : []),
        '- **Normal Flow of Events**', ...main.map((x, i) => `  ${i + 1}. ${stepText(x)}`),
        ...(alts.length || arr(s.branches).length || n.fail ? ['- **Alternate / Exceptional Flows**',
          ...alts.map(x => `  - ${x[4].alt}: ${stepText(x)}`), ...arr(s.branches).map(b => `  - ${b.when}: ${b.then}${b.end ? ` → ${b.end}` : ''}`), ...(n.fail ? [`  - 안 될 때: ${n.fail}`] : [])] : []),
        ...(n.end ? [`- **끝나면 남는 것**: ${n.end}`] : []), '');
    });
    D.p(D.yet('유즈케이스마다 중요도(Importance Level)와 종류(Use Case Type) — 보드에 칸이 없다'), '');
  }

  D.h(3, '요구사항 명세');
  const of = frames.find(f => f.layout === 'objects'), oids = Object.keys(objs);
  D.h('3.1', '정적 분석');
  if (oids.length) {
    D.p(table(['묶음', '설명', '부품'], arr(OM.packages).map(p => [p.n, p.d, arr(p.ids).map(id => (objs[id] || {}).name || nameOf(id)).join(' · ')])));
    D.pic(of, '객체 지도');
  } else D.p(D.yet('정적 분석 — 보드에 객체 지도가 없다'), '');
  D.h('3.2', 'CRC 카드');
  if (oids.length) {
    const objOf = k => (OM.laneMap && OM.laneMap[k]) || (lanes[k] && lanes[k][1]) || k, mate = {};
    usecases.forEach(u => arr(u.steps).forEach(([a, b]) => { const x = objOf(a), y = objOf(b); if (x !== y && objs[x] && objs[y]) { (mate[x] = mate[x] || new Set()).add(objs[y].name); (mate[y] = mate[y] || new Set()).add(objs[x].name); } }));
    arr(OM.extra).forEach(([a, b]) => { if (objs[a] && objs[b]) { (mate[a] = mate[a] || new Set()).add(objs[b].name); (mate[b] = mate[b] || new Set()).add(objs[a].name); } });
    D.p('책임은 객체 카드의 "맡은 일", 협력은 순서도에서 서로 오가는 부품과 "부르는 것"이다.', '',
      ...table(['Class', '책임 (Responsibility)', '협력 (Collaborator)'], oids.map(id => [`${objs[id].name}${objs[id].kind ? ` (${objs[id].kind})` : ''}`, objs[id].one, [...(mate[id] || []), ...arr(objs[id].calls)].join(' · ')])));
  } else D.p(D.yet('CRC 카드 — 보드에 객체 지도가 없다'), '');
  D.h('3.3', '동적 분석');
  if (usecases.length) {
    usecases.forEach(u => D.p(`**${u.no} · ${u.t}**`, '', ...table(['차례', '보내는 쪽', '받는 쪽', '하는 일', '갈래'], arr(u.steps).map((x, i) => [i + 1, laneName(x[0]), x[0] === x[1] ? '(안에서)' : laneName(x[1]), x[2] + (x[4] && x[4].r ? ' (답)' : ''), x[4] && x[4].alt]))));
    uniq(usecases.map(u => frame(u.f)).filter(Boolean), f => f.id).forEach(f => D.pic(f, '아래쪽 순서도'));
  } else D.p(D.yet('동적 분석 — 보드에 유즈케이스 순서도가 없다'), '');

  D.h(4, '인터페이스 분석');
  const xf = D.seeFrame('4'), ifs = uniq(els.filter(e => e.t === 'aiface' && (!xf || e.f === xf.id)));
  const apis = oids.filter(id => arr(objs[id].api).length).flatMap(id => objs[id].api.map(a => [objs[id].name, a]));
  if (ifs.length) D.p('사람이 만나는 곳:', '', ...table(['접점', '설명'], ifs.map(e => [nm(e), say(e)])));
  if (apis.length) D.p('부품이 받는 입구:', '', ...table(['부품', '입구'], apis));
  if (arr(B.screens).length) D.p('화면:', '', ...table(['화면', '주소', '움직이면 보이는 것'], B.screens.map(s => [s.t, s.url, s.mv])));
  D.p(arr(B.screens).length ? [] : [D.yet(ifs.length || apis.length ? '화면 사진 — 보드에 화면 사진 칸이 없다' : '인터페이스 — 보드에 접점 상자도 화면 사진도 없다'), '']);

  D.h(5, '제약사항');
  const lim = rules(), dl = arr(DM.data).filter(d => d.lim || d.never);
  if (lim.length) D.p(table(['종류', '지킬 것', '설명'], lim.map(e => [M.TYPES[e.t][0], e.n, e.d || e.accept || e.sub])));
  if (dl.length) D.p('데이터에 걸린 한도:', '', ...table(['데이터', '한도', '남기지 않는 것'], dl.map(d => [d.n, d.lim, d.never])));
  if (!lim.length && !dl.length) D.p(D.yet('제약사항 — 보드에 원칙 · 제약 상자가 없다'), '');

  D.h(6, '요구사항 추적표');
  const rq = all.filter(e => e.t === 'requirement');
  // 그림 · 순서도 칸은 ab req의 번호 표에서 — 번호 꼴(FR-1)이 아닌 줄(대응표의 '계획서 1.2')은 표에 없어 —로 남는다
  const ucName = id => { const u = usecases.find(x => x.id === id); return u ? `${u.no} ${u.t}` : id; };
  const hit = e => (trace.byNo && trace.byNo[e.no]) || null;
  if (rq.length) D.p(table(['번호', '요구', '인수 기준', '확인 방법', '채우는 칸', '그림', '순서도', '시험', '상태'], rq.map(e => [e.no, e.n, e.accept, M.RVER[e.verify],
    rels.filter(r => r.k === 'realization' && r.b === e.id).map(r => nameOf(r.a)).join(' · '),
    hit(e) ? diaCell(hit(e).dias) : '', hit(e) ? hit(e).ucs.map(ucName).join(' · ') : '', arr(e.tests).join(' · '), WORD[e.s]])));
  else D.p(D.yet('요구사항 추적표 — 보드에 요구 상자가 없다'), '');
  if (rq.length && !trace.rows) D.p(D.yet(`그림 · 순서도 칸 — ${trace.why}. get-ab.sh로 ab를 받거나 --ab <ab 길>로 다시 뽑는다`), '');
  else if (rq.length) D.p('그림 · 순서도 칸은 `ab req`의 번호 표에서 옮겼다 — 순서도에서 나온 그림, 채우는 상자에서 이어받은 순서도까지 들어간다. 그림 아래 괄호 안의 번호는 그 창에 닿는 요구 번호다.', '');

  D.tail(7);
  return D;
}

/* ───────── 인쇄용 HTML — 브라우저에서 열어 PDF로 인쇄한다 ───────── */
// 이 파일이 쓰는 마크다운 꼴(머리 · 표 · 목록 · 인용 · 그림 · 굵게)만 옮긴다. 다른 마크다운을 넣는 도구가 아니다.
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inl = s => escH(s).replace(/\\\|/g, '|').replace(/\*\*\[(아직|그림)\]\*\*/g, '<mark>[$1]</mark>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
function toHtml(md, title) {
  const L = md.split('\n'), out = []; let i = 0;
  const item = /^(\s*)(?:- |(\d+)\. )(.*)$/;
  const list = ind => {
    const ord = /^\s*\d+\. /.test(L[i]); let h = ord ? '<ol>' : '<ul>';
    while (i < L.length) {
      const m = L[i].match(item); if (!m || m[1].length < ind) break;
      if (m[1].length > ind) { h = h.replace(/<\/li>$/, '') + list(m[1].length) + '</li>'; continue; }
      if ((m[2] != null) !== ord) break;
      h += `<li${m[2] ? ` value="${m[2]}"` : ''}>${inl(m[3].replace(/^\[ \] /, '☐ '))}</li>`; i++;
    }
    return h + (ord ? '</ol>' : '</ul>');
  };
  const cells = l => l.trim().slice(1, -1).split(/(?<!\\)\|/).map(c => c.trim());
  while (i < L.length) {
    const l = L[i]; let m;
    if (!l.trim()) i++;
    else if ((m = l.match(/^(#{1,4}) (.*)$/))) { out.push(`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`); i++; }
    else if (l.startsWith('> ')) { const q = []; while (i < L.length && L[i].startsWith('> ')) q.push(inl(L[i++].slice(2))); out.push(`<blockquote>${q.join('<br>')}</blockquote>`); }
    else if (l.startsWith('|')) {
      const head = cells(L[i]), rows = []; i += 2;
      while (i < L.length && L[i].startsWith('|')) rows.push(cells(L[i++]));
      out.push(`<table><thead><tr>${head.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    }
    else if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) {
      i++; while (i < L.length && !L[i].trim()) i++;
      const cap = L[i] && L[i].match(/^\*(그림 .*)\*$/); if (cap) i++;
      out.push(`<figure><img src="${escH(m[2])}" alt="${escH(m[1])}">${cap ? `<figcaption>${inl(cap[1])}</figcaption>` : ''}</figure>`);
    }
    else if (item.test(l)) out.push(list(l.match(item)[1].length));
    else { out.push(`<p>${inl(l)}</p>`); i++; }
  }
  const css = `@page{size:A4;margin:18mm 16mm}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0 auto;max-width:178mm;font:10.5pt/1.65 "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:#1f2a44;word-break:keep-all;overflow-wrap:break-word}
h1{font-size:20pt;line-height:1.3;margin:0 0 6mm}h2{font-size:15pt;margin:9mm 0 3mm;padding-bottom:1.5mm;border-bottom:1.5pt solid #b9c6e4}h3{font-size:12.5pt;margin:6mm 0 2mm}h4{font-size:11pt;margin:4mm 0 1.5mm}
h1,h2,h3,h4{break-after:avoid}p{margin:0 0 2.5mm}ul,ol{margin:0 0 2.5mm;padding-left:6mm}li{margin:.6mm 0}
blockquote{margin:0 0 3mm;padding:2mm 3.5mm;background:#eef2fa;border-left:2.5pt solid #b9c6e4;border-radius:1.5mm;font-size:9.5pt;color:#44506b}
table{width:100%;border-collapse:collapse;margin:0 0 4mm;font-size:9pt;line-height:1.5}th,td{border:.6pt solid #c5cee0;padding:1.3mm 2mm;text-align:left;vertical-align:top}
th{background:#e6ecf8}tr{break-inside:avoid}thead{display:table-header-group}
figure{margin:2mm 0 5mm;text-align:center;break-inside:avoid}img{max-width:100%;max-height:225mm;border:.6pt solid #c5cee0;border-radius:1.5mm}figcaption{margin-top:1.5mm;font-size:9pt;color:#44506b}
mark{background:#fff0b8;color:#6b4e00;border-radius:1mm;padding:0 1mm;font-weight:600}code{font:9pt ui-monospace,Menlo,Consolas,monospace;background:#eef2fa;border-radius:1mm;padding:0 1mm}`;
  return `<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escH(title)}</title><style>${css}</style></head>\n<body>\n${out.join('\n')}\n</body></html>\n`;
}

/* ───────── 쓰기 ───────── */
console.log(trace.rows ? `요구 번호: ab req의 번호 표 ${trace.rows.length}줄을 읽었다 (${trace.bin})` : `요구 번호: ${trace.why} — 추적표의 그림 · 순서도 칸과 그림 아래 번호를 비운다`);
for (const [file, make, name] of [[outPlan, plan, '프로젝트 관리 계획서'], [outReq, req, '요구사항 분석서']]) {
  if (!file) continue;
  const D = make(file);
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, D.text());
  if (html) fs.writeFileSync(file.replace(/\.md$/i, '') + '.html', toHtml(D.text(), `${B.title || 'archi-board'} — ${name}`));
  console.log(`${name} → ${file}  (아직 ${D.left.length}칸 · 넣은 그림 ${D.figs()}장 · 붙일 그림 ${D.pics.length}장)`);
  D.left.forEach(([s, w]) => console.log(`  [아직] ${s} — ${w}`));
  if (D.pics.length) console.log(`  [그림] 사진이 없는 창: ${[...new Set(D.pics.map(p => p[2]))].join(',')} — shots.mjs <보드> <폴더> --ids 로 찍고 --shots <폴더> 로 다시 뽑는다`);
}
