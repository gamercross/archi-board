#!/usr/bin/env node
// The v2 step table of one board, as a markdown table: which step every frame · flowchart · diagram lands in, and the rule that put it there.
// Reads board-data.js and, when it sits next to it, diagrams.js (the order a board page loads them in).
// `ab steps <board-data.js>` prints the same bytes without Node — rust/tests/steps.sh compares the two.
// Usage: node tools/steps.mjs <board-data.js>
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const S = createRequire(import.meta.url)(path.join(root, 'engine/v2/steps.js'));
const file = process.argv[2];
if (!file) { console.error('Usage: node tools/steps.mjs <board-data.js>'); process.exit(2); }
const ctx = {window: {}}; vm.createContext(ctx);
try {
  const more = path.join(path.dirname(file), 'diagrams.js');
  [file, more].filter((f, i) => i === 0 || fs.existsSync(f)).forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, {filename: f}));
} catch (e) { console.error(`Could not read ${file}: ${e.message}`); process.exit(1); }
if (!ctx.window.BOARD || typeof ctx.window.BOARD !== 'object') { console.error(`Could not read ${file}: no window.BOARD`); process.exit(1); }
process.stdout.write(S.table(ctx.window.BOARD));
