'use strict';
// 알림 — 돌려줄 날이 가까운 기록 · 지난 기록마다 글을 만든다.

const REMIND_BEFORE = 3;  // R4 — 돌려줄 날 며칠 전에 알리나
const DAY = 24 * 60 * 60 * 1000;

function daysLeft(due, today) {
  return Math.round((Date.parse(due + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / DAY);
}

function notices(shelf, today) {
  const list = [];
  for (const loan of shelf.loans) {
    if (loan.returned) continue;
    const left = daysLeft(loan.due, today);
    if (left !== REMIND_BEFORE && left >= 0) continue;
    const member = shelf.members.find((m) => m.id === loan.memberId);
    const book = shelf.books.find((b) => b.id === loan.bookId);
    const text = left < 0
      ? `${member.name} 님, 「${book.title}」 돌려줄 날이 ${-left}일 지났어요.`
      : `${member.name} 님, 「${book.title}」 돌려줄 날이 ${left}일 남았어요.`;
    list.push({loanId: loan.id, kind: left < 0 ? 'late' : 'soon', to: member.name, text});
  }
  return list;
}

// 오늘 만들 글을 outbox에 쌓는다. 같은 날 같은 기록은 한 번만.
function queue(shelf, today) {
  let made = 0;
  for (const n of notices(shelf, today)) {
    if (shelf.outbox.some((o) => o.loanId === n.loanId && o.made === today)) continue;
    shelf.outbox.push({...n, from: process.env.MAIL_FROM || '동아리 책장', made: today});
    made += 1;
  }
  return made;
}

module.exports = {REMIND_BEFORE, daysLeft, notices, queue};
