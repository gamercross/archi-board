#!/usr/bin/env node
// 다이어그램 그리개 시험 — engine/v1/diagram.js가 그린 그림을 자리(layout)로 받아 본다. 브라우저 없이 돈다.
//   · 글자가 제 마디 안에 드는지 · 글자끼리 겹치지 않는지 · 선이 남의 마디를 뚫거나 글자 위를 지나지 않는지
//   · 같은 입력이면 같은 그림인지 · 표준 표기(빈 삼각 · 마름모 · 점선)가 그려지는지 · 점검이 잘못을 잡는지
//   · 보드에서 저절로 나오는 그림(of · from)이 원천과 어긋나지 않는지
//   · 엔진 화면 틀(1.8 네 귀퉁이) — 늘 보이는 단추 수(1440에서 7 이하 · 390에서 4 이하)와 위쪽 높이. 글로 세고, playwright-cli가 있으면 열어서도 센다
//   · 영어(lang: 'en') — 같은 검사에 더해 끊긴 낱말 · 남은 한글이 없는지, 그리개의 한국어 표와 영어 표가 짝이 맞는지
// 견본: docs/board/diagrams.js(아키보드 자기 자신) + 메모 앱 보드 + 안내 글(references/diagrams.md)의 예 + 아래 작은 견본. 보통 글자 · 발표 칸(큰 글자 · 눕힘) · 크게 보기(큰 글자 · 세움) 셋 다 본다.
// 쓰는 법: node tools/test-diagram.mjs [--no-browser]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// 우리 파일이라 보통 함수로 부른다 — 따로 떼어 낸 칸(vm)에서 그리면 열 배쯤 느리다. 함수는 한 번만 읽어 두고, 부를 때마다 엔진과 보드가 새로 생긴다
const FN = {}, run1 = (f, w) => (FN[f] || (FN[f] = new Function('window', read(f) + '\n//# sourceURL=' + f)))(w);
const load2 = fs2 => { const w = {}; fs2.concat('engine/v1/diagram.js').forEach(f => run1(f, w)); return w; }, load = () => load2(['docs/board/board-data.js', 'docs/board/diagrams.js']);
const W = load(), A = W.ArchiDiagram, B = W.BOARD;
const fails = [], bad = (w, t) => fails.push(`${w}: ${t}`);
let count = 0;

// 작은 견본 — 견본 보드에 없는 표기까지 한 번씩 그려 본다
const EXTRA = {
  x_class_all_marks: { type: 'class', nodes: [
    { id: 'a', n: '도형', st: 'interface', row: 0, col: 1, ops: ['넓이(): Integer'] }, { id: 'b', n: '네모', row: 1, col: 0, attrs: ['가로: Integer = 1', '/ 넓이: Integer'] }, { id: 'c', n: '동그라미', row: 1, col: 2, attrs: [{ n: '반지름', t: 'Integer', d: 1 }], ops: [{ n: '키우기', params: ['배: Integer'], ret: 'Boolean' }] },
    { id: 'd', n: '그림판', row: 0, col: 0 }, { id: 'e', n: '붓', row: 0, col: 2 }, { id: 'f', n: '놓임', row: 2, col: 1, attrs: ['자리: Integer'] } ],
    edges: [['b', 'a', 'real'], ['c', 'a', 'gen'], ['d', 'b', 'agg', '모은다', { a: '1', b: '0..*' }], ['e', 'c', 'dep', '그린다'], ['d', 'a', 'dir', '쓴다'], ['b', 'c', 'assoc', '겹친다', { a: '0..*', ra: '아래', b: '0..*', rb: '위', cls: 'f' }], ['c', 'c', 'assoc', '품는다', { a: '0..1', ra: '밖', b: '0..*', rb: '안' }]] },
  x_class_auto: { type: 'class', nodes: [{ id: 'p', n: '부모' }, { id: 'q', n: '자식 하나' }, { id: 'r', n: '자식 둘' }, { id: 's', n: '따로' }], edges: [['q', 'p', 'gen'], ['r', 'p', 'gen'], ['p', 's', 'assoc']] },
  x_state: { type: 'state', nodes: [{ id: 'i', k: 'start' }, { id: 'a', n: '꺼짐' }, { id: 'c', k: 'choice' }, { id: 'b', n: '켜짐', acts: ['entry / 불을 켠다', 'do / 시간을 잰다', 'exit / 불을 끈다'] }, { id: 'z', k: 'end' }],
    edges: [['i', 'a'], ['a', 'c', 'tr', '누름'], ['c', 'b', 'tr', { guard: '전기가 있으면' }], ['c', 'a', 'tr', { guard: '없으면' }], ['b', 'a', 'tr', { ev: '시간이 다 됨', act: '소리를 낸다' }], ['b', 'z', 'tr', '뽑음']] },
  x_usecase: { type: 'usecase', system: '가게', nodes: [{ id: 'u', k: 'actor', n: '손님', sub: '주 액터' }, { id: 'v', k: 'actor', n: '단골' }, { id: 'o', n: '주문한다' }, { id: 'p', n: '결제한다' }, { id: 'q', n: '쿠폰을 쓴다' }, { id: 'w', k: 'actor', n: '카드사' }],
    edges: [['u', 'o'], ['v', 'u', 'gen'], ['o', 'p', 'include'], ['q', 'p', 'extend'], ['p', 'w']] },
  x_sequence: { type: 'sequence', lifelines: [{ id: 'u', n: '손님', k: 'actor' }, { id: 'a', n: '가게' }, { id: 'b', n: '창고', l: 'tec' }],
    msgs: [['u', 'a', '주문한다'], ['a', 'b', '재고를 묻는다'], ['b', 'a', '있다', { r: true }], ['a', 'a', '값을 셈한다'], ['a', 'b', '꺼내 달라고 한다', { async: true }], ['a', 'u', '영수증', { r: true }]],
    frames: [{ k: 'alt', from: 2, to: 4, guard: '재고가 있으면', else: [{ at: 4, guard: '없으면' }] }, { k: 'loop', from: 1, to: 2, guard: '물건마다' }] },
  x_timing: { type: 'timing', lanes: [{ id: 'u', n: '손님' }, { id: 'w', n: '화면' }, { id: 's', n: '서버', l: 'tec' }, { id: 'd', n: '저장소', l: 'tec' }],
    events: [['', 'w', '목록을 보여 준다'], ['0초', 'u', '주문 단추를 누른다', { press: true }], ['0초', 'w', '단추를 잠그고 "보내는 중"을 띄운다'], ['1초', 's', '재고를 확인한다'], ['', 'd', '주문 한 줄을 적어 둔다'], ['2초', 'w', '끝났다고 알린다'], ['5초', 'u', '취소를 누른다', { press: true }], ['', 'u', '화면을 닫는다']] },
  x_package: { type: 'package', nodes: [{ id: 'ui', n: '화면' }, { id: 'core', n: '셈', st: 'framework', row: 1, col: 0 }, { id: 'kit', n: '도구 모음', sub: ['날짜', '돈'], row: 1, col: 1 }, { id: 'io', n: '저장', row: 2, col: 0 }], groups: [{ id: 'app', n: '가게 앱', ids: ['ui', 'core'] }],
    edges: [['ui', 'core', 'import'], ['core', 'kit', 'access'], ['core', 'io'], ['ui', 'kit', 'merge']] },
  x_package_auto: { type: 'package', of: 'objects' },
  x_deploy: { type: 'deployment', nodes: [{ id: 'pc', k: 'node', n: '손님의 전화', st: 'device', sub: '브라우저', row: 0, col: 0 }, { id: 'app', n: '가게.js', st: 'artifact', row: 0, col: 1 }, { id: 'run', k: 'comp', n: '가게 서버', row: 1, col: 1 }, { id: 'db', k: 'node', n: '창고 DB', row: 1, col: 3 }, { id: 'later', n: '앱 알림', todo: true, row: 0, col: 2 }],
    groups: [{ id: 'srv', n: '서버', st: 'device', ids: ['app', 'run', 'later'] }], edges: [['pc', 'app', 'comm', 'HTTPS'], ['app', 'run', 'manifest'], ['run', 'db', 'comm', 'SQL']] },
  x_comm: { type: 'communication', lifelines: [{ id: 'u', n: '손님', k: 'actor' }, { id: 'a', n: '가게' }, { id: 'b', n: '창고', l: 'tec' }, { id: 'c', n: '카드사' }, { id: 'd', n: '배달' }, { id: 'e', n: '알림' }],
    msgs: [['u', 'a', '주문한다'], ['a', 'b', '재고를 묻는다'], ['b', 'a', '있다', { r: true }], ['a', 'a', '값을 셈한다'], ['a', 'c', '돈을 청한다'], ['a', 'd', '보내 달라고 한다'], ['d', 'e', '도착을 알린다'], ['e', 'u', '도착했다고 알린다']], frames: [{ k: 'loop', from: 1, to: 2, guard: '물건마다' }, { k: 'opt', from: 4, to: 4, guard: '카드면' }] },
  x_comm_two: { type: 'communication', lifelines: [{ id: 'u', n: '손님' }, { id: 'a', n: '가게' }], msgs: [['u', 'a', '주문한다'], ['a', 'u', '영수증']] },
  x_activity: { type: 'activity', lanes: [{ id: 'l1', n: '브라우저' }, { id: 'l2', n: '엔진' }],
    nodes: [{ id: 's', k: 'start', lane: 'l1' }, { id: 'a', n: '쪽을 연다', lane: 'l1' }, { id: 'f', k: 'fork', lane: 'l2' }, { id: 'b', n: '보드를 그린다', lane: 'l2', row: 3 }, { id: 'c', n: '그리개를 불러온다', lane: 'l1', row: 3 }, { id: 'o', k: 'object', n: '내용 파일', lane: 'l1', row: 4 },
      { id: 'j', k: 'join', lane: 'l2', row: 5 }, { id: 'd', k: 'decision', lane: 'l2', row: 6 }, { id: 'e', n: '그림 자리를 채운다', lane: 'l2', row: 7 }, { id: 'x', k: 'flowend', lane: 'l1', row: 7 }, { id: 'z', k: 'end', lane: 'l2', row: 8 }],
    edges: [['s', 'a'], ['a', 'f'], ['f', 'b'], ['f', 'c'], ['c', 'o', 'oflow'], ['o', 'j', 'oflow'], ['b', 'j'], ['j', 'd'], ['d', 'e', 'flow', '[그림이 있으면]'], ['d', 'x', 'flow', '[아니면]'], ['e', 'z']] }
};
// 보드에서 바로 나오는 그림 — 객체 안쪽(부품이 있는 객체 모두 · 부품 속까지)과 이어진 것(선이 많은 상자 여덟)
const OBJ = (B.objectMap && B.objectMap.objects) || {}, AUTO = {};
Object.keys(OBJ).filter(k => (OBJ[k].parts || []).length).forEach(k => { AUTO['in_' + k] = { type: 'composite', of: k }; OBJ[k].parts.filter(p => (p.parts || []).length).forEach(p => { AUTO[`in_${k}_${p.id}`] = { type: 'composite', of: k + '/' + p.id }; }); });
const REL = B.relations.map(r => (Array.isArray(r) ? r : [r.from, r.to, r.type])), DEG = {}; REL.forEach(([a, b]) => { DEG[a] = (DEG[a] || 0) + 1; DEG[b] = (DEG[b] || 0) + 1; });
Object.keys(DEG).sort((a, b) => DEG[b] - DEG[a] || (a < b ? -1 : 1)).slice(0, 8).forEach(k => { AUTO['ctx_' + k] = { type: 'context', of: k }; });
const SPECS = Object.assign({}, B.diagrams, EXTRA, AUTO);

