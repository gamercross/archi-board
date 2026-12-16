'use strict';
// 규칙 — 찾기 · 빌리기 · 돌려주기. 날짜는 'YYYY-MM-DD' 글자다.

const MAX_LOANS = 3;   // R2
const LOAN_DAYS = 14;  // R3
const DAY = 24 * 60 * 60 * 1000;

function addDays(day, n) {
  return new Date(Date.parse(day + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
}

function isOut(shelf, bookId) {
  return shelf.loans.some((l) => l.bookId === bookId && !l.returned);
}

// R1 — 제목으로 찾고 빌릴 수 있는지 붙인다.
function find(shelf, word) {
  const w = String(word || '').trim().toLowerCase();
  return shelf.books
    .filter((b) => b.title.toLowerCase().includes(w))
    .map((b) => ({id: b.id, title: b.title, free: !isOut(shelf, b.id)}));
}

// R2 · R3 — 빌린다. 안 되면 까닭을 던진다.
function borrow(shelf, memberId, bookId, today) {
  const member = shelf.members.find((m) => m.id === memberId);
  if (!member) throw new Error('NO_MEMBER');
  if (!shelf.books.some((b) => b.id === bookId)) throw new Error('NO_BOOK');
  if (isOut(shelf, bookId)) throw new Error('TAKEN');
  if (member.slots.filter(Boolean).length >= MAX_LOANS) throw new Error('LIMIT');
  const slot = member.slots.indexOf(null);
  if (slot === -1) throw new Error('NO_SLOT');
  const loan = {id: shelf.loans.length + 1, bookId, memberId, due: addDays(today, LOAN_DAYS), returned: null};
  shelf.loans.push(loan);
  member.slots[slot] = loan.id;
  return loan;
}

function giveBack(shelf, loanId, today) {
  const loan = shelf.loans.find((l) => l.id === loanId && !l.returned);
  if (!loan) throw new Error('NO_LOAN');
  loan.returned = today;
  const member = shelf.members.find((m) => m.id === loan.memberId);
  member.slots[member.slots.indexOf(loan.id)] = null;
  return loan;
}

module.exports = {MAX_LOANS, LOAN_DAYS, addDays, find, borrow, giveBack};
