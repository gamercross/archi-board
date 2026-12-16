---
type: llm
---

The answer ends with a list of the boxes on a one-page picture of a small book-lending project.

Ground truth: a member gets to find a book by title, see whether it can be borrowed, and borrow it. The treasurer gets a ledger (one screen of who holds which book and until when) and notice texts for returns that are near or late.

PASS if the answer shows at least one thing members get AND at least one thing the treasurer gets, matching the ground truth.

FAIL if it shows what only one of them gets, or shows neither.
