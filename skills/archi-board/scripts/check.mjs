#!/usr/bin/env node
// archi-board 데이터 점검 — board-data.js의 id · 종류 · 연결이 서로 맞는지 본다. 브라우저 없이 돈다.
// 쓰는 법: node check.mjs <board-data.js> [engine/v1/board.js]
// 잘못이 있으면 줄마다 하나씩 쓰고 1로 끝난다. 경고(빈 설명 등)는 끝을 막지 않는다.
// `ab check`(rust/src/check.rs · reqs.rs)가 같은 규칙 · 같은 글을 낸다. 고치면 둘 다 고친다 (tools/test-check.mjs가 견준다)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataFile = process.argv[2];
const engineFile = process.argv[3] || path.resolve(here, '../../../engine/v1/board.js');
if (!dataFile) { console.error('쓰는 법: node check.mjs <board-data.js> [board.js]'); process.exit(2); }

// 엔진의 종류 표(TYPES · RELS · LAYERS)를 그대로 읽는다 — 표가 바뀌어도 이 파일을 고칠 필요가 없게
const eng = fs.readFileSync(engineFile, 'utf8');
const m = eng.match(/\/\*MODEL-START\*\/([\s\S]*?)\/\*MODEL-END\*\//);
if (!m) { console.error('엔진에서 MODEL 표를 찾지 못했다:', engineFile); process.exit(2); }
const model = vm.runInNewContext(m[1] + "\n;({TYPES, RELS, LAYERS, INSIGHTS: typeof INSIGHTS === 'undefined' ? {} : INSIGHTS, countIns: typeof countIns === 'undefined' ? null : countIns, RKIND: typeof RKIND === 'undefined' ? {} : RKIND, RVER: typeof RVER === 'undefined' ? {} : RVER})");

const win = {};
try { vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), { window: win }, { filename: dataFile }); }
catch (e) { console.error('board-data.js를 실행하지 못했다:', e.message); process.exit(1); }
// 다이어그램 내용을 따로 둔 보드(같은 폴더의 diagrams.js)는 그것도 함께 읽는다 — 보드가 불러오는 차례와 같다
const diaFile = path.join(path.dirname(dataFile), 'diagrams.js');
if (win.BOARD && fs.existsSync(diaFile)) { try { vm.runInNewContext(fs.readFileSync(diaFile, 'utf8'), { window: win }, { filename: diaFile }); } catch (e) { console.error('diagrams.js를 실행하지 못했다:', e.message); process.exit(1); } }
const B = win.BOARD;
const errs = [], warns = [];
const err = t => errs.push(t), warn = t => warns.push(t);
if (!B) { console.error('window.BOARD가 없다'); process.exit(1); }
const arr = v => (Array.isArray(v) ? v : []);
const dup = (list, what) => { const s = new Set(); list.forEach(id => { if (s.has(id)) err(`${what} id가 겹친다: ${id}`); s.add(id); }); return s; };

