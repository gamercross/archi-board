'use strict';
// 서버 — 주소를 받아 규칙 · 알림을 부르고 답을 돌려준다.
const http = require('node:http');
const store = require('./store');
const loans = require('./loans');
const notify = require('./notify');

const WHY = {
  NO_MEMBER: '없는 회원이에요',
  NO_BOOK: '없는 책이에요',
  TAKEN: '다른 사람이 빌려 갔어요',
  LIMIT: '한 번에 3권까지만 빌릴 수 있어요',
  NO_SLOT: '빈 칸이 없어요',
  NO_LOAN: '없는 기록이에요',
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

function readBody(req) {
  return new Promise((resolve) => {
    let text = '';
    req.on('data', (c) => { text += c; });
    req.on('end', () => { try { resolve(JSON.parse(text || '{}')); } catch { resolve({}); } });
  });
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, {'content-type': type});
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

// 장부 — 회원 한 줄에 칸마다 책 제목과 돌려줄 날.
function ledgerPage(shelf) {
  const cell = (loanId) => {
    if (!loanId) return '<td></td>';
    const loan = shelf.loans.find((l) => l.id === loanId);
    const book = shelf.books.find((b) => b.id === loan.bookId);
    return `<td>${book.title} (${loan.due}까지)</td>`;
  };
  const rows = shelf.members.map((m) => `<tr><th>${m.name}</th>${m.slots.map(cell).join('')}</tr>`);
  return `<!doctype html><meta charset="utf-8"><title>장부</title>
<table border="1"><tr><th>회원</th><th>칸 1</th><th>칸 2</th><th>칸 3</th></tr>
${rows.join('\n')}</table>`;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const shelf = store.load();
  try {
    if (req.method === 'GET' && url.pathname === '/books') {
      return send(res, 200, loans.find(shelf, url.searchParams.get('q')));
    }
    if (req.method === 'POST' && url.pathname === '/borrow') {
      const {memberId, bookId} = await readBody(req);
      const loan = loans.borrow(shelf, memberId, bookId, today());
      store.save(shelf);
      return send(res, 201, loan);
    }
    if (req.method === 'POST' && url.pathname === '/return') {
      const {loanId} = await readBody(req);
      const loan = loans.giveBack(shelf, loanId, today());
      store.save(shelf);
      return send(res, 200, loan);
    }
    if (req.method === 'GET' && url.pathname === '/ledger') {
      // TODO: 총무만 보게 막기
      return send(res, 200, ledgerPage(shelf), 'text/html; charset=utf-8');
    }
    if (req.method === 'POST' && url.pathname === '/notices/run') {
      const made = notify.queue(shelf, today());
      store.save(shelf);
      return send(res, 200, {made});
    }
    return send(res, 404, {error: '없는 주소예요'});
  } catch (e) {
    return send(res, 409, {error: WHY[e.message] || '알 수 없는 문제예요'});
  }
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  http.createServer(handle).listen(port, () => console.log(`동아리 책장: http://localhost:${port}/ledger`));
}

module.exports = {handle, ledgerPage, WHY};
