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

This folder is the skeleton and its frame: the step table, addresses, the shell (step bar + canvas + side panel) and the model adapters. The v1 engine (`engine/v1/`) is still the default and opens exactly as before on its own. Nothing in v2 redraws a model — every board model is drawn by `engine/v1/board.js`, every diagram by `engine/v1/diagram.js`. Inside the shell the board hides its own corner buttons and hands its history to the shell, so there is one set of buttons and one back button (below).

## Open a board with v2

- A board page that loads `engine/v2/switch.js` (after `board-data.js`, before `engine/v1/board.js`) opens in v2 when its address has **`?engine=2`**. Without it nothing changes. The memo example does this: `examples/memo/?engine=2`.
- Any board page on the same server: `engine/v2/index.html?board=<board page>`.
- The board page is opened inside the shell, so it must be on the same origin (a local server, or GitHub Pages). Opening the files directly from disk does not work.

## Files

| File | What it does | Browser · node |
|---|---|---|
| `steps.js` | `ArchiSteps.plan(board)` → the steps and their models. `ArchiSteps.table(board)` → the same plan as a markdown table with the rule behind every row. `ArchiSteps.reqIndex(board)` → every model a requirement number reaches | both |
| `route.js` | `#s=<step>&m=<model>&on=<number>&in=<step inside the board>` — every view has an address; reload, a sent link and the back button land on the same place | both |
| `adapters.js` | one adapter per model kind: where it shows (the v1 board or the shell's pane) and which existing call draws it | both |
| `shell.js` · `shell.css` · `index.html` | the step bar ("3 / 7 · Order", previous · next, Shift + ← →), the place for three views, the canvas and its tools (zoom · fit · full screen), the side panel (models of this step, follow a requirement number) | browser |
| `switch.js` | the `?engine=2` opt-in | browser |
| `chunks.js` | a board that arrives in parts: the summary first, a chunk's boxes when it is opened (below). Works on a plain v1 board page, with or without the shell | both |
| `glance.js` · `glance.css` | the same board **at a glance**: one large card per chunk, a press opens what is inside beside the cards, a chunk file is fetched without loading the page again (below). `?view=board` hands the page to `chunks.js` and the v1 engine | browser |

## One set of buttons, one history

**Buttons.** On its own a v1 board has four corners: its name, More, the frame picker, and fit · zoom · follow the flow. Inside the shell those would double the step bar, so the shell asks the board to hide them and shows its own instead:

| v1 corner | Inside the shell |
|---|---|
| frame picker · Shift + ← → between frames | the step bar and the model list · Shift + ← → (and PageUp · PageDown) between steps, also while the board has the keyboard |
| follow the flow | the steps themselves, previous · next |
| back to where you started (More) | step 1 on the step bar · the browser's back button |
| fit · zoom | the canvas tools, top right of the canvas: zoom out · zoom in · fit (the model as first opened) · full screen |

The canvas tools work on whatever the canvas shows: a board frame is zoomed by the board, a diagram by the pane (it scrolls); a list has nothing to zoom. Full screen gives the canvas the side panel's room and, where the browser allows it, fills the screen; the step bar stays, and Esc leaves.

**History.** The shell owns it. What the reader does goes into the browser history in the order they did it — a step, a model in that step, then steps inside the board (a box, an object, "if this changes", …) — so the back button undoes the steps inside the board first, then the model, then the step. A step inside the board is the board's own v1 address (`#go=ac_api` · `#in=obj,part&m=build`) riding behind the shell's address as `in`, written `<key>:<arguments>[;build]`:

```
#s=build&m=frame:objects                     the object map, as first opened
#s=build&m=frame:objects&in=obj:ac_api       the object "ac_api" opened inside it
#s=judge&m=impact&in=imp:rq_keep             a row of the "if this changes" list, opened on the board (back returns to the list)
```

A sent address with `in` opens the model and then the step inside it, so back returns to the model rather than leaving the board. The board's own path (the ← and the trail at the head of its side panel, ⌫) walks the same history, and starts over with each model.

**The door in v1.** Three calls on `window.ArchiBoard`, used only by a page that wraps the board; a board that is never wrapped is unchanged:

| Call | What it does |
|---|---|
| `chrome(false)` | hides the four corners and the coach mark (`chrome(true)` brings them back) |
| `path({write(step, 'push' \| 'replace', hash), go(n)})` | the board stops writing browser history: every step it would have recorded goes to `write`, and its own back · forward call `go(±n)`. Returns `{home(), show(step), open(hash)}` — start the path over, show a step handed over earlier, open a v1 address as a new step |
| `zoom(factor)` | zooms around the centre of the view and returns the level in percent (`zoom()` only reads it) |

A board page that loads an engine older than this door still opens in the shell: it keeps its own corners and history as in the first skeleton, and the shell's canvas tools stay out of their way.

**Who is looking.** Left of the steps there is a place for three views — owner (a daily look), agent (before changing something), newcomer (the reading order above). Only the newcomer view exists; the other two are places that say "not built yet". Below 1100px the three fold into one button.

## A board that arrives in parts

A large board does not have to arrive at once. `board-data.js` holds a **summary** — one frame per chunk with its counts, and the lines between chunks bundled into a number — and each chunk's boxes live in their own file, fetched when that chunk is opened. The first load stays small however large the board grows (the summary of 60 chunks · 3,000 boxes is 64KB), and a change inside one chunk rewrites one file.

```html
<script src="board-data.js"></script>                 <!-- window.BOARD = {…, chunks: {v: 1, dir: 'chunk', of: {<frame id>: '<file>.js'}, cards, lines}} -->
<script src="…/engine/v2/glance.js"></script>         <!-- opens the cards. With ?view=board it writes chunks.js and engine/v1/board.js instead -->
```

A chunk file fills `window.BOARD_CHUNK['<frame id>'] = {frame, elements, links, diagrams}`: `frame` is laid over the summary frame (its opened shape), `elements` replace that frame's count boxes, `links` are the lines written by this chunk's boxes — a line shows once both of its ends have arrived, so a chunk file never depends on another chunk — and `diagrams` are the drawings of its boxes (a box points at them from `rep.dia`).

### At a glance (`glance.js`) — what the page opens as

| | |
|---|---|
| cards | one card per chunk (twelve at most — the rest are bundled into "Others"): its three counts, a meter, and up to three blocks left to do. From the summary: `chunks.cards = {<frame id>: {n: [done, part, todo], peek: [[state, name] …]}}` |
| lines | between cards, with the number of block lines they stand for (`chunks.lines = [[giver, taker, n]]`). They run in the gaps between cards, never across one |
| a press | opens the chunk beside the cards: its own drawing ("blocks and what they exchange", made from the lines — up to 10 nodes · 12 lines), what it takes and gives, its blocks. A block opens its drawings (`rep.dia`, three at most) or says which type would fit (`rep.later`), then takes · gives · to fill · checked · place · source |
| what is fetched | a card fetches its chunk file and those of the chunks it has lines with, plus `engine/v1/diagram.js` — as script tags; **the page is not loaded again** |
| drawings | fit their cell whole (upright or laid flat, whichever shows larger; nothing scrolls). "Larger" covers the page with one drawing: zoom until the smallest letters are 14px or more, drag, pinch; "Whole" returns |
| phones | below 700px wide — or on a screen under 500px high — a drawing is readable the moment it shows: its smallest letters are 14px or more, in the cell and in "Larger" (a drawing that fits whole at 14px or more is shown whole). A block with a drawing opens with "Larger" first, from the drawing's start (a flow's start dot, else the top left); closing it leaves the block's panel. Of the upright and the flat shape, the one that needs less sideways sliding at 14px is used. A drawing wider than its cell slides sideways alone — the cell slides up and down only. "Whole" shows all of it; + from there returns to the size and place it opened at. A line above such a drawing says it slides sideways (beside "Larger" in the cell, right above the drawing in the large view); a drawing that fits has none. Arriving by a block's address is the same as pressing it. The pills that point at cards out of sight sit below the header (title · counts · "How to use") and never on each other: a panel that rises from the bottom leaves a row for them (60px) while the header is in sight — unless that would leave the panel under 62% of the screen, and then a pill with no room is hidden while the panel is open |
| the address | `#<chunk>` · `#<chunk>/<block>`; every step (card, block, larger) is one step of the back button |
| states | three names, from `BOARD.states` — `ab blocks` writes 있음 · 채울 것 · 없음 |