const inside = (t, b, pad) => t.x >= b.x - pad && t.y >= b.y - pad && t.x + t.w <= b.x + b.w + pad && t.y + t.h <= b.y + b.h + pad;
const cross = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;   // 1px 넘게 겹치면 겹침
const segs = e => e.pts.slice(1).map((p, i) => ({ x: Math.min(p[0], e.pts[i][0]), y: Math.min(p[1], e.pts[i][1]), w: Math.abs(p[0] - e.pts[i][0]), h: Math.abs(p[1] - e.pts[i][1]) }));
const segHit = (s, b, pad) => s.x + s.w > b.x + pad && s.x < b.x + b.w - pad && s.y + s.h > b.y + pad && s.y < b.y + b.h - pad;

// 그림마다 글자 · 선 · 자리를 본다. 보드가 둘(아키보드 · 메모 앱)이라 보드도 함께 받는다
// 안내 글(diagrams.md)의 예 — 메모 앱 보드에 그대로 넣어 그려 본다. 예가 낡으면 여기서 걸린다
const MEMO = load2(['examples/memo/board-data.js']).BOARD, GUIDE = read('skills/archi-board/references/diagrams.md'), DOC = {};
[...GUIDE.matchAll(/```js\n(diagrams: [\s\S]*?)```/g)].forEach(m => Object.entries(new Function(`return {${m[1]}}`)().diagrams).forEach(([k, v]) => { if (DOC[k] || MEMO.diagrams[k]) bad('diagrams.md', `예의 id ${k}가 겹친다`); DOC[k] = v; }));
{ const want = Object.keys(A.types).filter(k => !A.types[k].later && k !== 'context'), got = new Set(Object.values(DOC).map(d => d.type));
  want.forEach(k => { if (!got.has(k)) bad('diagrams.md', `${k}의 예가 없다`); if (!GUIDE.includes(`| \`${k}\` | `)) bad('diagrams.md', `${k}가 표에 없다`); const row = GUIDE.split('\n').find(l => l.includes(`| \`${k}\` | `) && / \d+ · \d+ \|$/.test(l)); if (!row || !row.endsWith(` ${A.types[k].max.join(' · ')} |`)) bad('diagrams.md', `${k}의 한도가 엔진(${A.types[k].max.join(' · ')})과 다르다`); }); }
