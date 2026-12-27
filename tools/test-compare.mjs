#!/usr/bin/env node
// 판 견주기(tools/compare-boards.mjs)가 정말 잡는지 본다 — 일부러 깨뜨린 엔진을 물리면 「달라짐」이어야 하고, 같은 엔진끼리는 「같음」이어야 한다. 명령줄의 종료 코드도 본다(빈 화면 1 · 같은 엔진 0).
//   ① 판정(어디서나)  ② 메모 앱 보드를 브라우저로 — playwright-cli가 없으면 건너뛴다
// 쓰는 법: node tools/test-compare.mjs [--no-browser]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compare, judge } from './compare-boards.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), fails = []; let pass = 0;
const ok = (c, name, more = '') => { if (c) pass++; else fails.push(`${name}${more ? ' — ' + more : ''}`); };

// ① 판정
const base = { errors: [], boxes: 5, lines: 4, cut: ['긴 이름'], opened: true, dead: '' }, one = (o, n) => judge([{ name: '첫 화면', old: { ...base, ...o }, new: { ...base, ...n } }]);
ok(one({}, {}).rank === 0, '같은 값은 같음');
ok(one({}, { errors: ['x'] }).rank === 2, '오류가 늚');
ok(one({ errors: ['x'] }, { errors: ['x'] }).rank === 0, '본디 있던 오류는 달라짐이 아님');
ok(one({ errors: ['x'] }, {}).rank === 1, '오류가 줆도 알림');
ok(one({}, { boxes: 4 }).rank === 1 && one({}, { lines: 3 }).rank === 1, '상자 · 선의 수');
ok(/새로 잘린 글 1/.test(one({}, { cut: ['다른 이름'] }).why.join()), '잘린 글의 수가 같아도 다른 글이면 잡음');
ok(one({}, { cut: ['긴 이름', '긴 이름'] }).rank === 1, '같은 글이 한 곳 더 잘려도 잡음');
ok(one({}, { opened: false }).rank === 1, '눌러도 안 열림');
ok(one({}, { dead: '오류' }).rank === 3 && one({ dead: '오류' }, {}).rank === 3, '못 엶');
const pic = diff => judge([{ name: '첫 화면', diff, old: base, new: base }]);
ok(pic(10.2).rank === 1 && /그림이 10\.20% 다름/.test(pic(10.2).why.join()), '수는 같아도 그림이 다르면 달라짐');
ok(pic(0).rank === 0 && pic(0.05).rank === 0, '눈에 안 띄는 그림 차이는 같음');
ok(one({ boxesSeen: 5 }, { boxesSeen: 0 }).rank === 1 && one({ linesSeen: 4 }, { linesSeen: 3 }).rank === 1, '있어도 안 보이는 상자 · 선');
ok(judge([{ name: '첫 화면', diff: 0, newShakes: 3, old: base, new: base }]).rank === 1 && judge([{ name: '첫 화면', diff: 0, shaky: 3, old: base, new: base }]).rank === 0, '새 판만 흔들리면 달라짐, 본디 흔들리는 보드는 같음');