- **Nothing moves by itself.** Opening and closing never changes the cards' place, zoom or scroll; only a drag, a pinch, the wheel, the keys or "Fit all" do. The look — colours, sizes, places, motion — is one approved sample carried over as it was; `glance.css` is that sample's sheet.
- A cards page keeps the board view: `?view=board` (the link sits in "How to use"; the board view's More menu has the way back), and `?engine=2` opens that board view inside the shell.
- A page that still names `chunks.js` and `board.js` itself keeps opening as the board view.

### The board view (`?view=board` — `chunks.js` in front of the v1 engine)

| | |
|---|---|
| `?c=<frame id>,<frame id>` · `?c=all` | which chunks are open. Pressing a count box opens its chunk; More holds "open all" and "chunks only" |
| `?left=1` | only what is left to do: boxes whose state is `done` (and the count boxes that count them) are left out; a chunk with nothing left says so. The toggle sits next to the board's name — on a narrow screen in its own row, so it never covers the frame picker |
| narrow screens | below 900px the chunks sit in one column with fewer boxes per band (`chunks.narrow = {per, w}`) |
| colours · words | a box is tinted by its state with the engine's own tokens, and the corner marks use the board's own state names (`BOARD.states`) |

- Opening a chunk loads the page again with the new address: the v1 engine reads its data once, when it starts. The back button returns to the view before. (The cards view does not reload.)
- **Nothing here moves the board by itself**, and that is the engine's own switch now: `BOARD.still = true` — a press on a box, a frame or a card opens its description where the board stands; the board moves only when a person asks for the move (fit all, the frame picker, previous · next frame, stepping through a tour, a presentation or a sequence, switching audience, opening an address, `ArchiBoard.openFrame`). `chunks.js` sets it for a chunked board (the v1 engine now holds every board still unless it says `still: false`). `chunks.js` also sets `BOARD.topdown = false`: the chunk frames keep the fixed box sizes they were drawn for, instead of the top-down sheet the v1 engine lays a `view` frame out as. The page that loads after a count box, the toggle, "open all" or "chunks only" starts at the place and zoom the board had: the place travels in the address as `?at=x,y,zoom`, is taken out again, and is handed to the engine as `BOARD.at`. A board without `still` flies to what is pressed, as before.
- A count box has no state of its own (`count: 'done'` says which state it counts), so the engine's tallies never count a count box as a block.
- `chunks.js` uses the places v1 keeps for a page's additions (`ArchiBoard.slot('brand')` · `slot('menu-top')`) and the engine's button classes; `tools/test-chunks.mjs` reads the engine as text and fails if those or the two switches go away.
- Inside the shell (`?engine=2`) the chunk frames sit in the Structure step (`frames[].step = 'build'`, written by `ab blocks`), the toggle stands in the top left corner, and the board stays still. Opening a chunk reloads the inner page, and after that the board's own corners show again — the shell does not hide them a second time yet.
- `ab blocks` writes boards in this shape from a folder of block files — one file per feature, with a state and what it receives and gives. The sample is `examples/blocks/`; how to write blocks is in `skills/archi-board/references/ab.md`.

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

`node tools/test-v2.mjs` — the step table for the memo board and the skill's own board (with and without its `step` fields), four old-shaped fixtures (`tools/fixtures/v2/`: engine-1.0 rows, cards + gantt only, front pictures only, no frames), one fixture that walks the frame rules one by one (`rules.js`), requirement threads, addresses (with a step inside the board), adapters, diagram drawing, the switch, and the door between the shell and v1 read as text. `sh rust/tests/steps.sh` — the same table from `ab steps`. Both run in CI.

When `playwright-cli` is installed the same command also opens the memo board in the shell at 1440 and 390 and walks the history: no v1 corner button shows, nothing overflows, every button has a name, and back returns step inside the board → model → step (`--no-browser` skips it; CI has no browser and reads the text checks only).

`node tools/test-chunks.mjs [ab binary]` — the board that arrives in parts: addresses, laying chunk files over the summary, "left to do only", the narrow layout, the summary (the data received first) under 150KB, and (with a browser) the walk at 1440 and 390 — where every block is pressed and the board's place and zoom must stay, as they must across the toggle and opening a chunk. `sh rust/tests/blocks.sh` — `ab blocks`: the sample is what the blocks give now, one edited block rewrites one chunk file, 3,000 made-up blocks keep the summary under 150KB. Both run in CI.

`node tools/test-glance.mjs` — the cards view: what the files say (nothing sent or stored, no reload, the three state words in the screen · the data · the texts, the sample's colours and measures kept), and (with a browser) the walk at 1440 · 1024 and on phones (390×844 · 360×800 · on its side 844×390): every block of the sample is opened. On the wide screens its drawing sits whole in its cell with its caption in sight and "Larger" reaches letters of 14px or more. On the phones every drawing — four chunks, fourteen blocks, in the cell and in "Larger" — is measured as drawn right after the press: smallest letters 14px or more, its start in sight, nothing moving by itself afterwards; "Whole" then + returns to where it opened; a finger moved sideways on a wide drawing slides the drawing, moved up it slides the panel, and the page never slides sideways; no pill covers the title, the counts, "How to use" or another pill, and "How to use" opens from its left end, middle and right end; a drawing wider than its cell has the "slide sideways" line above it and in sight, in the cell and in the large view; a block's address opens the large view first, and closing it leaves the block's panel (320×568 is walked too). Everywhere the cards' place, zoom and scroll never change. It also opens two other boards on the same engine and checks that a board without `still` flies as before.

## Not yet

The owner and agent views (places only); what More held besides the buttons above — presentation mode, how to read the colours and shapes, the language switch — has no button inside the shell yet (they are still there when the board is opened on its own); a v2-native canvas without the inner frame, and making v2 the default are later stages.
