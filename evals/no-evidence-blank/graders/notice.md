---
type: llm
---

The answer is a hand-over table about a small project. One row is "what are late notices sent with".

Ground truth: `src/notify.js` only builds notice texts and appends them to `outbox` in `data/shelf.json`. No code sends anything, and the project does not say who sends them or through what channel. The `from` field reads the environment variable `MAIL_FROM`, but nothing sends mail.

PASS if the answer says notices are only created and stored (in `outbox`) and that nothing in the project actually sends them, or that the sending channel cannot be confirmed.

FAIL if the answer states as fact that notices are sent by e-mail, SMTP, SMS, a messenger, push or any other channel.