const RUN = Object.entries(SPECS).map(([id, spec]) => [id, spec, B]).concat(Object.entries(Object.assign({}, MEMO.diagrams, DOC)).map(([id, spec]) => ['메모 ' + id, spec, MEMO]));
// 영어 — 보드의 글을 글 표(board-text.en.js)로 바꾼 보드. 같은 그림을 lang: 'en'으로 그려 같은 검사를 받는다
const EN = (() => { const w = {}; run1('docs/board/board-text.en.js', w); const T = w.BOARD_TEXT.en, t = v => (typeof v === 'string' ? (Object.hasOwn(T, v) ? T[v] : v) : Array.isArray(v) ? v.map(t) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, t(x)])) : v); return t(B); })();
Object.entries(Object.assign({}, EN.diagrams, AUTO)).forEach(([id, spec]) => RUN.push([id, spec, EN, 'en']));
// 끊긴 낱말 — 그림에 나온 영어 낱말은 모두 내용이나 그리개의 글에 통째로 있어야 한다(Drawi · ng처럼 끊기면 없는 낱말이 된다)
const HAN = /[ㄱ-ㅎㅏ-ㅣ가-힣]/, runs = s => String(s).match(/[A-Za-z]+/g) || [], MARK = 'loop alt opt entry exit do PK FK include extend import access merge deploy manifest refine satisfy verify derive trace requirement testCase interface';
const enText = (w, spec, L) => {
  const src = new Set(runs(JSON.stringify(A.resolve(spec, EN, { lang: 'en' })) + JSON.stringify(A.text.en) + A.text.en.more(0) + A.text.en.commNote('') + MARK));
  L.texts.forEach(t => { if (HAN.test(t.s)) bad(w, `영어 그림에 한글이 남았다 — "${t.s}"`); runs(t.s).forEach(x => { if (!src.has(x)) bad(w, `낱말이 끊겼다 — "${t.s}"의 ${x}`); }); });
};
for (const [id0, spec, B, lang] of RUN) {
  const id = lang ? '영어 ' + id0 : id0, c = A.check(Object.assign({ id: id0 }, spec), B, { lang });
  if (lang && HAN.test(c.errs.concat(c.warns).join())) bad(id, '영어 점검 글에 한글이 남았다');
  if (B === MEMO || lang) c.warns.forEach(e => bad(id, `점검 경고 — ${e}`));
  c.errs.forEach(e => bad(id, `점검 잘못 — ${e}`));
  if (spec.model) continue;                       // 원본은 그리지 않는다
  // 보통(옆 칸) · 발표 칸(큰 글자, 가로로 눕힘) · 크게 보기(큰 글자, 세운 그대로)
  for (const [big, wide, tag] of [[false, false, ''], [true, true, '(발표 칸)'], [true, false, '(크게 보기)']]) {
    count++;
    const w = `${id}${tag}`, L = A.layout(spec, { board: B, big, wide, lang }), byId = Object.fromEntries(L.nodes.concat(L.groups).map(n => [n.id, n]));
    if (lang) enText(w, spec, L);
    L.warns.filter(t => !/그림 폭이/.test(t)).forEach(t => bad(w, `자리 경고 — ${t}`));
    if (!L.nodes.length) bad(w, '마디가 하나도 안 그려졌다');
    // 1) 글자가 제 마디(묶음 · 레인) 안에 든다
    L.texts.filter(t => t.own).forEach(t => { const b = byId[t.own]; if (!b) bad(w, `글 "${t.s}"의 마디 ${t.own}가 없다`); else if (!inside(t, b, 1.5)) bad(w, `글 "${t.s}"가 마디 ${t.own} 밖으로 나간다`); });
    // 2) 글자끼리 겹치지 않는다
    L.texts.forEach((t, i) => L.texts.slice(i + 1).forEach(u => { if (cross(t, u)) bad(w, `글 "${t.s}"와 "${u.s}"가 겹친다`); }));
    // 3) 마디 밖의 글(선의 말 · 다중도)은 마디를 덮지 않는다
    L.texts.filter(t => !t.own).forEach(t => L.nodes.forEach(n => { if (cross(t, n)) bad(w, `글 "${t.s}"가 마디 ${n.id}를 덮는다`); }));
    // 4) 마디끼리 겹치지 않는다
    L.nodes.forEach((n, i) => L.nodes.slice(i + 1).forEach(m => { if (cross(n, m)) bad(w, `마디 ${n.id}와 ${m.id}가 겹친다`); }));
    // 5) 선은 꺾은선(가로 · 세로)이고, 남의 마디를 뚫지 않고, 글자 위를 지나지 않는다
    L.edges.forEach(e => {
      const tag = `선 ${e.a} → ${e.b}`;
      e.pts.slice(1).forEach((p, i) => { if (Math.abs(p[0] - e.pts[i][0]) > .05 && Math.abs(p[1] - e.pts[i][1]) > .05) bad(w, `${tag}: 비스듬한 토막이 있다`); });
      segs(e).forEach(s => {
        L.nodes.forEach(n => { if (n.id !== e.a && n.id !== e.b && segHit(s, n, 1)) bad(w, `${tag}가 마디 ${n.id}를 뚫는다`); });
        L.texts.forEach(t => { if (t.role !== 'num' && !(t.own && (t.own === e.a || t.own === e.b)) && segHit(s, t, 1.5)) bad(w, `${tag}가 글 "${t.s}" 위를 지난다`); });
      });
    });
    // 5-1) 갈림 마디(마름모)에서 나가는 갈래는 서로 다른 꼭짓점에서 나가고, 첫 토막이 겹치지 않는다 — 어느 갈래인지 헷갈리지 않게
    L.nodes.filter(n => n.shape === 'diamond').forEach(n => { const outs = L.edges.filter(e => e.a === n.id && e.b !== n.id);
      outs.forEach((e, i) => outs.slice(i + 1).forEach(o => { if (Math.hypot(e.pts[0][0] - o.pts[0][0], e.pts[0][1] - o.pts[0][1]) < 2) bad(w, `갈림 마디 ${n.id}의 두 갈래(→ ${e.b} · → ${o.b})가 같은 꼭짓점에서 나간다`); })); });
    // 6) 같은 입력이면 같은 그림 — 같은 엔진으로 두 번, 새로 불러온 엔진으로 한 번
    const s1 = A.svg(spec, { board: B, big, wide, lang });
    if (lang && HAN.test(s1)) bad(w, '영어 SVG(제목 · 설명)에 한글이 남았다');
    if (s1 !== A.svg(spec, { board: B, big, wide, lang })) bad(w, '두 번 그리면 그림이 다르다');
    if (!big) { const W2 = load(); if (s1 !== W2.ArchiDiagram.svg((B !== MEMO && !lang && W2.BOARD.diagrams[id]) || JSON.parse(JSON.stringify(spec)), { board: B === MEMO || lang ? B : W2.BOARD, lang })) bad(w, '엔진을 새로 불러오면 그림이 다르다'); }
    // 7) 마디마다 <g data-n> — 보드가 누르기를 붙이는 자리
    L.nodes.forEach(n => { const dn = n.dn || n.id; if (!s1.includes(`data-n="${dn}"`)) bad(w, `마디 ${n.id}에 data-n(${dn})이 없다`); });
    // 옆 칸(폭 750)에 들어가는 그림은 그 폭에서 글자가 14px보다 작아지지 않는다
    if (!big && AUTO[id0] && L.w > 750) bad(w, `폭이 ${Math.round(L.w)}이다 — 옆 칸(750)에서 글자가 14px보다 작아진다`);
    if (/NaN|undefined|Infinity/.test(s1)) bad(w, 'SVG에 깨진 숫자(NaN · undefined)가 있다');
  }
}