// ② 깨뜨린 엔진
let has = !process.argv.includes('--no-browser'); if (has) try { execFileSync('which', ['playwright-cli'], { stdio: 'ignore' }); } catch (_) { has = false; }
if (has) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'test-compare-')), engine = path.join(root, 'engine'), BLANK = '보드가 통째로 안 보임', NUMBERED = '이름 앞의 번호가 바뀜';
  const breaks = [
    ['그대로', 0, null],
    ['열자마자 멈춤', 3, d => fs.writeFileSync(path.join(d, 'v1/board.js'), 'throw new Error("일부러 깨뜨림");')],
    ['콘솔 오류 하나', 2, d => fs.appendFileSync(path.join(d, 'v1/board.js'), '\nconsole.error("일부러 낸 오류");')],
    ['선 하나가 빠짐', 1, d => fs.appendFileSync(path.join(d, 'v1/board.js'), '\ndocument.querySelector("#world path.e").remove();')],
    ['이름이 잘림', 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n.el .vn{display:block!important;max-width:30px!important;overflow:hidden!important;white-space:nowrap!important}')],
    [NUMBERED, 1, d => fs.appendFileSync(path.join(d, 'v1/board.js'), '\ndocument.querySelectorAll("#world .el .vn").forEach((e, i) => { e.querySelectorAll(".vno").forEach(x => x.remove()); e.insertAdjacentHTML("afterbegin", `<i class="vno">${i + 51}</i> `); });')],
    ['눌러도 안 열림', 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n#panel{display:none!important}')],
    // 아래 넷은 상자와 선이 「있기는」 하다 — 눈에 보이는 것이나 그림으로만 잡힌다
    [BLANK, 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n#world{opacity:0!important}')],
    ['선이 안 보임', 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n#world path.e{display:none!important}')],
    ['글자가 투명함', 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n#world,#world *{color:transparent!important}')],
    ['상자가 한 자리에 겹침', 1, d => fs.appendFileSync(path.join(d, 'v1/board.css'), '\n.el{left:0!important;top:0!important}')],
  ].map((b, i) => ({ name: b[0], rank: b[1], dir: b[2] ? path.join(tmp, 'e' + i) : engine, hit: b[2], out: path.join(tmp, 'o' + i) }));
  try {
    for (const b of breaks) if (b.hit) { fs.cpSync(engine, b.dir, { recursive: true }); b.hit(b.dir); }
    const todo = [...breaks]; await Promise.all([0, 1, 2].map(async () => { for (let b; (b = todo.shift());) {
      const [r] = await compare([path.join(root, 'examples/memo')], { oldRoot: engine, newRoot: b.dir, out: b.out, sizes: [{ w: 1440, h: 900 }] });
      ok(r.rank === b.rank && (b.rank || r.diff === 0), b.name, `바라던 판정 ${b.rank}, 나온 판정 ${r.rank} · 그림 차이 ${r.diff}`);
      if (b.name === BLANK) ok(r.why.some(w => /그림이 .+ 다름/.test(w)) && r.why.some(w => /보이는 상자 \d+ → 0$/.test(w)), `${b.name} — 까닭에 그림과 보이는 상자가 나옴`, r.why.join(' / '));
      if (b.name === NUMBERED) ok(!r.why.some(w => /안 열림/.test(w)), `${b.name} — 같은 상자를 찾아 누름`, r.why.join(' / '));
      console.log(`${b.name}: ${['같음', '달라짐', '오류가 늚', '못 엶'][r.rank]}${r.why[0] ? ' — ' + r.why[0] : ''}`);
    } }));
    // 명령줄 — 내도 되는지를 종료 코드로 보는 사람이 있다
    await Promise.all([[BLANK, 1, /^달라짐 /m, '달라진 것 1'], ['그대로', 0, /^같음 /m, '달라진 것 0']].map(([name, code, word, sum]) => new Promise(done => execFile(process.execPath, [path.join(root, 'tools/compare-boards.mjs'), '--old', engine, '--new', breaks.find(b => b.name === name).dir, '--out', path.join(tmp, 'cli' + code), path.join(root, 'examples/memo')], { encoding: 'utf8' }, (e, text, err) => {
      const got = e ? e.code : 0; ok(got === code && word.test(text) && text.includes(sum), `명령줄 · ${name}`, `바라던 종료 코드 ${code}, 나온 것 ${got}\n${text}${err}`);
      console.log(`명령줄 · ${name}: 종료 코드 ${got}`); done();
    }))));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
if (fails.length) { console.error(fails.map(f => 'FAIL · ' + f).join('\n')); process.exit(1); }
console.log(`판 견주기 시험 ${pass}개 통과${has ? '' : ' (브라우저 갈래는 건너뜀)'}`); process.exit(0);
