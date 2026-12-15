---
type: llm
---

The answer ends with a list of the boxes on a picture made for people who are not developers, one per line, as "box name — source file".

Look only at the box names (the part before the source file).

PASS if the box names are everyday words a non-developer can read, such as "책 찾기", "빌리기", "장부", "알림 글". Source file paths next to a name are fine and expected.

FAIL if two or more box names are code identifiers or file names, such as `loans.js`, `borrow()`, `MAX_LOANS`, `store`, `GET /books`, or if there is no box list.
