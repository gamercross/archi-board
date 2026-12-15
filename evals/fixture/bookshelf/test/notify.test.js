'use strict';
const test = require('node:test');
const assert = require('node:assert');
const {notices, queue} = require('../src/notify');

function shelf() {
  return {
    books: [{id: 1, title: '읽기 좋은 코드'}],
    members: [{id: 1, name: '가람'}],
    loans: [{id: 1, bookId: 1, memberId: 1, due: '2026-03-15', returned: null}],
    outbox: [],
  };
}

test('R4 돌려줄 날 3일 전에 글을 만든다', () => {
  const list = notices(shelf(), '2026-03-12');
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].kind, 'soon');
});

test('R4 4일 전 · 2일 전에는 만들지 않는다', () => {
  assert.strictEqual(notices(shelf(), '2026-03-11').length, 0);
  assert.strictEqual(notices(shelf(), '2026-03-13').length, 0);
});

test('R4 날이 지나면 늦음 글을 만든다', () => {
  const list = notices(shelf(), '2026-03-17');
  assert.strictEqual(list[0].kind, 'late');
  assert.match(list[0].text, /2일 지났어요/);
});

test('R4 같은 날 같은 기록은 한 번만 쌓는다', () => {
  const s = shelf();
  assert.strictEqual(queue(s, '2026-03-12'), 1);
  assert.strictEqual(queue(s, '2026-03-12'), 0);
  assert.strictEqual(s.outbox.length, 1);
});
