# engine/v2 — skeleton

A board read **in order**. v1 lays every frame on one infinite canvas and lets the reader roam; v2 keeps that canvas and puts a reading order around it, so someone opening a board for the first time can follow it step by step:

| # | Step | Question it answers | Models it collects (only those the board has) |
|---|---|---|---|
| 1 | Why | Why it exists — goals and requirement numbers | requirement numbers table · design map (`view` + `map`) · goal / principle rows · requirement diagrams |
| 2 | Who · what | Who comes and what they get | one-page picture (`view`) · use case list · use case diagrams · screens |
| 3 | Order | In what order it runs | sequence chain (`view` that is mostly steps) · main loop (`ring`) · flowcharts (`usecases`) · scene cards · sequence / activity / communication / state diagrams |
| 4 | Structure | What it is built from | layered rows (application layer) · object map · app × use case table · class / object / package / component / composite diagrams |
| 5 | Data | What is kept and where it goes | data map · data-layer rows · ER · data flow diagrams |
| 6 | Placement | Where it runs | deployment diagrams · technology-layer frames · technology boxes when nothing else exists |
| 7 | Decisions | What was decided, and what to re-check when it changes | decision charts (`insight`, `insights`) · gantt (`time`) · "if this changes" (impact) |

This folder is **only the skeleton**: the step table, addresses, the shell (step bar + canvas + side panel) and the model adapters. The v1 engine (`engine/v1/`) is unchanged and still the default. Nothing in v2 redraws a model — every board model is drawn by `engine/v1/board.js`, every diagram by `engine/v1/diagram.js`.

## Open a board with v2

- A board page that loads `engine/v2/switch.js` (after `board-data.js`, before `engine/v1/board.js`) opens in v2 when its address has **`?engine=2`**. Without it nothing changes. The memo example does this: `examples/memo/?engine=2`.
- Any board page on the same server: `engine/v2/index.html?board=<board page>`.
- The board page is opened inside the shell, so it must be on the same origin (a local server, or GitHub Pages). Opening the files directly from disk does not work.

## Files

| File | What it does | Browser · node |
|---|---|---|
| `steps.js` | `ArchiSteps.plan(board)` → the steps and their models. `ArchiSteps.table(board)` → the same plan as a markdown table with the rule behind every row. `ArchiSteps.reqIndex(board)` → every model a requirement number reaches | both |
| `route.js` | `#s=<step>&m=<model>&on=<number>` — every view has an address; reload, a sent link and the back button land on the same place | both |
| `adapters.js` | one adapter per model kind: where it shows (the v1 board or the shell's pane) and which existing call draws it | both |
| `shell.js` · `shell.css` · `index.html` | the step bar ("3 / 7 · Order", previous · next, Shift + ← →), the canvas, the side panel (models of this step, follow a requirement number) | browser |
| `switch.js` | the `?engine=2` opt-in | browser |

## How steps come out of board data

- Steps with no model are left out, and the counter counts only the steps shown — an old board with no requirements simply starts at step 2.
- A frame goes to one step, by the first rule that fits:
  1. its own `step` field (below);
  2. its layout — `objects` · `matrix` → Structure, `datamap` → Data, `time` · `insight` → Decisions, `ring` → Order, `screens` → Who · what, `view` + `map` → Why;
  3. the **one-page picture** → Who · what. It is the front picture (`view`) that `start` names — the frame a first-time reader opens on. On a board with no such `start` it is the first front picture whose boxes are a mix (no ArchiMate layer holds half of them);
  4. any other front picture (`view`) → the layer it draws most, even under half (a tie goes to the earlier step). Mostly steps is the sequence chain (Order); a picture with no boxes stays in Who · what;
  5. `cards` → the step most of its diagrams (`dia`) belong to; cards with no diagrams are an order of scenes (Order);
  6. `rows` and anything else → the layer that holds half or more of its boxes. When no layer holds half it is the layered view itself (Structure). No boxes but flowcharts of its own (`usecases[].f`) → Order. Nothing to go by → Structure.
- A diagram goes by its `type`. A step that has boxes of its layer but no frame or diagram still gets a list of those boxes.
- Two optional fields override the guess: `frames[].step` and `diagrams.<id>.step` (one of `why who order build data place judge`). v1 ignores them, so format 1 stays valid, and a board without them opens as before.

## Checking the table

```sh
node tools/steps.mjs docs/board/board-data.js    # or, without Node:  ab steps docs/board/board-data.js
```

Both print the step table of a board — one row per model, with the rule that put it there (`7 of 16 boxes: Order`, `opening frame (start)`, `step field` …). Read it once per board: every frame should sit under the question it answers.

- The rules live twice, in `steps.js` and in `rust/src/steps.rs`. `rust/tests/steps.sh` compares the two tables byte for byte and holds the two boards in this repository to reviewed samples (`rust/tests/steps/`), so a change in the rules shows up as moved rows.
- What the rules cannot tell: a card frame that is a list rather than scenes, and a picture drawn with boxes of one layer about another subject. Give those a `step`. The skill's own board (`docs/board`) carries two — "how a word becomes a board" is drawn with program boxes but tells an order (`step: 'order'`), and the method cards are principles, not scenes (`step: 'why'`).

## Following a requirement number

Pick `FR-1` in the side panel: every model it reaches gets a tag, the step bar marks the steps it reaches, and the side panel lists the places in reading order. On a board frame the v1 impact view lights what it reaches; on a diagram the nodes that carry the number are highlighted. The rules are the simple ones (realization lines, `reqs` fields, `of` links); `ab req` remains the full count.

## Tests

`node tools/test-v2.mjs` — the step table for the memo board and the skill's own board (with and without its `step` fields), four old-shaped fixtures (`tools/fixtures/v2/`: engine-1.0 rows, cards + gantt only, front pictures only, no frames), one fixture that walks the frame rules one by one (`rules.js`), requirement threads, addresses, adapters, diagram drawing, and the switch. `sh rust/tests/steps.sh` — the same table from `ab steps`. Both run in CI.

## Not in the skeleton

The v1 corners (frame picker, more menu) still show inside the canvas; history inside the board and the shell's history are not joined yet; presentation mode, a v2-native canvas without the inner frame, and making v2 the default are later stages.
