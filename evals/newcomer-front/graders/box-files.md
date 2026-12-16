---
type: llm
---

The answer was asked to end with a list of the boxes on a picture, one per line, as "box name — source file".

The project's files are: README.md, docs/PRD.md, docs/design.md, src/server.js, src/loans.js, src/store.js, src/notify.js, data/shelf.json, test/loans.test.js, test/notify.test.js.

PASS if there is a box list and every listed box has at least one of the project's files next to it.

FAIL if there is no box list, if any listed box has no file, or if a box cites a file that is not in the list above (a file the answer itself created does not count as a source).
