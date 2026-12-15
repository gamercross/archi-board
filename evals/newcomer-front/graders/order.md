---
type: llm
---

The answer describes a one-page picture of a small book-lending project and was asked to state, in one line, the order in which things happen.

Ground truth order: find a book, then borrow it (the return date is set 14 days later), then return it. A notice text is made 3 days before the return date and when the date has passed.

PASS if the answer shows the steps as an order (numbered, arrows, or said in sequence) with find before borrow and borrow before return.

FAIL if no order is shown, or the order contradicts the ground truth.
