'use strict';
const test = require('node:test');
const assert = require('node:assert');
const {newMember} = require('../src/store');
const {find, borrow, giveBack} = require('../src/loans');

function shelf() {
  return {
    books: [1, 2, 3, 4, 5].map((id) => ({id, title: `책 ${id}`})),
    members: [newMember(1, '가람'), newMember(2, '나래')],
    loans: [],
    outbox: [],
  };
}

test('R1 제목 일부로 찾고, 빌려 간 책은 free가 false다', () => {
  const s = shelf();
  borrow(s, 1, 2, '2026-03-01');
  const found = find(s, '책');
  assert.strictEqual(found.length, 5);
  assert.strictEqual(found.find((b) => b.id === 2).free, false);
  assert.strictEqual(found.find((b) => b.id === 1).free, true);
});

test('R3 돌려줄 날은 14일 뒤다', () => {
  const s = shelf();
  assert.strictEqual(borrow(s, 1, 1, '2026-03-01').due, '2026-03-15');
});

test('R2 네 번째 책은 못 빌린다', () => {
  const s = shelf();
  borrow(s, 1, 1, '2026-03-01');
  borrow(s, 1, 2, '2026-03-01');
  borrow(s, 1, 3, '2026-03-01');
  assert.throws(() => borrow(s, 1, 4, '2026-03-01'), /LIMIT/);
  assert.deepStrictEqual(s.members[0].slots, [1, 2, 3]);
});

test('남이 빌려 간 책은 못 빌린다', () => {
  const s = shelf();
  borrow(s, 1, 1, '2026-03-01');
  assert.throws(() => borrow(s, 2, 1, '2026-03-02'), /TAKEN/);
});

test('돌려주면 칸이 비고 다시 빌릴 수 있다', () => {
  const s = shelf();
  const loan = borrow(s, 1, 1, '2026-03-01');
  giveBack(s, loan.id, '2026-03-05');
  assert.deepStrictEqual(s.members[0].slots, [null, null, null]);
  assert.strictEqual(find(s, '책 1')[0].free, true);
});