if (B.format && Math.floor(B.format) !== 1) err(`format ${B.format} — 이 점검은 형식 1용이다`);
const LAYOUTS = ['rows', 'ring', 'time', 'objects', 'datamap', 'matrix', 'screens', 'cards', 'view', 'insight'];
const frames = arr(B.frames), fid = dup(frames.map(f => f.id), '창');
frames.forEach(f => {
  if (f.layout && !LAYOUTS.includes(f.layout)) err(`창 ${f.id}: 모르는 layout ${f.layout} (${LAYOUTS.join(' · ')})`);
  if (!f.title) warn(`창 ${f.id}: title이 없다`);
  if (f.aud != null && !['view', 'build'].includes(f.aud)) err(`창 ${f.id}: aud는 'view'(처음 보는 사람) 또는 'build'(만드는 사람)`);
});
['objects', 'datamap', 'matrix', 'ring', 'screens'].forEach(l => { if (frames.filter(f => f.layout === l).length > 1) err(`layout '${l}' 창은 하나만 둘 수 있다`); });
const els = arr(B.elements).map(x => Array.isArray(x) ? { f: x[0], id: x[1], t: x[2], n: x[3], d: x[4], s: x[5], ...(x[7] || {}) } : x);
const eid = dup(els.map(x => x.id), '상자');
const ST = ['done', 'part', 'todo', 'cand', 'gone', 'rule', undefined, ''];
els.forEach(x => {
  if (!fid.has(x.f)) err(`상자 ${x.id}: 없는 창 ${x.f}`);
  if (!model.TYPES[x.t]) err(`상자 ${x.id}: 모르는 종류 ${x.t}`);
  if (!ST.includes(x.s)) err(`상자 ${x.id}: 모르는 상태 ${x.s} (done · part · todo · cand · gone)`);
  if (!x.n) err(`상자 ${x.id}: 이름(n)이 없다`);
  const f = frames.find(f => f.id === x.f);
  if (f && f.layout === 'time' && (x.t === 'plateau' || x.t === 'wp') && x.col === undefined) err(`상자 ${x.id}: time 창의 plateau · wp에는 col이 있어야 한다`);
  // 엔진 1.6 — 요구(requirement)의 칸과 바뀐 상자(ch)
  if (x.t === 'requirement') {
    if (x.kind != null && !model.RKIND[x.kind]) err(`요구 ${x.id}: kind는 ${Object.keys(model.RKIND).join(' · ')} 가운데 하나`);
    if (x.verify != null && !model.RVER[x.verify]) err(`요구 ${x.id}: verify는 ${Object.keys(model.RVER).join(' · ')} 가운데 하나`);
    if (x.tests != null && !(Array.isArray(x.tests) && x.tests.every(t => typeof t === 'string'))) err(`요구 ${x.id}: tests는 시험 파일 경로의 배열`);
    if (x.verify === 'test' && !arr(x.tests).length) warn(`요구 ${x.id}: 확인 방법이 시험(test)인데 tests가 비었다 — 시험 파일을 적거나 verify를 바꾼다`);
    if (x.accept && [...String(x.accept)].length > 120) warn(`요구 ${x.id}: 인수 기준(accept)이 ${[...String(x.accept)].length}자 — 120자 안으로`);
  } else ['no', 'kind', 'accept', 'verify'].forEach(k => { if (x[k] != null) warn(`상자 ${x.id}: ${k}는 요구(requirement) 상자의 칸이다`); });
  if (x.ch != null && typeof x.ch !== 'string') err(`상자 ${x.id}: ch(바뀐 날 · 무엇)는 글이어야 한다`);
});
// 처음 보는 사람용 한 장 그림 (엔진 1.2) — 자리 칸 · 틀 안의 단계 · 쉬운 말
const views = frames.filter(f => f.layout === 'view');
if (!views.length && !frames.some(f => f.aud === 'view')) warn(`처음 보는 사람용 그림(layout 'view')이 없다 — 보드를 여는 사람이 객체 지도부터 보게 된다. references/audience.md`);
const CODEY = /\/api\/|#\d+|\b[A-Z]{1,3}-\d+\b|\.(js|mjs|ts|tsx|py|go|rs|java|json|md|ya?ml)\b|\b[a-z]+_[a-z_]+\b|\w+\(\)|=>|[{}<>]/;
views.forEach(f => {
  const its = els.filter(x => x.f === f.id), kidOf = {};
  if (f.map && its.length > 48) warn(`창 ${f.id}: 설계 지도에 상자 ${its.length}개 — 48개를 넘으면 한 칸의 글이 너무 작아진다. 기능을 줄이거나 지도를 나눈다`);
  if (!f.map && its.length > 30) warn(`창 ${f.id}: 한 장 그림에 상자 ${its.length}개 — 30개를 넘으면 처음 보는 사람이 길을 잃는다. 그림을 둘로 나눈다`);
  if (!f.desc) warn(`창 ${f.id}: desc(이 그림을 어떻게 읽나)가 비었다`);
  its.forEach(x => {
    if (arr(x.kids).length > 6) warn(`상자 ${x.id}: 틀 안 단계가 ${arr(x.kids).length}개 — 6개를 넘으면 이름이 잘린다. 묶어서 이름을 붙이고 자세한 차례는 다른 그림으로`);
    arr(x.kids).forEach(k => {
      const y = els.find(e => e.id === k);
      if (!y) err(`상자 ${x.id}: kids의 ${k}가 상자에 없다`);
      else if (y.f !== x.f) err(`상자 ${x.id}: kids의 ${k}는 같은 창(${x.f})에 있어야 한다`);
      else if (kidOf[k]) err(`상자 ${k}: 두 틀(${kidOf[k]} · ${x.id})의 kids에 있다`);
      else kidOf[k] = x.id;
    });
    ['row', 'col', 'span'].forEach(k => { if (x[k] != null && !(typeof x[k] === 'number' && x[k] >= (k === 'span' ? 1 : 0))) err(`상자 ${x.id}: ${k}는 ${k === 'span' ? '1' : '0'} 이상의 숫자`); });
    if (f.cols && x.col != null && x.col + (x.span || 1) > f.cols) warn(`상자 ${x.id}: col ${x.col} + span ${x.span || 1}이 창의 cols ${f.cols}를 넘는다`);
    if (CODEY.test(x.n || '')) warn(`상자 ${x.id}: 처음 보는 사람용 이름에 코드처럼 보이는 말이 있다 — "${x.n}" (주소 · 파일 · 번호는 d나 만드는 사람 쪽으로)`);
    if ([...(x.n || '')].length > (x.t === 'requirement' ? 26 : 22)) warn(`상자 ${x.id}: 이름이 ${[...x.n].length}자 — 22자 안으로 줄이고 나머지는 sub나 d로`);
    if (x.see && !eid.has(x.see) && !fid.has(x.see) && !(B.objectMap && (B.objectMap.objects || {})[x.see]) && !arr((B.dataMap || {}).data).some(d => d.id === x.see)) err(`상자 ${x.id}: see의 ${x.see}를 찾을 수 없다 (상자 · 창 · 객체 id)`);
  });
});
els.filter(x => x.kids && !views.some(f => f.id === x.f)).forEach(x => warn(`상자 ${x.id}: kids는 layout 'view' 창에서만 그려진다`));
frames.filter(f => f.layout === 'ring').forEach(f => [...arr(f.ring), ...arr(f.center)].forEach(id => { if (!eid.has(id)) err(`창 ${f.id}: ring/center의 ${id}가 상자에 없다`); }));
arr(B.relations).forEach(r => {
  const [a, b, t] = Array.isArray(r) ? r : [r.from, r.to, r.type];
  if (!eid.has(a)) err(`관계 ${a} → ${b}: ${a}가 상자에 없다`);
  if (!eid.has(b)) err(`관계 ${a} → ${b}: ${b}가 상자에 없다`);
  if (!model.RELS[t]) err(`관계 ${a} → ${b}: 모르는 관계 ${t}`);
});
arr(B.flows).forEach(x => { const [a, b] = Array.isArray(x) ? x : [x.from, x.to]; [a, b].forEach(id => { if (!fid.has(id)) err(`흐름 ${a} → ${b}: 없는 창 ${id}`); }); });
arr(B.tour).forEach((t, i) => {
  arr(t.f).forEach(id => { if (!fid.has(id)) err(`따라가기 ${i + 1}: 없는 창 ${id}`); });
  arr(t.ids).forEach(id => { if (!eid.has(id)) err(`따라가기 ${i + 1}: 없는 상자 ${id}`); });
  if (!arr(t.f).length) err(`따라가기 ${i + 1}: f(보여 줄 창)가 비었다`);
});
const LN = B.lanes || {};
Object.entries(LN).forEach(([k, v]) => { if (!Array.isArray(v) || !eid.has(v[1])) err(`세로 줄 ${k}: [이름, 상자 id] 모양이 아니거나 상자가 없다`); });
const uid = dup(arr(B.usecases).map(u => u.id), '유즈케이스');
arr(B.usecases).forEach(u => {
  if (!fid.has(u.f)) err(`유즈케이스 ${u.id}: 없는 창 ${u.f}`);
  arr(u.lanes).forEach(k => { if (!LN[k]) err(`유즈케이스 ${u.id}: 없는 세로 줄 ${k}`); });
  arr(u.steps).forEach((s, i) => {
    const [a, b, t] = Array.isArray(s) ? s : [s.a, s.b, s.t];
    [a, b].forEach(k => { if (!arr(u.lanes).includes(k)) err(`유즈케이스 ${u.id} ${i + 1}칸: 줄 ${k}가 lanes에 없다`); });
    if (!t) err(`유즈케이스 ${u.id} ${i + 1}칸: 하는 일이 비었다`);
  });
});
// 글이 길면 읽기 불편하다 — 판단 · 차트와 이야기의 문장 길이를 본다(자세한 것은 근거 · 문서에 두고 한 줄은 짧게)
const LONG = (w, what, v, max) => { const n = typeof v === 'string' ? [...v].length : 0; if (n > max * 2) err(`${w}: ${what}이 ${n}자다 — ${max * 2}자를 넘으면 안 된다. ${max}자 안팎으로 줄이고 자세한 것은 basis나 문서에 둔다`); else if (n > max) warn(`${w}: ${what}이 ${n}자다 — ${max}자 안팎으로 짧게 쓴다`); };
// 패널 안 사진(img) — images 열쇠이거나 경로 · 주소여야 한다. 없는 열쇠면 빈 칸이 된다
{
  const IM = B.images || {}, okImg = k => k === undefined || k === '' || IM[k] !== undefined || /^(data:|https?:|\.{0,2}\/|[\w.-]+\/)|\.(png|jpe?g|webp|gif|svg)$/i.test(k);
  const chk = (w, k) => { if (!okImg(k)) err(`${w}: img ${k}가 images에도 없고 경로나 주소도 아니다`); };
  arr(B.usecases).forEach(u => arr(u.story && u.story.scenes).forEach((sc, k) => chk(`유즈케이스 ${u.id}의 장면 ${k + 1}`, sc.img)));
  arr(B.insights).forEach(x => chk(`판단 ${x.id}`, x.img));
  Object.entries((B.objectMap && B.objectMap.objects) || {}).forEach(([id, o]) => chk(`객체 ${id}`, o.img));
  // 보고서(rep) — 없는 그림 · 없는 id를 가리키면 빈 칸이 된다
  const KT = ['req', 'usecase', 'actor', 'seq', 'state', 'class', 'crc', 'layer', 'data', 'screen', 'check', 'work', 'branch', 'ban', 'why', 'place', 'ask', 'step'], NC = {state: 4, class: 4};
  const dm = new Set(arr(B.dataMap && B.dataMap.data).map(x => x.id)), ob = new Set(Object.keys((B.objectMap && B.objectMap.objects) || {}));
  const noDia = [];   // 엔진은 없는 그림을 건너뛰고 사진이나 표를 보여 준다 — 막지 않고 한 줄로 모아 알린다
  els.filter(x => x.rep).forEach(x => {
    const r = x.rep, w = `상자 ${x.id}의 보고서(rep)`, of = [].concat(r.of || []);
    chk(w, r.img);
    [].concat(r.dia || []).forEach(d => { const k = typeof d === 'string' ? d : d.dia || d.id; if (k && B.diagrams && !B.diagrams[k]) noDia.push(`${x.id} → ${k}`); if (d && typeof d === 'object') { chk(w, d.img);
      // hl — 그 그림에서 밝게 둘 마디. 그림에 없는 id면 아무것도 밝아지지 않는다
      const g = k && B.diagrams && B.diagrams[k], ns = g && Array.isArray(g.nodes) ? new Set(g.nodes.map(n => n.id)) : null;
      if (d.hl !== undefined && !(Array.isArray(d.hl) && d.hl.every(x => typeof x === 'string'))) err(`${w}: hl은 마디 id의 배열`); else if (ns) arr(d.hl).forEach(x => { if (!ns.has(x)) err(`${w}: hl의 ${x}가 그림 ${k}의 마디에 없다`); }); } });
    of.forEach(k => { if (!uid.has(k) && !eid.has(k) && !dm.has(k) && !ob.has(k)) err(`${w}: of ${k}가 순서도 · 상자 · 객체 · 데이터에 없다`); });
    if (r.table !== undefined && !KT.includes(r.table)) err(`${w}: 모르는 표 종류 ${r.table} — ${KT.join(' · ')}`);
    if (r.table === 'seq' && !of.some(k => uid.has(k))) err(`${w}: 순서 표는 of에 순서도 id가 있어야 한다`);
    const n = arr(r.cols).length || NC[r.table] || 2;
    arr(r.rows).forEach((l, i) => { if (!Array.isArray(l) || l.length !== n) err(`${w}: 표 ${i + 1}번째 줄은 칸이 ${n}개여야 한다`); });
  });
  // 설계 지도(map) — 줄기가 끊기지 않았나: 요구 ← 기능 ← 분석 · 설계 · 확인
  const rel = arr(B.relations).map(r => Array.isArray(r) ? r : [r.from, r.to, r.type]), done = (a, b) => rel.some(r => r[0] === a && r[1] === b && r[2] === 'realization');
  frames.filter(f => f.map).forEach(f => {
    const its = els.filter(x => x.f === f.id), wide = x => +x.span > 1, at = x => +x.col || 0, w = `설계 지도 ${f.id}`;
    if (f.layout !== 'view') err(`${w}: map은 layout 'view'에서만 쓴다`);
    its.filter(x => x.row == null).forEach(x => err(`${w}: 상자 ${x.id}에 row(몇째 줄)가 없다`));
    const reqs = its.filter(x => x.t === 'requirement'), fns = its.filter(x => !wide(x) && reqs.some(r => done(x.id, r.id)));
    reqs.filter(r => !fns.some(x => done(x.id, r.id))).forEach(r => warn(`${w}: 요구 「${r.n}」에서 나온 기능이 없다 — 기능에서 이 요구로 realization 선을 잇는다`));
    if (!reqs.length) warn(`${w}: 요구 상자가 없다 — 지도는 요구에서 시작한다`);
    fns.forEach(x => {
      reqs.filter(r => done(x.id, r.id) && at(r) !== at(x)).forEach(r => warn(`${w}: 기능 「${x.n}」과 요구 「${r.n}」의 열(col)이 다르다 — 같은 열에 두어야 줄기로 이어진다`));
      const cells = its.filter(y => !wide(y) && at(y) === at(x) && +y.row > +x.row);
      cells.filter(y => !done(y.id, x.id)).forEach(y => warn(`${w}: 칸 「${y.n}」이 기능 「${x.n}」에 이어지지 않았다 — ${y.id}에서 ${x.id}로 realization 선을 잇는다`));
      Object.entries(f.rows || {}).filter(([r]) => +r > +x.row && !its.some(y => +y.row === +r && (wide(y) || at(y) === at(x)))).forEach(([r, n]) => warn(`${w}: 기능 「${x.n}」의 「${n}」 칸이 비었다 — 모르면 지어내지 말고 상태 todo인 칸을 둔다`));
    });
    const lone = its.filter(y => y.t !== 'requirement' && !wide(y) && !fns.some(x => at(x) === at(y)));
    if (lone.length) warn(`${w}: 요구에 이어진 기능이 없는 열의 칸 ${lone.length}개 — ${lone.slice(0, 4).map(y => y.id).join(' · ')}`);
    its.filter(x => !x.rep).forEach(x => warn(`${w}: 칸 「${x.n}」에 보고서(rep)가 없다 — 누르면 글 · 그림 · 표 · 원본이 나와야 한다`));
  });
  if (noDia.length) warn(`보고서(rep)의 dia ${noDia.length}개가 diagrams에 없다 — 그릴 때까지 사진이나 표만 나온다. 이름을 잘못 적지 않았는지 본다: ${noDia.join(' · ')}`);
  // 발표 차례(pres) — 없는 상자 · 창, 열었는데 아직 안 나온 상자
  const seen = new Set();
  arr(B.pres).forEach((x, i) => {
    const w = `발표 ${i + 1}번째 걸음`, show = [].concat(x.show || []);
    if (x.f !== undefined && !fid.has(x.f)) err(`${w}: 없는 창 ${x.f}`);
    [...show, ...(x.open ? [x.open] : [])].forEach(k => { if (!eid.has(k)) err(`${w}: 없는 상자 ${k}`); });
    show.forEach(k => { if (seen.has(k)) warn(`${w}: 상자 ${k}는 앞 걸음에서 이미 나왔다`); seen.add(k); });
    if (x.obj !== undefined && !ob.has(x.obj)) err(`${w}: 없는 객체 ${x.obj}`);
    if (!x.f && !x.obj && !show.length && !x.open) warn(`${w}: show · open · obj · f가 모두 없다 — 무엇을 보여 줄지 적는다`);
  });
  const mapIn = new Set(arr(B.pres).flatMap(x => [].concat(x.show || [])).map(k => (els.find(e => e.id === k) || {}).f));
  const never = els.filter(x => mapIn.has(x.f) && !seen.has(x.id) && !arr(B.pres).some(p => p.open === x.id));
  if (never.length) warn(`발표 차례: 끝까지 안 나오는 상자 ${never.length}개 — ${never.slice(0, 5).map(x => x.id).join(' · ')}`);
  arr(B.pres).forEach((x, i) => { if (x.pic && B.diagrams && !B.diagrams[x.pic]) warn(`발표 ${i + 1}번째 걸음: pic ${x.pic}가 diagrams에 없다 — 이 걸음은 건너뛴다`); });
  if (B.panelBudget !== undefined && !(Number.isFinite(B.panelBudget) && B.panelBudget >= 300 && B.panelBudget <= 3000)) err('panelBudget은 300~3000 사이 숫자(패널에서 먼저 보이는 글자 수)');
}
// 상자 이름 · 설명도 짧게 — 이름은 카드와 상자에서 잘리고, 설명은 패널을 길게 만든다
els.forEach(x => { LONG(`상자 ${x.id}`, '이름(n)', x.n, x.t === 'requirement' ? 26 : 22); LONG(`상자 ${x.id}`, '설명(d)', x.d, 60); });
// 유저 스토리 — usecase.story의 칸 번호 · 상자 id · 장면 순서
arr(B.usecases).forEach(u => {
  const st = u.story;
  if (!st) return;
  const w = `유즈케이스 ${u.id}의 story`, n = arr(u.steps).length;
  LONG(w, 'want', st.want, 30); LONG(w, 'why', st.why, 30);
  ['who', 'goal'].forEach(k => { if (st[k] && !eid.has(st[k])) err(`${w}: ${k}의 ${st[k]}가 상자에 없다`); });
  const scenes = arr(st.scenes), seen = [];
  scenes.forEach((sc, k) => {
    const ss = sc.steps === undefined ? [] : [].concat(sc.steps);
    if (!ss.length) err(`${w}: 장면 ${k + 1}에 steps(칸 번호)가 없다`);
    ss.forEach(i => {
      if (!Number.isInteger(i) || i < 0 || i >= n) err(`${w}: 장면 ${k + 1}의 칸 번호 ${i}가 0~${n - 1} 밖이다`);
      else if (seen.includes(i)) err(`${w}: 칸 ${i}가 두 장면에 들어 있다`);
      else if (seen.length && i < seen[seen.length - 1]) err(`${w}: 장면 ${k + 1}의 칸 ${i}가 앞 장면보다 앞선다 — 장면은 칸 순서대로`);
      else seen.push(i);
    });
    if (!sc.title) warn(`${w}: 장면 ${k + 1}에 title이 없다 — 칸의 "하는 일"을 쓴다`);
    LONG(w, `장면 ${k + 1}의 title`, sc.title, 24); LONG(w, `장면 ${k + 1}의 sees`, sc.sees, 30);
    if (sc.sees && ![].concat(sc.basis || []).filter(Boolean).length) warn(`${w}: 장면 ${k + 1}에 sees는 있는데 basis(근거)가 없다 — 화면 코드나 사진 위치를 적는다`);
  });
  if (scenes.length && seen.length < n) warn(`${w}: 칸 ${n - seen.length}개가 어느 장면에도 없어 이야기에서 빠진다`);
  arr(st.branches).forEach((b, k) => {
    if (!Number.isInteger(b.at) || b.at < 0 || b.at >= Math.max(scenes.length, n)) err(`${w}: 갈래 ${k + 1}의 at(장면 번호)이 범위 밖이다`);
    if (!b.when) err(`${w}: 갈래 ${k + 1}에 when(언제)이 없다`);
  });
});
const OM = B.objectMap;
const objs = OM ? OM.objects || {} : {};
if (OM) {
  if (!frames.some(f => f.layout === 'objects')) err(`objectMap이 있는데 layout 'objects' 창이 없다`);
  const inPkg = new Set();
  arr(OM.packages).forEach(p => arr(p.ids).forEach(id => { if (!objs[id]) err(`묶음 ${p.id}: 객체 ${id}가 objects에 없다`); inPkg.add(id); }));
  Object.keys(objs).forEach(id => { if (!inPkg.has(id)) warn(`객체 ${id}: 어느 묶음에도 없어 지도에 안 나온다`); if (!objs[id].name) err(`객체 ${id}: name이 없다`); if (!objs[id].one) warn(`객체 ${id}: one(한 줄 설명)이 비었다`); });
  Object.entries(OM.laneMap || {}).forEach(([k, o]) => { if (!LN[k]) err(`laneMap: 없는 세로 줄 ${k}`); if (!objs[o]) err(`laneMap ${k}: 없는 객체 ${o}`); });
  arr(OM.extra).forEach(([a, b]) => [a, b].forEach(o => { if (!objs[o]) err(`extra ${a} → ${b}: 없는 객체 ${o}`); }));
  arr(OM.journey).forEach(id => { if (!uid.has(id)) err(`journey: 없는 유즈케이스 ${id}`); });
  Object.keys(OM.usecaseNotes || {}).forEach(id => { if (!uid.has(id)) err(`usecaseNotes: 없는 유즈케이스 ${id}`); });
}
// 객체 안 (엔진 1.7) — id가 있는 부품 · 부품 사이 선 · 밖과 이어진 자리. 예전 꼴(id 없는 parts)은 보지 않는다
if (OM) {
  if (OM.repo != null && !/^https:\/\//.test(OM.repo)) err('objectMap.repo는 https://로 시작하는 저장소 주소다');
  const dids = new Set(arr((B.dataMap || {}).data).map(x => x.id)), TB = ['actor'];
  const inside = (w, x, ports, depth) => {
    const ps = arr(x.parts), ids = ps.filter(p => p && p.id);
    if (!ids.length) { if (arr(x.links).length) err(`${w}: links가 있는데 id가 있는 부품(parts)이 없다`); return; }
    if (depth > 2) { err(`${w}: 부품 속은 한 번까지만 더 들어간다(객체 → 부품 → 부품 속) — 더 깊은 것은 d에 적는다`); return; }
    ps.filter(p => !p || !p.id).forEach(p => err(`${w}: 부품 "${p && p.n}"에 id가 없다 — id를 쓰면 모든 부품에 쓴다`));
    const set = dup(ids.map(p => p.id), `${w} 부품`);
    if (ids.length > 8) warn(`${w}: 부품이 ${ids.length}개 — 여덟 안쪽으로 묶는다`);
    ids.forEach(p => {
      if (!p.n) err(`${w} 부품 ${p.id}: 이름(n)이 없다`);
      if (!p.d) warn(`${w} 부품 ${p.id}: 하는 일(d)이 비었다`);
      LONG(`${w} 부품 ${p.id}`, '이름(n)', p.n, 16); LONG(`${w} 부품 ${p.id}`, '하는 일(d)', p.d, 40);
      if (CODEY.test(p.n || '')) warn(`${w} 부품 ${p.id}: 이름에 코드처럼 보이는 말이 있다 — "${p.n}" (함수 이름은 fn에)`);
      if (p.fn && !p.file) warn(`${w} 부품 ${p.id}: fn만 있고 file(파일)이 없다`);
      inside(`${w}/${p.id}`, p, ports, depth + 1);
    });
    arr(x.links).forEach((l, i) => {
      if (!Array.isArray(l) || l.length < 2) { err(`${w} 선 ${i + 1}: [보내는 부품, 받는 부품, 오가는 것] 모양이어야 한다`); return; }
      [l[0], l[1]].forEach(k => { if (String(k)[0] === '@' ? !ports.has(String(k).slice(1)) : !set.has(k)) err(`${w} 선 ${l[0]} → ${l[1]}: ${k}가 ${String(k)[0] === '@' ? 'ports' : '부품'}에 없다`); });
    });
  };
  Object.entries(objs).forEach(([id, o]) => {
    const w = `객체 ${id}`, ports = dup(arr(o.ports).map(p => p.id), `${w} 포트`);
    if (o.table != null && !TB.includes(o.table)) err(`${w}: table은 ${TB.join(' · ')} 가운데 하나`);
    arr(o.ports).forEach(p => { if (!p.id || !p.n) err(`${w}: ports에는 id와 이름(n)이 있어야 한다`); if (p.to && !objs[p.to] && !dids.has(p.to) && !eid.has(p.to)) err(`${w} 포트 ${p.id}: to의 ${p.to}가 객체 · 데이터 · 상자에 없다`); });
    inside(w, o, ports, 1);
  });
}
const DMAP = B.dataMap;
if (DMAP) {
  if (!frames.some(f => f.layout === 'datamap')) err(`dataMap이 있는데 layout 'datamap' 창이 없다`);
  const sid = dup(arr(DMAP.stores).map(s => s.id), '놓이는 곳'), did = dup(arr(DMAP.data).map(x => x.id), '데이터');
  arr(DMAP.data).forEach(x => {
    if (!sid.has(x.st)) err(`데이터 ${x.id}: 없는 놓이는 곳 ${x.st}`);
    ['w', 'r', 'v'].forEach(k => arr(x[k]).forEach(([o]) => { if (o && !objs[o]) err(`데이터 ${x.id}.${k}: 객체 지도에 없는 ${o} (사람이면 null)`); }));
    if (!arr(x.w).length) warn(`데이터 ${x.id}: 쓰는 곳(w)이 없다`);
    if (!arr(x.r).length) warn(`데이터 ${x.id}: 읽는 곳(r)이 없다`);
  });
  arr(DMAP.flow).forEach((s, i) => { if (s.o && !objs[s.o]) err(`한 줄 흐름 ${i + 1}: 없는 객체 ${s.o}`); arr(s.dm).forEach(id => { if (!did.has(id)) err(`한 줄 흐름 ${i + 1}: 없는 데이터 ${id}`); }); });
}
// 판단 · 차트 — 사람이나 AI가 매긴 값. 숫자 모양 · 가리키는 id · 근거를 본다
const INS_TYPES = Object.keys(model.INSIGHTS);
if (arr(B.insights).length && !INS_TYPES.length) err(`insights가 있는데 이 엔진은 판단 · 차트를 모른다 (엔진 1.1 이상이 필요하다)`);
const insId = dup(arr(B.insights).map(x => x.id), '판단');
const known = k => eid.has(k) || !!objs[k] || (DMAP && arr(DMAP.data).some(d => d.id === k)) || ['done', 'part', 'todo', 'cand', 'gone'].includes(k);
const isNum = v => typeof v === 'number' && Number.isFinite(v);
arr(B.insights).forEach(x0 => {
  let x = x0;
  const w = `판단 ${x.id}`;
  if (!x.id) err('판단: id가 없다');
  if (!INS_TYPES.includes(x.type)) { err(`${w}: 모르는 type ${x.type} (${INS_TYPES.join(' · ')})`); return; }
  if (!x.t) warn(`${w}: 제목(t)이 없다`);
  LONG(w, '제목(t)', x.t, 24); LONG(w, '설명(d)', x.d, 50);
  arr(x.rubric).forEach((r, k) => LONG(w, `rubric ${k + 1}`, r, 45));
  arr(x.notes).forEach((n, k) => LONG(w, `notes ${k + 1}`, n && n[2], 45));
  [].concat(x.basis || []).forEach((bs, k) => LONG(w, `basis ${k + 1}`, bs, 55));
  if (x.f && !fid.has(x.f)) err(`${w}: 없는 창 ${x.f}`);
  [].concat(x.of || []).forEach(k => { if (!known(k)) err(`${w}: of의 ${k}를 찾을 수 없다 (상자 · 객체 · 데이터 id)`); });
  if (![].concat(x.basis || []).filter(Boolean).length) warn(`${w}: basis(근거)가 없다 — 값마다 코드 위치나 까닭을 적는다`);
  if (x.count) { // 저절로 세는 값(엔진 1.7) — 적은 숫자가 있으면 쓰이지 않으니 지우게 한다
    if (!model.countIns) err(`${w}: count가 있는데 이 엔진은 저절로 세지 못한다 (엔진 1.7 이상이 필요하다)`);
    const bad = x.type === 'heatmap' ? arr(x.count).length !== arr(x.cols).length || arr(x.count).some(c => !['links', 'steps'].includes(c)) : x.count !== (x.type === 'bar' ? 'state' : 'calls');
    if (bad) err(`${w}: count는 열지도면 cols 수만큼 'links' · 'steps', 막대면 'state', 흐름도면 'calls'`);
    if (x.values || x.items || x.links) warn(`${w}: count가 세므로 values · items · links는 지운다`);
    if (model.countIns && !bad) x = model.countIns(B, x);
  }
  if (x.type === 'heatmap') {
    const rows = arr(x.rows), cols = arr(x.cols), vals = arr(x.values);
    const sc = Object.assign({ min: 1, max: 3 }, x.scale);
    if (!rows.length || !cols.length) err(`${w}: rows · cols가 비었다`);
    if (vals.length !== rows.length) err(`${w}: values의 줄 수 ${vals.length}가 rows ${rows.length}와 다르다`);
    if (!(sc.max > sc.min)) err(`${w}: scale의 max가 min보다 커야 한다`);
    vals.forEach((r, i) => {
      if (!Array.isArray(r) || r.length !== cols.length) err(`${w}: values ${i + 1}째 줄의 칸 수가 cols ${cols.length}와 다르다`);
      else r.forEach((v, j) => { if (v === null) return; if (!isNum(v)) err(`${w}: values[${i}][${j}]가 숫자가 아니다 (${JSON.stringify(v)}) — 모르면 null`); else if (v < sc.min || v > sc.max) err(`${w}: values[${i}][${j}]=${v}이 scale ${sc.min}~${sc.max} 밖이다`); });
    });
    if (!arr(x.rubric).length) warn(`${w}: rubric(값의 기준)이 없다 — 1이 무엇이고 3이 무엇인지 적는다`);
    arr(x.notes).forEach(([r, c], i) => { if (!rows.includes(r) || !cols.includes(c)) err(`${w}: notes ${i + 1}의 [${r}, ${c}]가 rows · cols에 없다`); });
  } else if (x.type === 'bar') {
    if (!arr(x.items).length) err(`${w}: items가 비었다`);
    arr(x.items).forEach((it, i) => { if (!Array.isArray(it) || it.length < 2 || !isNum(it[1]) || it[1] < 0) err(`${w}: items ${i + 1}은 [이름, 0 이상의 숫자]여야 한다`); });
  } else if (x.type === 'sankey') {
    const ls = arr(x.links);
    if (!ls.length) err(`${w}: links가 비었다`);
    const next = {};
    ls.forEach(([a, b, v], i) => {
      if (!a || !b || !isNum(v) || v <= 0) err(`${w}: links ${i + 1}은 [보내는 쪽, 받는 쪽, 0보다 큰 숫자]여야 한다`);
      else if (a === b) err(`${w}: links ${i + 1}이 자기 자신으로 돌아온다 (${a})`);
      else (next[a] = next[a] || []).push(b);
    });
    // 돌고 도는 길은 한 줄로 못 그린다 — 깊이 우선으로 찾는다
    const seen = {}, cyc = n => { if (seen[n] === 1) return true; if (seen[n] === 2) return false; seen[n] = 1; const c = (next[n] || []).some(cyc); seen[n] = 2; return c; };
    if (Object.keys(next).some(cyc)) err(`${w}: links에 돌고 도는 길이 있다 — 흐름도는 한 방향이어야 한다`);
  }
});
// 판단 차트 창(layout 'insight') — 그릴 차트 id가 insights에 있어야 한다
frames.filter(f => f.layout === 'insight').forEach(f => {
  const ids = arr(f.insights);
  if (!ids.length && !arr(B.insights).length) err(`창 ${f.id}: layout 'insight'인데 그릴 insights가 하나도 없다`);
  ids.forEach(id => { if (!insId.has(id)) err(`창 ${f.id}: insights의 ${id}가 B.insights에 없다`); });
});
arr(B.screens).forEach((x, i) => { arr(x.els).forEach(id => { if (!eid.has(id)) err(`화면 ${i + 1}: 없는 상자 ${id}`); }); if (x.uc && !uid.has(x.uc)) err(`화면 ${i + 1}: 없는 유즈케이스 ${x.uc}`); });
const cid = dup(arr(B.cards).map(x => x.id), '카드');
arr(B.cards).forEach(x => {
  const f = frames.find(f => f.id === x.f);
  if (!f) err(`카드 ${x.id}: 없는 창 ${x.f}`); else if (f.layout !== 'cards') err(`카드 ${x.id}: 창 ${x.f}의 layout이 'cards'가 아니다`);
  if (!x.n) warn(`카드 ${x.id}: 이름(n)이 없다`);
  if (x.s && !ST.includes(x.s)) err(`카드 ${x.id}: 모르는 상태 ${x.s}`);
  arr(x.els).forEach(id => { if (!eid.has(id)) err(`카드 ${x.id}: 없는 상자 ${id}`); });
  arr(x.to).forEach(id => { if (!cid.has(id)) err(`카드 ${x.id}: to의 ${id}가 카드에 없다`); });
  if (x.img && !/^(data:|https?:|\.|\/)|\.(png|jpe?g|webp|gif|svg)$/i.test(x.img) && !(B.images || {})[x.img]) err(`카드 ${x.id}: images에 없는 그림 ${x.img}`);
  arr(x.sections).forEach((c, i) => { if (!['p', 'say', 'list', 'code'].some(k => k in c)) err(`카드 ${x.id} ${i + 1}칸: p · say · list · code 중 하나가 있어야 한다`); });
});
frames.filter(f => f.notes && !f.notes.collection).forEach(f => err(`창 ${f.id}: notes에는 collection이 있어야 한다`));
arr(B.matrixRows).forEach(id => { if (!eid.has(id)) err(`matrixRows: 없는 상자 ${id}`); });
arr(B.arrange).forEach(col => arr(col).forEach(row => (Array.isArray(row) ? row : [row]).forEach(id => { if (!fid.has(id)) err(`arrange: 없는 창 ${id}`); })));
if (B.lang !== undefined && !['ko', 'en'].includes(B.lang)) err(`lang: 모르는 말 ${B.lang} — ko · en 가운데 하나(없으면 ko)`);
if (B.states !== undefined) {
  if (!B.states || typeof B.states !== 'object' || Array.isArray(B.states)) err("states: {done: '있음', todo: '없음'} 꼴이어야 한다");
  else Object.entries(B.states).forEach(([k, v]) => {
    if (!ST.slice(0, 5).includes(k)) err(`states: 모르는 상태 ${k} (done · part · todo · cand · gone)`);
    else if (typeof v !== 'string') err(`states.${k}: 상태 이름은 글이어야 한다`);
    else if (/[<>]/.test(v)) err(`states.${k}: 상태 이름에 < >를 쓰지 않는다`);
  });
}
if (B.texts !== undefined) {
  if (!B.texts || typeof B.texts !== 'object' || Array.isArray(B.texts)) err("texts: {en: 'board-text.en.js'} 꼴이어야 한다");
  else Object.entries(B.texts).forEach(([k, t]) => {
    if (!['ko', 'en'].includes(k)) err(`texts: 모르는 말 ${k} — ko · en 가운데 하나`);
    else if (k === (B.lang || 'ko')) err(`texts.${k}: 보드의 말과 같다 — 글 표는 다른 말로 옮긴 것이다`);
    else [].concat(t).filter(x => !/^(https?:|data:)/.test(x)).forEach(x => { if (!fs.existsSync(path.resolve(path.dirname(dataFile), String(x)))) warn(`texts.${k}: 글 표 파일이 없다 — ${x} (없으면 언어 단추가 안 나오고 보드의 말로 열린다)`); });
  });
}
if (B.start && !fid.has(B.start)) err(`start: 없는 창 ${B.start}`);

// 다이어그램(diagrams) — 그리개(engine/v1/diagram.js)의 점검을 그대로 쓴다: 없는 id · 모르는 종류 · 다중도 꼴 · 겹친 자리 · 한도. diagrams가 없는 보드는 여기를 지나친다
let diaN = 0;
if (B.diagrams && typeof B.diagrams === 'object') {
  const list = Array.isArray(B.diagrams) ? B.diagrams.map(d => [d && d.id, d]) : Object.entries(B.diagrams), dgFile = path.join(path.dirname(engineFile), 'diagram.js');
  diaN = list.length;
  if (!fs.existsSync(dgFile)) warn(`diagrams가 ${diaN}개 있는데 그리개(${dgFile})가 없어 다이어그램은 점검하지 못했다`);
  else {
    const w2 = { BOARD: B }; new Function('window', fs.readFileSync(dgFile, 'utf8'))(w2); // 우리 그리개라 따로 떼어 낸 칸(vm)에 넣지 않는다 — 넣으면 배열 하나를 부를 때마다 느려진다. 보드 내용은 위에서 vm으로 읽는다
    list.forEach(([id, d]) => { const r = w2.ArchiDiagram.check(Object.assign({}, d, { id }), B); r.errs.forEach(err); r.warns.forEach(warn); });
  }
}

// 요구 번호 따라가기 — reqs 칸(그림 · 마디 · 순서도 · 객체 · 놓이는 곳 · 데이터 · 카드 · wp 상자). ab check(rust/src/reqs.rs)와 같은 규칙 · 같은 글 · 같은 차례다. 고치면 둘 다 고친다
{
  const NO = /^[A-Z][A-Z0-9]{0,5}-\d{1,4}(\.\d{1,3})?$/;
  const owners = new Map(), used = new Set(), own = (no, x) => owners.set(no, [...(owners.get(no) || []), x]);
  els.filter(x => x.t === 'requirement' && typeof x.no === 'string' && NO.test(x.no)).forEach(x => own(x.no, {id: x.id, s: x.s}));
  arr(B.usecases).filter(u => typeof u.no === 'string' && NO.test(u.no)).forEach(u => own(u.no, {id: u.id, s: ''}));
  owners.forEach((xs, no) => { if (xs.length > 1) err(`요구 번호 ${no}가 겹친다: ${xs.map(x => x.id).join(' · ')} — 한 번호는 요구 하나에만 쓴다`); });
  const look = (w, v) => {
    if (v == null) return;
    if (!Array.isArray(v) || !v.every(r => typeof r === 'string')) { err(`${w}: reqs는 번호 글의 배열이다 — reqs: ['FR-1']`); return; }
    const seen = new Set();
    v.forEach(r => {
      if (seen.has(r)) { warn(`${w}: reqs에 ${r}가 두 번 있다`); return; }
      seen.add(r);
      if (!NO.test(r)) warn(`${w}: reqs의 ${r}는 번호 꼴이 아니다 — FR-1 · NFR-2 · FR-3.1처럼 대문자 접두와 숫자로 쓴다`);
      else if (!owners.has(r)) err(`${w}: reqs의 ${r}는 요구 상자에 없다 — 번호를 고치거나 요구 상자를 더한다`);
      else { used.add(r); if (owners.get(r).every(x => x.s === 'gone')) warn(`${w}: reqs의 ${r}는 뺀 요구(gone)다 — 번호를 지우거나 다른 요구로 바꾼다`); }
    });
  };
  els.filter(x => x.reqs != null).forEach(x => { if (x.t === 'wp') look(`상자 ${x.id}`, x.reqs); else warn(`상자 ${x.id}: reqs는 일 묶음(wp) 상자에만 둔다 — 요구와는 realization 선으로 잇는다`); });
  arr(B.cards).forEach(x => look(`카드 ${x.id}`, x.reqs));
  arr(B.usecases).forEach(u => look(`순서도 ${u.id}`, u.reqs));
  Object.entries(objs).forEach(([id, o]) => look(`객체 ${id}`, o && o.reqs));
  arr(DMAP && DMAP.stores).forEach(x => look(`놓이는 곳 ${x.id}`, x.reqs));
  arr(DMAP && DMAP.data).forEach(x => look(`데이터 ${x.id}`, x.reqs));
  const dias = !B.diagrams || typeof B.diagrams !== 'object' ? [] : Array.isArray(B.diagrams) ? B.diagrams.map(d => [d && d.id != null ? d.id : '', d]) : Object.entries(B.diagrams);
  dias.forEach(([id, d]) => { if (!d || typeof d !== 'object') return; look(`그림 ${id}`, d.reqs); arr(d.nodes).forEach(n => n && look(`그림 ${id} 마디 ${n.id == null ? '' : n.id}`, n.reqs)); });
  // 요구가 있음 · 일부인데 아무것도 닿지 않으면(선 · reqs · tests 모두 없음) 끊김. 선은 있는데 채우는 선(realization)만 없으면 예전 경고
  const rel = arr(B.relations).map(r => Array.isArray(r) ? r : [r.from, r.to, r.type]);
  els.filter(x => x.t === 'requirement' && (x.s === 'done' || x.s === 'part')).forEach(x => {
    if (!rel.some(r => r[0] === x.id || r[1] === x.id) && !arr(x.tests).length && !(typeof x.no === 'string' && used.has(x.no))) warn(`요구 ${x.id}: 상태가 ${x.s}인데 어디에도 이어지지 않았다 — 채우는 상자에서 realization 선을 잇거나, 그림 · 순서도의 reqs에 번호를 적거나, tests를 적는다`);
    else if (!rel.some(r => r[1] === x.id && r[2] === 'realization')) warn(`요구 ${x.id}: 상태가 ${x.s}인데 이 요구를 채우는 상자가 없다 — 채우는 상자에서 realization 선을 잇는다`);
  });
}


warns.forEach(t => console.log('경고 ·', t));
errs.forEach(t => console.log('잘못 ·', t));
if (arr(B.pres).length) { const n = [...arr(B.pres).map(x => x.say || '').join('').replace(/\s/g, '')].length; console.log(`발표 ${B.pres.length}걸음 · 할 말 ${n}자 — 약 ${Math.floor(n / 240)}분 ${Math.round(n / 4) % 60}초 (공백 뺀 4자에 1초)`); }
// 상자를 누르면 나오는 칸이 비었나 — 서로 다른 것 하나에 설명 한 벌. 세기만 하고 막지 않는다
{
  const at = Object.fromEntries(els.map(x => [x.id, x])), has = (x, f) => !!x && f(x);
  const text = x => !!(x.d || (x.rep && [].concat(x.rep.p || []).join(''))), show = x => !!(x.rep && ['img', 'dia', 'of', 'table', 'rows'].some(k => [].concat(x.rep[k] || []).length));
  const things = new Map();   // 따로 적은 설명이 없으면 see가 가리키는 것과 같은 것으로 본다
  els.forEach(x => { const to = !x.rep && (at[x.see] || objs[x.see]) ? x.see : x.id; things.set(to, [...(things.get(to) || []), x]); });
  let noText = 0, noShow = 0;
  things.forEach((xs, k) => {
    const o = objs[k];
    if (!has(at[k], text) && !has(o, y => y.one) && !xs.some(text)) noText++;
    if (!has(at[k], show) && !has(o, y => arr(y.parts).length || y.table)) noShow++;
  });
  console.log(`상자를 누르면 나오는 설명 — 서로 다른 것 ${things.size}개 · 설명이 빈 것 ${noText}개 · 표나 그림이 없는 것 ${noShow}개${noText + noShow ? ' (경고: 상자의 rep에 글 · 표 · 원본을 적는다)' : ''}`);
}
console.log(`창 ${frames.length} · 상자 ${els.length} · 관계 ${arr(B.relations).length} · 유즈케이스 ${arr(B.usecases).length} · 객체 ${Object.keys(objs).length} · 데이터 ${DMAP ? arr(DMAP.data).length : 0} · 판단 ${arr(B.insights).length} · 카드 ${arr(B.cards).length}${diaN ? ` · 다이어그램 ${diaN}` : ''} — 잘못 ${errs.length} · 경고 ${warns.length}`);
process.exit(errs.length ? 1 : 0);