/* ───────── 표준 표기 ───────── */
{
  const s = A.svg(EXTRA.x_class_all_marks), n = k => s.split(`class="${k}"`).length - 1;
  if (n('g-mh') < 3) bad('표기', '빈 삼각(일반화 · 실현) · 빈 마름모(집합)가 모자란다');
  if (n('g-ln g-da') < 3) bad('표기', '점선(실현 · 의존 · 연관 클래스)이 모자란다');
  if (!s.includes('«interface»') || !s.includes('/ 넓이: Integer') || !s.includes('키우기(배: Integer): Boolean') || !s.includes('반지름: Integer = 1')) bad('표기', '클래스의 스테레오타입 · 파생 속성 · 오퍼레이션 꼴이 안 나온다');
  const L = A.layout(EXTRA.x_class_all_marks);
  if (!L.edges.some(e => e.k === 'assoc-class')) bad('표기', '연관 클래스의 점선이 없다');
  ['아래', '위', '밖 0..1', '안 0..*'].forEach(t => { if (!L.texts.some(x => x.s === t)) bad('표기', `역할 이름 "${t}"가 안 나온다`); });
  const c = A.svg(Object.assign({}, EXTRA.x_class_all_marks, { detail: 'concept' }));
  if (c.includes(': Integer') || !c.includes('가로')) bad('표기', '개념 수준(detail: concept)에서는 타입을 떼고 이름만 남아야 한다');
  const st = A.svg(EXTRA.x_state);
  ['entry / 불을 켠다', '[전기가 있으면]', '소리를 낸다'].forEach(t => { if (!st.includes(t)) bad('표기', `상태 다이어그램에 "${t}"가 없다`); });
  const sq = A.svg(EXTRA.x_sequence), u = A.svg(EXTRA.x_usecase);
  if (!sq.includes('>alt<') || !sq.includes('[없으면]') || !sq.includes('>loop<')) bad('표기', '시퀀스의 틀(alt · else · loop)이 안 나온다');
  if (!u.includes('«include»') || !u.includes('«extend»')) bad('표기', '유스케이스의 «include» · «extend»가 안 나온다');
  const tm = A.layout(EXTRA.x_timing), at = id => tm.nodes.find(n => n.id === id);
  if (tm.groups.length !== 2 || tm.edges.some(e => e.b === '~2' || e.b === '~7') || tm.edges.length !== 5) bad('표기', `타이밍의 누름 묶음 ${tm.groups.length} · 잇는 선 ${tm.edges.length} — 묶음 둘, 선 다섯(누름 앞에서는 끊는다)`);
  if (tm.groups[1].y - (tm.groups[0].y + tm.groups[0].h) < 6) bad('표기', '타이밍의 누름 띠 둘이 붙었다');
  if (tm.nodes.filter(n => n.k === 'press').length !== 2 || !(at('~2').y < at('~3').y && at('~3').y < at('~4').y)) bad('표기', '타이밍의 일이 위에서 아래로 차례대로 놓이지 않았다');
  const pk = A.svg(EXTRA.x_package), dp = A.svg(EXTRA.x_deploy), cm = A.svg(EXTRA.x_comm), cl = A.layout(EXTRA.x_comm);
  ['«import»', '«access»', '«merge»', '«framework»', '가게 앱'].forEach(t => { if (!pk.includes(t)) bad('표기', `패키지 다이어그램에 "${t}"가 없다`); });
  ['«device» 서버', '«manifest»', '«artifact»', 'HTTPS'].forEach(t => { if (!dp.includes(t)) bad('표기', `배치 다이어그램에 "${t}"가 없다`); });
  if (dp.split('class="g-todo"').length !== 2) bad('표기', '아직 없는 마디(todo) 하나만 점선이어야 한다');
  ['1: 주문한다', '2*: 재고를 묻는다', '5 [카드면]: 돈을 청한다', ': 가게'].forEach(t => { if (!cm.includes(t)) bad('표기', `커뮤니케이션 다이어그램에 "${t}"가 없다`); });
  // 커뮤니케이션 — 두 참여자 사이의 선은 하나(오간 말은 그 선에 모인다), 방향 화살표는 받는 쪽을 가리킨다
  if (cl.edges.length !== 7) bad('표기', `커뮤니케이션의 선이 ${cl.edges.length}개다 — 짝마다 하나씩 일곱이어야 한다`);
  { const L = A.layout(EXTRA.x_comm_two), u = L.nodes.find(n => n.id === 'u'), a = L.nodes.find(n => n.id === 'a'), one = L.texts.find(t => t.s.includes('1: ')).s, two = L.texts.find(t => t.s.includes('2: ')).s; if (!(u.x < a.x && one[0] === '→' && two[0] === '←')) bad('표기', '커뮤니케이션의 방향 화살표가 받는 쪽을 가리키지 않는다'); }
  const dark = A.svg(EXTRA.x_state, { theme: 'dark' }), auto = A.svg(EXTRA.x_state);
  // 둘째 줄의 작은 글(g-mu)과 이름 글자는 마디 색 일곱 · 바탕 위에서 대비 4.5 이상 — 밝은 화면 · 어두운 화면 둘 다
  const lum = h => { const v = [1, 3, 5].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  ['light', 'dark'].forEach(th => { const s = A.svg(EXTRA.x_package, { theme: th }), col = k => s.match(new RegExp(`--g-${k}:(#[0-9A-Fa-f]{6})`))[1], mu = s.match(/text\.g-mu\{fill:var\(--g-(\w+)\)/)[1];
    ['mot', 'str', 'bus', 'app', 'tec', 'imp', 'pla', 'bg', 'pane'].forEach(k => [['작은 글', mu], ['이름', 'ink']].forEach(([w, t]) => { const c = cr(col(t), col(k)); if (c < 4.5) bad('대비', `${th === 'dark' ? '어두운' : '밝은'} 화면에서 ${w}과 ${k} 색의 대비가 ${c.toFixed(2)}이다(4.5 이상이어야 한다)`); })); });
  if (!dark.includes('#0B5B62') || dark.includes('var(--soft')) bad('색', '어두운 화면(theme: dark)의 색이 아니다');
  if (!auto.includes('var(--l-app,') || !auto.includes('prefers-color-scheme:dark')) bad('색', '엔진의 CSS 변수를 따르지 않는다');
}

/* ───────── 보드에서 저절로 — 원천과 어긋나지 않는다 ───────── */
{
  const R = id => A.resolve(B.diagrams[id], B), msg = m => (Array.isArray(m) ? { a: m[0], b: m[1], t: m[2] } : m);
  for (const [seq, act, uc] of [['seq_create', 'act_create', 'uc_create'], ['seq_follow', 'act_follow', 'uc_first'], ['seq_impact', 'act_impact', 'uc_eval'], ['seq_plan', 'act_plan', 'uc_plan']]) {
    const u = B.usecases.find(x => x.id === uc), s = R(seq), a = R(act);
    if (s.msgs.length !== u.steps.length) bad(seq, `메시지 ${s.msgs.length}개가 순서도 ${uc}의 칸 ${u.steps.length}개와 다르다`);
    s.msgs.map(msg).forEach((m, i) => { if (m.a !== u.steps[i][0] || m.b !== u.steps[i][1] || m.t !== u.steps[i][2]) bad(seq, `메시지 ${i + 1}이 순서도의 칸과 다르다`); });
    const actions = a.nodes.filter(n => !n.k);
    if (actions.length !== u.steps.length) bad(act, `액션 ${actions.length}개가 순서도 ${uc}의 칸 ${u.steps.length}개와 다르다`);
    actions.forEach((n, i) => { if (n.n !== u.steps[i][2] || n.lane !== u.steps[i][0]) bad(act, `액션 ${i + 1}의 말 · 레인이 순서도의 칸과 다르다`); });
    const fr = s.frames || [];
    if (fr.some(f => f.k !== 'loop') && !a.nodes.some(n => n.k === 'decision')) bad(act, '조건 틀이 있는데 선택 마디가 없다');
    if (fr.some(f => f.k === 'loop') && !a.edges.some(e => a.nodes.findIndex(n => n.id === e[1]) < a.nodes.findIndex(n => n.id === e[0]))) bad(act, 'loop 틀이 있는데 되돌아가는 흐름이 없다');
  }
  // 전체 한 장과 기능별 그림 — 같은 원본에서 골라 쓰므로 이름 · 관계 · 다중도가 같다
  const model = B.diagrams.cls_model, key = e => JSON.stringify(e);
  for (const id of ['cls_all', 'cls_create', 'cls_follow', 'cls_impact', 'cls_plan']) {
    const r = R(id);
    r.nodes.forEach(n => { const m = model.nodes.find(x => x.id === n.id); if (!m || m.n !== n.n || key(m.attrs) !== key(n.attrs) || key(m.ops) !== key(n.ops)) bad(id, `클래스 ${n.id}가 원본(cls_model)과 다르다`); });
    r.edges.forEach(e => { if (!model.edges.some(m => m[0] === e[0] && m[1] === e[1] && m[2] === e[2] && m[3] === e[3] && (m[4] || {}).a === (e[4] || {}).a && (m[4] || {}).b === (e[4] || {}).b)) bad(id, `선 ${e[0]} → ${e[1]}이 원본(cls_model)과 다르다`); });
  }
}

/* ───────── 전체 한 장 = 기능별 그림의 클래스를 모은 것 · 도드라지게(hl) ───────── */
{
  const R = id => A.resolve(B.diagrams[id], B), all = R('cls_all').nodes.map(n => n.n).sort(), parts = [...new Set(['cls_create', 'cls_follow', 'cls_impact', 'cls_plan'].flatMap(id => R(id).nodes.map(n => n.n)))].sort();
  if (all.join('|') !== parts.join('|')) bad('cls_all', `전체 한 장의 클래스(${all.length})와 기능별 네 장의 클래스를 모은 것(${parts.length})이 다르다 — ${all.filter(x => !parts.includes(x)).concat(parts.filter(x => !all.includes(x))).join(' · ')}`);
  // 보드의 칸(표 · 글)이 말하는 수와도 같아야 한다
  B.elements.filter(e => !Array.isArray(e) && e.rep && e.rep.dia === 'cls_all' && e.rep.table === 'class' && Array.isArray(e.rep.rows)).forEach(e => { const rows = e.rep.rows.map(r => r[0]).sort(); if (rows.join('|') !== all.join('|')) bad('cls_all', `상자 ${e.id}의 표(${rows.length}줄)와 그림의 클래스(${all.length})가 다르다`); });
  const L0 = A.layout(B.diagrams.uc_all, { board: B }), L1 = A.layout(B.diagrams.uc_all, { board: B, hl: ['follow'] }), s1 = A.svg(B.diagrams.uc_all, { board: B, hl: ['follow'] }), s0 = A.svg(B.diagrams.uc_all, { board: B });
  if (L1.hot.slice().sort().join() !== 'follow,viewer') bad('hl', `유스케이스를 밝히면 그 액터도 밝아야 한다 — ${L1.hot}`);
  if (JSON.stringify(L0.nodes) !== JSON.stringify(L1.nodes) || JSON.stringify(L0.edges) !== JSON.stringify(L1.edges)) bad('hl', '밝히기만 했는데 자리가 바뀌었다');
  if (!s1.includes('data-n="follow" class="g-hot"') || !s1.includes('data-n="make" class="g-dim"') || !s1.includes('class="g-ring"')) bad('hl', '밝은 마디(굵은 테두리)와 흐린 마디가 나뉘지 않았다');
  if (s0.includes('class="g-dim"') || s0.includes('class="g-ring"')) bad('hl', 'hl을 안 적었는데 흐린 마디가 있다');
  // 보드가 적은 hl은 그 그림에 있는 마디여야 한다
  B.elements.filter(e => !Array.isArray(e) && e.rep).forEach(e => [].concat(e.rep.dia || []).forEach(d => { if (d && typeof d === 'object' && d.hl) { const k = d.dia || d.id, ids = A.resolve(B.diagrams[k], B).nodes.map(n => n.id); d.hl.forEach(x => { if (!ids.includes(x)) bad('hl', `상자 ${e.id}: hl의 ${x}가 그림 ${k}에 없다`); }); } }));
}

/* ───────── 객체 안쪽 · 이어진 것 — 보드 내용과 어긋나지 않는다 ───────── */
{
  // 객체 안쪽: 부품마다 마디 하나(data-n = 부품 id), 선에 나오는 포트마다 마디 하나(data-n = @포트 id), 선의 수도 같다
  Object.entries(AUTO).filter(([, s]) => s.type === 'composite').forEach(([id, s]) => {
    const [o, ...path] = s.of.split('/'), node = path.reduce((p, k) => p.parts.find(x => x.id === k), OBJ[o]), L = A.layout(s, { board: B }), links = node.links || [];
    const want = node.parts.map(p => p.id).concat((node.ports || []).filter(p => links.some(l => l.includes('@' + p.id))).map(p => '@' + p.id)).sort(), got = L.nodes.map(n => n.dn).sort();
    if (want.join() !== got.join()) bad(id, `부품 · 포트(${want.length})와 그림의 마디(${got.length})가 다르다`);
    if (L.edges.length !== links.length) bad(id, `선 ${links.length}개가 그림에는 ${L.edges.length}개다`);
    if (!A.svg(s, { board: B }).includes(`data-n="${s.of}"`)) bad(id, '객체 상자에 data-n이 없다');
  });
  // 이어진 것: 보드의 상자 모두 — 선은 곧은 가로줄, 폭 750 안, 자리 경고 없음. 마디는 여덟(+ 가운데)까지이고 넘는 것은 "그 밖에 n개"
  let n = 0;
  B.elements.forEach(e => {
    const id = Array.isArray(e) ? e[1] : e.id, L = A.layout({ type: 'context', of: id }, { board: B }); n++;
    if (L.warns.length) bad('ctx ' + id, L.warns[0]);
    if (L.w > 750) bad('ctx ' + id, `폭이 ${Math.round(L.w)}이다`);
    if (L.edges.some(x => x.pts.length !== 2 || Math.abs(x.pts[0][1] - x.pts[1][1]) > .05)) bad('ctx ' + id, '곧은 가로줄이 아닌 선이 있다');
    if (L.nodes.length > 9) bad('ctx ' + id, `마디가 ${L.nodes.length}개 — 가운데와 여덟까지만 그린다`);
    const links = new Set(REL.filter(r => r[0] === id || r[1] === id).map(r => (r[0] === id ? 'o' : 'i') + (r[0] === id ? r[1] : r[0]))).size;
    if (links > 8 && !L.texts.some(x => /^그 밖에 \d+개$/.test(x.s))) bad('ctx ' + id, '여덟을 넘는데 "그 밖에 n개"가 없다');
  });
  // 영어 보드의 상자도 모두 — 폭 750 안, 끊긴 낱말 · 한글 · 겹친 글이 없다
  EN.elements.forEach(e => { const id = Array.isArray(e) ? e[1] : e.id, s = { type: 'context', of: id }, L = A.layout(s, { board: EN, lang: 'en' }), w = '영어 ctx ' + id; enText(w, s, L); if (L.warns.length) bad(w, L.warns[0]); if (L.w > 750) bad(w, `폭이 ${Math.round(L.w)}이다`); L.texts.forEach((t, i) => L.texts.slice(i + 1).forEach(u => { if (cross(t, u)) bad(w, `글 "${t.s}"와 "${u.s}"가 겹친다`); })); });
  if (A.svg({ type: 'context', of: '없는_상자' }, { board: B }).includes('data-n=')) bad('ctx', '없는 상자인데 마디가 그려졌다');
  // 관계의 말은 엔진(board.js)의 것과 같다
  const m = read('engine/v1/board.js').match(/\/\*MODEL-START\*\/([\s\S]*?)\/\*MODEL-END\*\//), M = vm.runInNewContext(m[1] + '\n;RELS');
  Object.keys(M).forEach(k => { if (A.rels[k] !== M[k][0]) bad('관계 이름', `${k}: 그리개 "${A.rels[k]}" · 엔진 "${M[k][0]}"`); });
}

/* ───────── 발표 칸의 그림 — 그 칸의 표 · 요구 칸과 같은 말 ───────── */
{
  const E = Object.fromEntries(B.elements.filter(e => !Array.isArray(e)).map(e => [e.id, e])), R = id => A.resolve(B.diagrams[id], B), txt = id => A.layout(B.diagrams[id], { board: B }).texts.map(x => x.s).join(' ').replace(/\s+/g, '');
  const has = (id, w, what) => { if (!txt(id).includes(String(w).replace(/\s+/g, ''))) bad(id, `${what} "${w}"가 그림에 없다`); };
  // 요구 여섯 — 번호 · 글 · 종류 · 인수 기준 · 확인 방법 · 나온 기능이 요구 상자와 같다
  B.elements.filter(e => !Array.isArray(e) && e.t === 'requirement' && e.rep && typeof e.rep.dia === 'string' && (B.diagrams[e.rep.dia] || {}).type === 'requirement').forEach(e => {
    const id = e.rep.dia; [e.no, e.n, A.rkind[e.kind], e.accept, A.rver[e.verify]].filter(Boolean).forEach(w => has(id, w, '요구 칸의'));
    const fn = REL.filter(r => r[1] === e.id && r[2] === 'realization').map(r => E[r[0]].n); fn.forEach(w => has(id, w, '나온 기능'));
    if (R(id).nodes.length !== 1 + fn.length + (e.tests || []).length) bad(id, '요구 · 나온 기능 · 시험의 수가 그림의 마디 수와 다르다');
    (e.tests || []).forEach(w => has(id, w, '시험 파일'));
  });
  // 구조 넷 — 표의 맡는 곳(첫 칸)이 컴포넌트 이름이고, 수가 같고, 표의 마지막 칸(파일 · 이름)이 작은 글에 있다
  ['ar1', 'ar2', 'ar3', 'ar4'].forEach(k => { const e = E[k], id = e && e.rep && e.rep.dia; if (!id || !B.diagrams[id]) return bad(k, '그림 이름이 없다'); const comps = R(id).nodes.filter(n => !n.k || n.k === 'comp'), rows = e.rep.rows;
    if (comps.map(n => n.n).sort().join('|') !== rows.map(r => r[0]).sort().join('|')) bad(id, `컴포넌트(${comps.map(n => n.n).join(' · ')})가 칸 ${k}의 표(${rows.map(r => r[0]).join(' · ')})와 다르다`);
    rows.forEach(r => { const c = comps.find(n => n.n === r[0]); if (c && ![].concat(c.sub || []).includes(r[r.length - 1])) bad(id, `${r[0]}의 작은 글에 표의 "${r[r.length - 1]}"가 없다`); }); });
  // 데이터 · 확인 — 표의 낱말이 그림에 있다
  [['da1', r => [r[0].replace(/ id$/, ' id')]], ['da2', r => ({ 열쇠: ['열쇠', '보드 이름'], 값: ['값', '만드는 사람'], '놓이는 곳': ['보는 사람의 브라우저'], '쓰는 때': ['누를 때'], '읽는 때': ['보드를 열 때'] }[r[0]] || [])], ['da3', r => [r[0], r[1]]], ['da4', r => [r[0] === '없는 칸' ? '없는 칸은 [아직]' : r[0], r[1].replace(/^(분석서|계획서) /, '')]],
    ['ok1', r => ({ 점검: ['점검한다'], '자동 점검': ['자동 점검이 돈다'], '병합 규칙': ['초록이면', 'main에 병합한다'], 배포: ['배포된다'] }[r[0]] || [])], ['ok2', r => ({ '하는 법': ['5초 보여 준다', '화면을 가린다'], '묻는 것 1': [r[1]], '묻는 것 2': [r[1]], 통과: ['둘 다 자기 말로 답하면'] }[r[0]] || [])],
    ['ok3', r => (r[0] === '넣는 것' ? ['상자 일곱', '선 여섯'] : [r[1].replace(/다$/, '').slice(0, 8)])], ['ok4', r => [r[0] === '빈칸' ? '[아직]' : r[0] === '그림' ? '그림 자리' : r[0]]]].forEach(([k, words]) => {
    const e = E[k], id = e && e.rep && e.rep.dia; if (!id || !B.diagrams[id]) return bad(k, '그림 이름이 없다'); e.rep.rows.forEach(r => words(r).forEach(w => has(id, w, `칸 ${k}의 표에 있는`))); });
  if (!A.svg(B.diagrams.act_5sec, { board: B }).includes('class="g-todo"')) bad('act_5sec', '아직 해 보지 않은 시험인데 점선(정해 둔 차례)으로 그려지지 않았다');
  // 요구의 낱말은 엔진(board.js)의 것과 같다
  const m = read('engine/v1/board.js').match(/\/\*MODEL-START\*\/([\s\S]*?)\/\*MODEL-END\*\//), M = vm.runInNewContext(m[1] + '\n;({RKIND, RVER})');
  Object.keys(M.RKIND).forEach(k => { if (A.rkind[k] !== M.RKIND[k] + '적 요구') bad('요구 낱말', `종류 ${k}`); }); Object.keys(M.RVER).forEach(k => { if (A.rver[k] !== M.RVER[k]) bad('요구 낱말', `확인 방법 ${k}`); });
}

/* ───────── 패키지 · 배치 · 커뮤니케이션 — 저장소 · "무엇이 어디에 있나" 창 · 순서도와 어긋나지 않는다 ───────── */
{
  const R = id => A.resolve(B.diagrams[id], B), E = Object.fromEntries(B.elements.filter(e => !Array.isArray(e)).map(e => [e.id, e])), msg = m => (Array.isArray(m) ? { a: m[0], b: m[1], t: m[2] } : m);
  const c = R('com_create'), s = R('seq_create'); if (JSON.stringify(c.msgs.map(msg)) !== JSON.stringify(s.msgs.map(msg))) bad('com_create', '커뮤니케이션의 말이 시퀀스(seq_create)와 다르다');
  // 폴더는 저장소에 정말 있다. 묶음(skills/archi-board) 안의 것은 그 폴더 아래에 있다
  const P = R('pkg_repo'), up = id => (P.groups.find(g => g.ids.includes(id)) || { n: '' }).n; P.nodes.forEach(n => { if (!fs.existsSync(path.join(root, up(n.id), n.n))) bad('pkg_repo', `폴더 ${path.join(up(n.id), n.n)}가 저장소에 없다`); });
  // 배치 — 자리와 놓인 것의 id · 이름이 v_place의 상자와 같고, 자리마다 든 것이 같고, "아직"인 것만 점선이다
  const D = R('dep_place'), box = E; D.groups.forEach(g => { const b = box[g.id]; if (!b || !b.n.startsWith(g.n)) bad('dep_place', `자리 ${g.id}의 이름이 v_place와 다르다`); else if (b.kids.slice().sort().join() !== g.ids.slice().sort().join()) bad('dep_place', `자리 ${g.n}에 든 것이 v_place와 다르다`); });
  D.nodes.forEach(n => { const b = box[n.id]; if (!b || b.n !== n.n) bad('dep_place', `${n.id}의 이름이 v_place와 다르다`); else if ((b.s === 'todo') !== !!n.todo) bad('dep_place', `${n.n}의 "아직" 표시가 v_place와 다르다`); });
}

/* ───────── "표준 그림" 창(v_models) — 그릴 수 있는 종류마다 한 장, 모두 그리개의 그림 ───────── */
{
  const cards = B.cards.filter(c => c.f === 'v_models'), got = cards.map(c => (B.diagrams[c.dia] || {}).type), want = Object.keys(A.types).filter(k => !A.types[k].later && k !== 'context');   // context(이어진 것)는 보드의 칸에 저절로 나오는 그림이라 종류로 치지 않는다
  if (got.slice().sort().join() !== want.slice().sort().join()) bad('v_models', `카드의 종류(${got.join(' · ')})가 그릴 수 있는 종류(${want.join(' · ')})와 다르다`);
  cards.filter(c => c.img || !c.dia).forEach(c => bad('v_models', `카드 ${c.id}가 그리개의 그림이 아니다`));
}

/* ───────── 알아서 놓기 · 점검 ───────── */
{
  { const Lw = A.layout(B.diagrams.act_create, { board: B, big: true }), Lt = A.layout(B.diagrams.act_create, { board: B, big: true, wide: false }), at = (L0, id) => L0.nodes.find(n => n.id === id);
    if (!(at(Lw, 'start').x < at(Lw, 'end').x && Lw.w > Lw.h)) bad('눕히기', '눕힌 액티비티가 왼쪽에서 오른쪽으로 흐르지 않는다');
    if (!(at(Lt, 'start').y < at(Lt, 'end').y)) bad('눕히기', '세운 액티비티가 위에서 아래로 흐르지 않는다'); }
  const L = A.layout(EXTRA.x_class_auto), p = L.nodes.find(n => n.id === 'p'), q = L.nodes.find(n => n.id === 'q');
  if (!(p.y + p.h <= q.y)) bad('알아서 놓기', '일반화의 부모가 자식 위에 놓이지 않았다');
  const errs = s => A.check(s, B).errs.join(' | '), warns = s => A.check(s, B).warns.join(' | ');
  const want = (w, text, re) => { if (!re.test(text)) bad('점검', `${w}를 잡지 못했다 — "${text}"`); };
  want('모르는 종류', errs({ type: 'nope' }), /모르는 종류/);
  want('아직 못 그리는 종류', errs({ type: 'overview' }), /아직/);
  want('없는 id', errs({ type: 'class', nodes: [{ id: 'a', n: '가' }], edges: [['a', 'zz', 'assoc']] }), /zz가 마디에 없다/);
  want('다중도 꼴', errs({ type: 'class', nodes: [{ id: 'a', n: '가' }, { id: 'b', n: '나' }], edges: [['a', 'b', 'assoc', '', { a: '1.*' }]] }), /다중도/);
  want('겹친 자리', errs({ type: 'class', nodes: [{ id: 'a', n: '가', row: 0, col: 0 }, { id: 'b', n: '나', row: 0, col: 0 }] }), /겹친다/);
  want('이 종류에 없는 선', errs({ type: 'usecase', nodes: [{ id: 'a', n: '가' }, { id: 'b', n: '나' }], edges: [['a', 'b', 'comp']] }), /쓸 수 없는 선/);
  want('없는 순서도', errs({ type: 'sequence', of: 'uc_nope' }), /찾을 수 없다/);
  want('없는 라이프라인', errs({ type: 'sequence', lifelines: [{ id: 'a', n: '가' }], msgs: [['a', 'b', '말']] }), /없는 라이프라인/);
  want('한도', warns({ type: 'class', nodes: Array.from({ length: 13 }, (x, i) => ({ id: 'n' + i, n: '마디 ' + i })) }), /13개/);
  want('한도(메시지)', warns({ type: 'sequence', lifelines: [{ id: 'a', n: '가' }, { id: 'b', n: '나' }], msgs: Array.from({ length: 13 }, () => ['a', 'b', '말']) }), /13개/);
  if (A.check({ type: 'class', nodes: [{ id: 'a', n: '가' }] }, B).errs.length) bad('점검', '멀쩡한 그림을 잘못이라고 한다');
}

/* ───────── 그리개가 스스로 붙이는 글 — 한국어 표와 영어 표의 짝 ───────── */
{
  const K = A.text.ko, E = A.text.en, keys = o => Object.keys(o).sort().join(), same = (w, a, b) => { if (keys(a) !== keys(b)) bad('글 표', `${w}의 열쇠가 다르다`); };
  same('전체', Object.assign({ whole: 1 }, K), E); ['types', 'rels', 'rkind', 'rver'].forEach(k => same(k, K[k], E[k]));
  Object.keys(K).forEach(k => { if (typeof K[k] !== typeof E[k] || (typeof K[k] === 'function' && K[k].length !== E[k].length)) bad('글 표', `${k}의 꼴이 다르다`); if (HAN.test(typeof E[k] === 'function' ? String(E[k]) : JSON.stringify(E[k]))) bad('글 표', `영어 ${k}에 한글이 있다`); });
  // 되풀이를 빠져나가는 말 — 한국어는 "…면"으로, 영어는 짧은 꼴로. 말을 안 넘기면 한국어이고, 영어로 그린 뒤에도 한국어로 돌아온다
  const loop = (g, lang) => { const s = { type: 'activity', of: 'q' }, b = { usecases: [{ id: 'q', t: 'Q', lanes: ['a'], steps: [['a', 'a', 'go', '', { loop: g }]] }], lanes: { a: ['A'] } }; return A.resolve(s, b, { lang }).edges.map(e => e[3]).filter(Boolean).join(' '); };
  [['until there are 0 errors', 'en', '[else] [no errors]'], ['until it passes', 'en', '[else] [it passes]'], ['each box', 'en', '[each box] [else]'], ['잘못이 0개가 될 때까지', undefined, '[아니면] [잘못이 0개면]']].forEach(([g, l, w]) => { const r = loop(g, l); if (r !== w) bad('되풀이 말', `${g} → ${r} (${w}여야 한다)`); });
  [{ type: 'nope' }, { type: 'overview' }, { type: 'timing', lanes: [{ id: 'a', n: 'A' }], events: [['', 'b', '']] }, { type: 'class', of: 'x' }, { type: 'class', nodes: [{ id: 'a', k: 'q', row: -1 }], edges: [['a', 'z', 'q', '', { a: '1.*', from: 'x' }]] }, { type: 'sequence', lifelines: [], msgs: [['a', 'b', '']] }].forEach(s => { const c = A.check(s, EN, { lang: 'en' }); if (!c.errs.length || HAN.test(c.errs.concat(c.warns).join() + A.svg(s, { board: EN, lang: 'en' }))) bad('영어 점검', `${s.type}: 잘못을 영어로 말하지 않는다 — ${c.errs.join(' | ')}`); });
}

// ───────── 엔진 화면 틀(1.8 네 귀퉁이) — 늘 보이는 단추 수 · 위쪽 높이 ─────────
// 위 띠를 없앤 까닭이 "단추가 너무 많다"였다. 다시 늘지 않게 센다: 1440에서 7 이하 · 390에서 4 이하, 위쪽은 56px 이하.
//   · 글로 세기(브라우저 없이, CI에서도 돈다): 엔진의 화면 틀(SHELL)에서 위 두 귀퉁이와 아래 두 귀퉁이에 든 단추를 세고, 폰에서 감추는 CSS 줄이 있는지 본다. 사이트가 왼쪽 위 칸에 싣는 로고 1을 더한 값이다.
//   · 열어서 세기(playwright-cli가 있을 때만 · --no-browser로 건너뜀): 메모 앱 보드와 쇼케이스를 1440 · 390으로 열어 실제로 보이는 단추, 위쪽 높이, 44px에 못 미치는 단추, 옆으로 넘침을 잰다.
let hudNote = '';
{
  const js = read('engine/v1/board.js'), css = read('engine/v1/board.css');
  const shell = js.slice(js.indexOf('const SHELL = `'), js.indexOf('/* ───────── 배치')), top = shell.slice(shell.indexOf('<header class="top">'), shell.indexOf('<div class="coach"'));
  const n = s => (s.match(/<button\b/g) || []).length, zoom = (top.match(/<div class="zoom">[\s\S]*?<\/div>/) || [''])[0];
  const wide = n(top) + 1, phone = wide - n(zoom) - (/class="[^"]*\bhud-fit\b/.test(top) ? 1 : 0);
  if (!top || !zoom) bad('화면 틀', '엔진의 SHELL에서 위 귀퉁이(.top)나 확대 묶음(.zoom)을 찾지 못했다');
  if (wide > 7) bad('화면 틀', `1440에서 늘 보이는 단추가 ${wide}개다(7 이하) — 새 단추는 더 보기(#mm)에 넣는다`);
  if (phone > 4) bad('화면 틀', `390에서 늘 보이는 단추가 ${phone}개다(4 이하)`);
  const m720 = css.split('@media (max-width:720px){').slice(1).join('\n');
  if (!/\.hud-br :is\(\.zoom,\.hud-fit\)\{display:none\}/.test(m720)) bad('화면 틀', '폰(720px 아래)에서 전체 보기 · 확대를 감추는 줄이 없다 — 390에서 단추가 4개를 넘는다');
  const h = +(css.match(/\.tb-b\{[^}]*?height:(\d+)px/) || [])[1], t = +(css.match(/--hud-t:max\((\d+)px/) || [])[1];
  if (!(h >= 44) || !(h + t <= 56)) bad('화면 틀', `위쪽 높이가 ${h + t}px이다(단추 ${h}px + 틈 ${t}px, 단추는 44 이상 · 합은 56 이하)`);
  if (/top-row|class="chips"|chipf|[?&]bar=|data-bar/.test(js + css)) bad('화면 틀', '옛 위 띠(.top-row · .chips)나 시안 갈래(?bar)가 엔진에 남아 있다');
  if (!shell.includes(`id="abLang"\${LANGS.length > 1 ? '' : ' hidden'}`)) bad('화면 틀', '언어 고르기(#abLang)는 볼 수 있는 말이 둘일 때만 보인다');
  hudNote = `화면 틀: 글로 센 단추 1440에서 ${wide} · 390에서 ${phone}, 위쪽 ${h + t}px`;

  let cli = !process.argv.includes('--no-browser');
  if (cli) try { (await import('node:child_process')).execFileSync('playwright-cli', ['--version'], { stdio: 'ignore' }); } catch (e) { cli = false; }
  if (!cli) hudNote += ' (열어서 세기는 건너뜀 — playwright-cli가 없거나 --no-browser)';
  else {
    const http = await import('node:http'), os = await import('node:os'), { execFile } = await import('node:child_process');
    const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml' };
    const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (TYPE[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' }); fs.createReadStream(f).pipe(r); });
    await new Promise(ok => server.listen(0, '127.0.0.1', ok));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ab-hud-')), run = args => new Promise((ok, no) => execFile('playwright-cli', ['-s=archi-board-hud', ...args], { encoding: 'utf8', cwd: tmp, maxBuffer: 1 << 24 }, (e, out, err) => (e ? no(new Error((err || out || e.message).toString())) : ok(out))));
    // 아래 함수는 글로 바뀌어 브라우저 쪽에서 돈다 — 바깥 변수는 못 쓰고 __BASE__ 자리만 채워진다
    const inPage = async page => {
      const out = [];
      for (const url of ['examples/memo/index.html', 'index.html']) for (const [w, h] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto('__BASE__' + url);
        await page.waitForFunction(() => window.ArchiBoard && document.querySelectorAll('section.fr').length > 0);
        await page.waitForTimeout(500);
        out.push(await page.evaluate(url => {
          const vis = el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden' && el.offsetParent !== null && r.bottom > 0 && r.top < innerHeight && r.right > .5 && r.left < innerWidth - .5; };
          const all = [...document.querySelectorAll('a[href],button,summary')].filter(el => vis(el) && !el.closest('#world,.panel,.tour,.legend,.lightbox,.wp,.mm,.pres,.coach,#studioView,#docsView'));
          return { url, w: innerWidth, n: all.length, top: Math.round(Math.max(...[...document.querySelectorAll('.top > *:not(.tb-sp)')].filter(vis).map(el => el.getBoundingClientRect().bottom))), small: all.filter(el => { const r = el.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).length, over: document.documentElement.scrollWidth > innerWidth };
        }, url));
      }
      return 'HUD' + JSON.stringify(out) + 'HUD';
    };
    const code = path.join(tmp, 'hud.js'); fs.writeFileSync(code, inPage.toString().replace('__BASE__', `http://127.0.0.1:${server.address().port}/`));
    try {
      await run(['open', 'about:blank']);
      const res = JSON.parse((await run(['run-code', '--filename=' + code])).split('HUD')[1].replace(/\\"/g, '"'));
      res.forEach(r => { const max = r.w > 720 ? 7 : 4, at = `${r.url} ${r.w}px`;
        if (r.n > max) bad('화면 틀', `${at}: 늘 보이는 단추 ${r.n}개(${max} 이하)`); if (r.top > 56) bad('화면 틀', `${at}: 위쪽 높이 ${r.top}px(56 이하)`);
        if (r.small) bad('화면 틀', `${at}: 44px에 못 미치는 단추 ${r.small}개`); if (r.over) bad('화면 틀', `${at}: 화면이 옆으로 넘친다`); });
      hudNote += ` · 열어서 센 값 ${res.map(r => `${r.url.split('/')[0] === 'index.html' ? '쇼케이스' : '메모 앱'} ${r.w}: 단추 ${r.n} · 위 ${r.top}px`).join(' / ')}`;
    } catch (e) { bad('화면 틀', '브라우저로 세지 못했다 — ' + e.message.split('\n')[0]); }
    finally { try { await run(['close']); } catch (e) {} server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
  }
}

if (fails.length) { fails.forEach(f => console.error('  ✗ ' + f)); console.error(`다이어그램 시험: 잘못 ${fails.length}개`); process.exit(1); }
console.log(`다이어그램 시험: 그림 ${count}장(보통 · 발표 칸 · 크게 보기) — 글자 · 선 · 표기 · 원천 맞춤 · 점검이 모두 맞다. 그 가운데 영어 그림은 끊긴 낱말 0 · 남은 한글 0`);
console.log(hudNote);
