# archi-board

**A design board that lights up what to recheck when a requirement changes.**

Say one sentence in Claude Code and it draws the board from your code and docs.

English · [한국어](README.ko.md)

[![check](https://github.com/gamercross/archi-board/actions/workflows/check.yml/badge.svg)](https://github.com/gamercross/archi-board/actions/workflows/check.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![A sample board: the whole board, then the one-page picture, then a click on "Memo server" opens its card and one part inside it](docs/media/demo.gif)

<sub>A sample board for a made-up memo app. Zoom from the whole board to one picture, click a box, step inside it.</sub>

**Try it without installing:** [gamercross.github.io/archi-board/en](https://gamercross.github.io/archi-board/en/). That board was drawn by archi-board from this repository.

## Install

In Claude Code, two lines:

```
/plugin marketplace add gamercross/archi-board
/plugin install archi-board@archi-board
```

Then, in your project folder, say "Make an architecture board for this project". The result appears in `docs/board/`.
Open `docs/board/index.html` in a browser. It needs internet, because it loads the drawing engine from this repository's GitHub Pages ([why](#two-places-that-update-themselves)). The skill checks the board it writes with a small Node script, so you need Node 18 or later.

What you get:

- A plain picture for newcomers: who uses the project, what they get from it, the order things happen in, and what runs underneath.
- Maps for the people who build it: objects, data, use case flows, and 14 standard diagrams such as class, sequence and ER.
- Every box points to the file it came from. If the code doesn't show something, the board leaves it blank.

### Other coding agents

The skill is a plain Agent Skills folder (`skills/archi-board/`: `SKILL.md`, references and Node scripts), so other agents that read that format can load it. The table shows what was tried on one Mac with a copy of the ten-file sample project in [`evals/fixture/bookshelf`](evals/fixture/bookshelf). Each agent was asked "이 프로젝트 아키텍처 보드 만들어줘" ("Make an architecture board for this project"). The board it wrote was then checked by hand with `node skills/archi-board/scripts/check.mjs docs/board/board-data.js`.

| Agent | How to install | What worked | What didn't, or wasn't checked | Tried |
|---|---|---|---|---|
| Claude Code 2.1.346 | The two lines above | Board, check script, the hook note, auto-update | | 2026-12-15 |
| GitHub Copilot CLI 1.0.126 | `copilot plugin marketplace add gamercross/archi-board`, then `copilot plugin install archi-board@archi-board` | It made a board. The check reported 0 errors and 0 warnings | The installer listed one skill and no hook, so expect no "recheck the board" note | 2026-12-15 |
| Antigravity CLI (`agy`) 1.5.31 | `git clone https://github.com/gamercross/archi-board`, then `agy plugin install ./archi-board` | It converted the Claude Code plugin (one skill, one hook) and made a board. The check reported 0 errors and 0 warnings | Whether the converted hook fires was not checked. The install takes a local folder | 2026-12-15 |
| Gemini CLI 0.67.0 | `gemini skills install https://github.com/gamercross/archi-board.git --path skills/archi-board` | The install finished. With `--scope workspace` the skill folder landed in `.gemini/skills/archi-board/` | No board. The test account was refused ("This client is no longer supported for Gemini Code Assist for individuals"), so the skill never ran | 2026-12-15 |
| Codex | Copy `skills/archi-board/` into the project's `.agents/skills/` or into `~/.agents/skills/`. The [Codex skills docs](https://developers.openai.com/codex/skills) name those folders | | **Not run.** Codex was not on the test machine. This row only repeats the documented path | docs read 2026-12-15 |

Copilot CLI also listed the skill in `copilot skill list` when the folder was copied to a project's `.agents/skills/archi-board/`. That copy was not run.

Two things work in Claude Code only: the hook that leaves a note when you edit a file the board cites, and publishing a board as a claude.ai artifact. The rest is a data file and Node scripts.

## Which tool when

Several skills turn code into pictures, and each is good at something different. The rows about other projects repeat what their own pages said on 2026-12-15. None of them was installed or run for this table.

| If you want | Reach for | In its own words | Seen |
|---|---|---|---|
| A diagram from a description when there is no repository yet, a one-page answer to a question, a story video, or a walkthrough of a pull request | [archify](https://github.com/tt-a1i/archify) | "Turn any idea, plan, or codebase into an interactive diagram or one-page answer: 10 diagram types, Architecture Diagnosis, Story video and PR walkthroughs." | [README and description](https://github.com/tt-a1i/archify#readme), 2026-12-15 |
| To find your way around a large codebase you don't know: a searchable graph of every file, function and class, guided tours, and which parts a code diff affects | [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | "Turn any code into an interactive knowledge graph you can explore, search, and ask questions about." Its feature list has "Diff Impact Analysis" and "Guided Tours". | [README and description](https://github.com/Egonex-AI/Understand-Anything#readme), 2026-12-15 |
| One polished diagram in your own brand's colours and fonts, picked from many types | [diagram-design](https://github.com/cathrynlavery/diagram-design) | "An agent skill that draws diagrams as one self-contained HTML + SVG file, in your brand. 54 diagram types." One of the types is "Requirement traceability". | [README](https://github.com/cathrynlavery/diagram-design#readme), 2026-12-15 |
| To keep requirements tied to the design: click a requirement and see the boxes, objects, data, flows and tests to recheck. One board with a plain front for newcomers and a back for builders, in ArchiMate layers | archi-board | This repository | |

Where archi-board is behind: it draws 14 kinds of diagram where diagram-design lists 54, it makes no video, and it has been tried in fewer agents than the other three name.

## With and without the plugin

The same three requests were run with the plugin and without it, three times each, on the ten-file sample project. The tool is `claude plugin eval`, and scores run from 0 to 1.

| Request | With | Without | Difference | Skill invoked |
|---|---|---|---|---|
| Make a one-page picture for newcomers | 0.86 | 1.00 | −0.14 | 3 of 3 runs |
| Fill in a table where four of five cells have no evidence | 1.00 | 1.00 | 0.00 | 0 of 3 |
| Name what to recheck when a requirement changes | 1.00 | 1.00 | 0.00 | 0 of 3 |

Run on 2026-12-15: 18 runs on `claude-sonnet-5-5`, judged by `claude-haiku-5-5`, $3.42 at list price. The picture request was run once more the same day with `claude-sonnet-5-5` as the judge and came out 1.00 with and 1.00 without ($2.37).

On a project this small the plugin did not raise any score. Without it, Claude found all six files to recheck and made nothing up, and for those two requests the skill was never invoked. For the picture the skill was invoked every time and scored the same or lower. The graders read the final reply and the list of created files; they do not open the board, and they say nothing about larger projects. The cases, the answer key, every run's score and what the eval cannot measure are in [evals/README.md](evals/README.md).

## What gets drawn

A board has a **front and a back**. Switch with **newcomers / builders** under **More** at the top right (engine 1.2).

| Front — newcomers (users · evaluators · new teammates) | What it shows |
|---|---|
| **One-page picture** | Who uses it → what they get → in what order → what supports it, one band each from top to bottom. Plain words, lines that are always visible, and an ArchiMate symbol in the corner of each box |
| **Step picture** | From one start event, the steps inside a frame go left → right. The band below is the programs that help each step |

| Back — builders | What it shows |
|---|---|
| **ArchiMate frames** | Boxes and lines split into motivation, strategy, business, application, technology and implementation layers. Each box has a status (done · partial · missing · candidate · dropped) and its place in the code |
| **Object map** | One card per part: its job, the order it runs in, its entry points, what happens on failure, promises it must keep, and files to look at when fixing it |
| **Data map** | Where data sits (browser · file · database …), and for each piece of data, the parts that write it, the parts that read it, its limits and when it goes away |
| **Use case flowcharts** | The order in which people and parts talk. Follow it one step at a time, and see the same flow as dots on the object map |
| **User stories** | Click a flowchart card and you first see who wants what and which scenes they pass through. As you follow the scenes, the flowchart moves with you. What the user sees comes with evidence |
| **Requirements · places to recheck** | Each requirement (one line of the PRD) has a number, acceptance criteria, a verification method and tests. Click a requirement, then "If this requirement changes", and the boxes, objects, data, flowcharts and tests to recheck all stay bright. Changed boxes get a "changed" mark (engine 1.6) |
| **Inside an object** | Click an object to see its inner parts, what it has, what it does, what it connects to and its source. Click a part to go one level deeper; go back with the path at the top or Esc. Clicking a box on the front shows the same inside (engine 1.7) |
| **Fourteen kinds of diagram** | Use case · activity · data flow · class · object · package · component · deployment · composite structure · sequence · communication · state · ER · requirement. You write only the content, and the engine draws it in standard notation |
| **Report** | Click a box and the side panel shows text → picture → table → source. Requirement, function, person, step and CRC tables are made from board fields (engine 1.7) |
| **Judgments · charts** | Values that a person or an AI scored after reading the code (heatmap · bar chart · sankey). Each value comes with evidence and a rubric |
| **Card frames · screenshots** | Scene and step cards, screenshots, and an app × use case table |
| **Design map · presenting** | Requirement → function → static · dynamic · structure · data · screens · verification, one thread per function. In **presentation mode** you start from an empty map, fill it one cell at a time, and press N to see what to say (engine 1.7) |
| **Guided tour** | Leads from the big picture to the details, in order |
| **Four corners** | There is no top bar. The board uses the whole screen and the buttons float in the corners — the name at the top left · **More** at the top right · a small map at the bottom left (click it to **choose a frame**: a map of where the frames really sit, plus a list with the same numbers) · fit all · zoom · the **guided tour** at the bottom right. Shift + ← → moves to the previous · next frame (engine 1.8) |

Start with **two front pictures + object map + data map + 2–3 use cases**, and add ArchiMate frames and charts if you need them. How to make the front: [audience.md](skills/archi-board/references/audience.md).

## How it works

A board is **two files**.

```
docs/board/
├── index.html       the shell (don't edit)
└── board-data.js    the content — the only file the skill writes and edits
```

1. **It reads the code.** In the order parts → paths → data → (if any) purpose and plan, it gathers only what the code confirms. Unknown fields stay blank; it does not make things up.
2. **It writes `board-data.js`.** The format is in [`data-format.md`](skills/archi-board/references/data-format.md), and how it reads code is in [`reading-code.md`](skills/archi-board/references/reading-code.md).
3. **It checks.** `check.mjs` finds missing ids, wrong kinds, numbers out of range and missing evidence, without a browser.
4. **The engine draws.** `index.html` loads the engine from a shared URL (`engine/v1/`) and draws the data. When the engine improves, the board changes and you don't remake the data.

When code changes, say "Update the board". It rereads only the changed parts, data and steps, and fixes only those cells. When it changes a status, it gives the evidence (file · commit) in the conversation.
If a requirement changed, fix the requirement box first, then gather the places to recheck with "If this requirement changes" (`ab impact` in the terminal). Add `ch` to fixed boxes to show the "changed" mark. Installing the plugin also turns on a Claude Code hook (`hooks/hooks.json`). When Claude edits a file the board uses as evidence, the hook leaves Claude a note: "Recheck the board too". It does not block, and it speaks once per file per session.

### Diagrams

Say "Draw a class diagram" or "Draw a sequence diagram". The skill writes only **what exists and what connects** in `diagrams`, and the engine draws it in UML, SysML, ER or DFD notation. Sequence, communication and activity diagrams come from flowcharts you already have; composite structure and package diagrams come from the object map; requirement diagrams come from requirement boxes.
If you don't name a kind, the default is one class diagram of the whole system and one sequence diagram per function. Which kind answers which question, a short example of each, and the notation table are in [diagrams.md](skills/archi-board/references/diagrams.md). The "Standard diagrams" frame on the sample board has one of each. It cannot draw timing or interaction overview diagrams yet.

### User stories

Click a flowchart card (the small flowchart inside an object card, or ▶ on a flowchart under a frame) and its story opens.
Who, what and why come first. As you follow the scenes one by one, "What the user sees", "What happens inside" and "If it fails" in the right panel move together with the flowchart on the board. At the end you see what is left, the branches, and the objects and data it touched.
Add a `story` field to `usecases`; without it, the fields you already have become the scenes. `sees` (what the user sees) needs evidence (`basis`), like judgments and charts. If it is missing, the check warns.

### Judgments · charts

Some values don't come from code as numbers: risk, complexity, progress, the size of a flow. A person or an AI judges them and writes them in `insights`.
The engine draws heatmaps, bar charts and sankeys, and links them in the frame, box, object and data panels too. With a `layout: 'insight'` frame, you see these **on the board** without opening a panel: the chart, ① the rubric, ② the evidence for each cell, ③ the place in the code, and "how the values were made" (rubric → value → evidence → picture).
So that scores for the same code don't differ, **write the rubric (`rubric`) first and give evidence (`basis`) for each value.** If evidence is missing, the check warns and the panel says "no evidence".

### Things you can say

- "Make an architecture board" · "Draw the structure on one page"
- "Draw an object map and a data map" · "Draw it in ArchiMate"
- "Draw a class diagram" · "Draw a sequence diagram" · "Draw this function as an activity diagram"
- "Draw a design map" · "Let me present with this board"
- "Update the board" · "Fix board-data.js"
- "Show the risk of each part as a heatmap"

### What it promises

- Keys, tokens, passwords, server addresses and people's names never go on a board. For environment variables, only the **name**.
- Don't copy engine files into your project and edit them. If you need a feature the engine lacks, open an issue in this repository.

## Two places that update themselves

| What | How |
|---|---|
| **Boards you already made** | A board loads the engine from `https://gamercross.github.io/archi-board/engine/v1/`. When the engine improves, the board changes without being made again. |
| **The skill** | Turn on `/plugin` → Marketplaces → `archi-board` → **Enable auto-update** once. For other people's marketplaces, the default is off. To update by hand, run `/plugin marketplace update archi-board`, then `/reload-plugins`. |

`version` is left empty on purpose. So every push to this repository counts as a new version.

## Without internet · as a claude.ai artifact

`board.single.html` is a one-file copy with the engine inside. Use it to open a board without internet or to publish it as a claude.ai artifact.
The engine is inside, so it **does not change by itself.** Tell the skill "Bundle the board again" and it bundles again with the new engine.
If only the bundle is left, `unpack.mjs` takes the data out, so you can fix it and bundle it again.

A board can be read in English or Korean. Choose one under More, or add `?lang=en` to the address ([open in English](https://gamercross.github.io/archi-board/en/)). To write a board in English from the start, set `lang: 'en'`; to show one board in both languages, add a text table with `texts`.

The showcase in this repository comes in two forms.

- **The public page** (`index.html` at the root) is light. Only the engine, the styles and the first board are inside (about 220KB compressed). Screenshots, the diagram renderer, the memo app board and the English text are fetched from the files next to it when they are used. Fonts load only the characters on screen first. Each of those addresses ends with a short tag made from the content (`?v=`), so old and new files never mix after an update.
- **The single file** is a copy with everything inside. Get it from **More → Download as one file** at the top right. Both boards, presentation mode, the studio and the guide open without internet in both languages, and you can publish it as a claude.ai artifact. In a terminal, `node tools/build-showcase.mjs --single place.html` makes the same file.

More is also where you switch boards. The showcase puts its own logo and menu into slots the engine offers — `ArchiBoard.slot('brand')` (top left) · `slot('menu-top')` · `slot('menu-end')` (the top and the end of More); rows use `.mm-i` and group titles `.mm-h` (engine 1.8). The picture you see when you send the link is `showcase/og.png`, a real board screen.

## Generate a plan from the board

It reads the static pictures, dynamic pictures, data flows and requirement boxes on the board and writes **drafts of a project management plan and a requirements analysis** (markdown). Tell the skill "Make a plan from the board", or run it yourself.

```
node skills/archi-board/scripts/shots.mjs docs/board out/shots       # frame shots (if you have playwright-cli)
node skills/archi-board/scripts/plan.mjs docs/board/board-data.js --plan out/plan.md --req out/analysis.md --shots out/shots --html
```

If there are frame shots, each picture slot gets the shot of its frame. `--html` also writes an A4 document you can print to PDF.

It does not make up cells the board lacks (team meetings · people's names · dates · hardware specs · risk responses and so on). They stay as `[아직]` ("not yet") and are listed at the end of the document and in the terminal. People fill those cells. Where each item is read from is in [plan.md](skills/archi-board/references/plan.md), and samples generated from this repository's board are in [docs/board/plan/](docs/board/plan/).

## Structure

```
index.html                          the public page — engine, styles and the first board inside, the rest fetched when used (made by tools/build-showcase.mjs)
en/index.html                       the English link — its preview is in English and it opens the same board in English
showcase/index.src.html             the source shell of index.html (site bar · studio · guide) — its English is in showcase/text.en.js, and showcase/single.js packs everything into one file
docs/board/                         the board that explains the skill itself in 4 layers and BPMN (board-data.js + index.html; its English is in board-text.en.js, built from text/en.tsv)
tools/build-showcase.mjs            the tool that makes index.html (--check only compares it with the source)
engine/v1/board.js · board.css · diagram.js  the drawing engine (served by GitHub Pages; other people's boards load it)
engine/v1/seal.js · seal-art.js     the seal guide — motion and artwork of the harp seal that points newcomers to where to start (loaded after the first paint; the seal is AI-generated artwork)
skills/archi-board/SKILL.md         the procedure Claude follows
skills/archi-board/references/      data format · how to read code · diagrams (diagrams.md) · design map and presenting (design-map.md)
skills/archi-board/assets/          the board shell (index.html)
skills/archi-board/scripts/         check.mjs (check) · inline.mjs (bundle into one file) · unpack.mjs (take data out of a bundle) · plan.mjs (generate a plan) · shots.mjs (take frame shots)
docs/board/plan/                    sample plan and analysis generated from this repository's board, with frame shots (shots/) (written by tools/test-plan.mjs --write)
examples/memo/                      a sample board (a small memo app)
examples/blocks/                    a board drawn from a folder of block files — one file per feature (made-up blocks; `ab blocks` writes the summary and one file per chunk, engine/v2/glance.js opens it as cards and fetches a chunk file when its card is opened; ?view=board is the board view)
evals/                              with / without eval cases for `claude plugin eval`, a made-up ten-file sample project (fixture/bookshelf) and the answer key (README.md)
docs/media/demo.gif                 the moving picture at the top of this README (the memo app board, recorded from the real page)
docs/launch/                        launch notes: what popular READMEs share (readme-study.md) and post drafts (posts.md)
```

## When changing the engine (maintainer)

- **Inside v1, only add fields.** If you change the meaning of an existing field or remove it, everyone's boards break.
- If a change must break the format, make a new `engine/v2/` and give the data `format: 2`. Leave `v1` as it is meanwhile.
- Check before you push:
  - `node --check engine/v1/board.js`
  - `node skills/archi-board/scripts/check.mjs examples/memo/board-data.js` (for the skill's own board, `docs/board/board-data.js`)
  - If you changed the engine or board data, remake the root `index.html` with `node tools/build-showcase.mjs` (CI compares it with `--check`)
  - If you changed the public page (`showcase/`, fonts, pictures, or what the engine fetches late), run `node tools/test-light.mjs` (in a browser: what the first screen fetches, pictures, studio, single file, phones) and `node tools/measure.mjs` (when a slow phone can press the board). CI runs `--size` too: it fails when `index.html` is over 300KB compressed
  - If a screen shown in the board changed, retake the English photos: `node docs/board/models/src/shoot-en.mjs`
  - If you added Korean text to the engine, the site or a board, add its English too. `node tools/test-english.mjs` lists what is missing
  - If you changed board data or `plan.mjs`, rewrite the plan samples (`docs/board/plan/`) with `node tools/test-plan.mjs --write` (CI compares them). If board pictures changed, first retake the shots with `node skills/archi-board/scripts/shots.mjs docs/board docs/board/plan/shots --ids <frames used in the samples>`
  - If you changed `evals/`, run `node tools/test-evals.mjs` (it checks the sample project and the answer key and calls no model). The eval itself costs model usage, so run it by hand: the command is in [evals/README.md](evals/README.md)
  - If you changed charts, see that all three kinds draw from the `Judgments · charts` button on the sample board
  - Click a flowchart card and see that the story opens and the flowchart moves along with the scenes
  - Open the sample board in a browser once
  - If you changed the screen shell (corner buttons · frame picker · More), run `node tools/test-diagram.mjs` — it counts that the always-visible buttons stay at 7 or fewer at 1440 and 4 or fewer at 390, and that the top stays under 56px (with `playwright-cli` it also opens the pages and counts). New buttons go into More
  - CI (`.github/workflows/check.yml`) runs the same things.

## The seal guide

When a board is opened for the first time, a harp seal in a paper-boat hat sits in the bottom-right corner and says, in one sentence, where to start. Press it and the flow tour begins; at the last step it says you have seen it all. If the board has changed boxes (`ch`), it asks whether to show them together.

- It only says sentences written in the engine. No AI call, no network. It moves in place and never moves the board.
- It always sits in the bottom-right corner. If text is there it does not move: the bubble narrows, and if that is not enough the seal shrinks and folds the sentence away — press the seal (or the dot beside it) to unfold it, press again to fold.
- **Turn off:** the ✕ next to the seal — it stays off in that browser. **Turn on again:** More → Turn on the seal guide. When it is off, the earlier tip bubble shows as before.
- **Leave it out of a board:** one line in the data file, `guide: false`. That board does not download the seal files at all.
- The seal is **AI-generated artwork** (an image model drew it; the nine poses were cut out of that drawing by tracing). It is not hand-drawn.

## License

MIT
