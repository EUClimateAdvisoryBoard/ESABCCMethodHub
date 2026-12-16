// ---------------------------------------------------------------------------
// Build the PGR 2.0 decision map for the Policy Gap 2.0 project workspace.
//
//   node scripts/build-pgr2-decisions.mjs            (writes the dataset)
//   node scripts/build-pgr2-decisions.mjs --check     (verifies, writes nothing)
//
// Input   project-documents/policy-gap-2-0/PGR2_decisions_by_level.md
//         — the Secretariat's working document. It states every decision
//         twice: once in the indented "Overview" outline and once as a row of
//         the "Decision list" table.
// Output  src/data/pgr2-decisions.generated.ts
//
// The script transcribes; it does not interpret. Every title, status and
// detail text in the output is a cell of the table, character for character.
// The outline is used only as a cross-check, and any disagreement between the
// two is a build failure, printed in full, not a silently chosen winner:
//
//   1. ids are unique and both parts list the same ids in the same order;
//   2. the parent implied by the outline's indentation is the table's Parent;
//   3. the outline title is the table's Decision title;
//   4. a decision is marked "(open)" in the outline exactly when its table
//      Status is Open;
//   5. the table's Level number is the outline depth, is one of the levels
//      the document declares, and is the parent's level plus one;
//   6. Status is one of the statuses the document declares.
//
// To change a decision (a status moving from Open to Agreed, a new D42), edit
// the working document and rebuild. Never edit the generated file by hand.
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const SOURCE = 'project-documents/policy-gap-2-0/PGR2_decisions_by_level.md';
const OUT = 'src/data/pgr2-decisions.generated.ts';

const errors = [];
const fail = (msg) => errors.push(msg);

const text = fs.readFileSync(path.join(ROOT, SOURCE), 'utf8');
const lines = text.split(/\r?\n/);

// ─── header ────────────────────────────────────────────────────────────────
const title = (lines.find((l) => l.startsWith('# ')) ?? '').slice(2).trim();
if (!title) fail('No "# " title line.');

const provenance = (lines.find((l) => l.startsWith('Working document')) ?? '').trim();
if (!provenance) fail('No "Working document, …" provenance line.');

// "**Levels:** 1 Foundations · 2 Architecture · … · 5 Details. Each decision builds …"
const levelsLine = lines.find((l) => l.startsWith('**Levels:**')) ?? '';
const levelsMatch = levelsLine.match(/^\*\*Levels:\*\*\s+(.+?)\.\s+(.+)$/);
if (!levelsMatch) fail('No "**Levels:** … . <rule sentence>" line.');
const levels = (levelsMatch?.[1] ?? '')
  .split('·')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => {
    const m = s.match(/^(\d+)\s+(.+)$/);
    if (!m) fail(`Level "${s}" is not "<number> <name>".`);
    return { n: Number(m?.[1]), name: m?.[2] ?? '' };
  });
const rule = (levelsMatch?.[2] ?? '').trim();
levels.forEach((l, i) => {
  if (l.n !== i + 1) fail(`Levels are not numbered 1…n in order (found ${l.n} at position ${i + 1}).`);
});

// "**Status:** Agreed · Proposed · *Open* (in italics)"
const statusLine = lines.find((l) => l.startsWith('**Status:**')) ?? '';
const statuses = statusLine
  .replace('**Status:**', '')
  .split('·')
  .map((s) => s.replace(/\(.*?\)/g, '').replace(/\*/g, '').trim())
  .filter(Boolean);
if (statuses.length === 0) fail('No "**Status:** …" line.');
if (!statuses.includes('Open')) fail('The status list has no "Open" status; the outline check depends on it.');

// ─── overview outline ──────────────────────────────────────────────────────
// "- **D01** Purpose & mandate"            (plain)
// "        - ***D36** Final key message list (open)*"   (open, in italics)
const outline = [];
const stack = []; // ids of the current ancestors, by depth
const OUTLINE_RE = /^( *)- (\*{2,3})(D\d+)\*\* (.+?)(\*?)$/;
for (const line of lines) {
  const m = line.match(OUTLINE_RE);
  if (!m) continue;
  const [, indent, stars, id, rest, closing] = m;
  if (indent.length % 2 !== 0) fail(`${id}: outline indentation is not a multiple of two spaces.`);
  const depth = indent.length / 2 + 1;
  const italic = stars.length === 3;
  if (italic !== (closing === '*')) fail(`${id}: unbalanced italics in the outline line.`);
  const open = / \(open\)$/.test(rest);
  if (open !== italic) fail(`${id}: "(open)" and the italics disagree in the outline line.`);
  if (depth > stack.length + 1) fail(`${id}: outline skips a level (depth ${depth} under depth ${stack.length}).`);
  stack.length = depth - 1;
  outline.push({
    id,
    depth,
    parent: stack[depth - 2] ?? null,
    title: rest.replace(/ \(open\)$/, ''),
    open,
  });
  stack.push(id);
}
if (outline.length === 0) fail('The "Overview" outline has no decisions.');

// ─── decision table ────────────────────────────────────────────────────────
const table = [];
for (const line of lines) {
  if (!/^\| D\d+ \|/.test(line)) continue;
  const cells = line.split('|').slice(1, -1).map((c) => c.trim());
  if (cells.length !== 6) {
    fail(`Table row "${cells[0]}" has ${cells.length} cells, expected 6 (ID, Level, Parent, Decision, Status, Details).`);
    continue;
  }
  const [id, levelCell, parentCell, decision, status, details] = cells;
  const lm = levelCell.match(/^(\d+)\s+(.+)$/);
  if (!lm) fail(`${id}: Level "${levelCell}" is not "<number> <name>".`);
  table.push({
    id,
    level: Number(lm?.[1]),
    levelName: lm?.[2] ?? '',
    parent: parentCell === '–' || parentCell === '-' ? null : parentCell,
    title: decision,
    status,
    details,
  });
}
if (table.length === 0) fail('The "Decision list" table has no rows.');

// ─── cross-checks ──────────────────────────────────────────────────────────
const byId = new Map();
for (const row of table) {
  if (byId.has(row.id)) fail(`${row.id}: listed twice in the table.`);
  byId.set(row.id, row);
}
const outlineIds = new Set();
for (const node of outline) {
  if (outlineIds.has(node.id)) fail(`${node.id}: listed twice in the outline.`);
  outlineIds.add(node.id);
}
for (const row of table) if (!outlineIds.has(row.id)) fail(`${row.id}: in the table but not in the outline.`);
for (const node of outline) if (!byId.has(node.id)) fail(`${node.id}: in the outline but not in the table.`);

for (const row of table) {
  const declared = levels.find((l) => l.n === row.level);
  if (!declared) fail(`${row.id}: Level ${row.level} is not one of the declared levels.`);
  else if (declared.name !== row.levelName) {
    fail(`${row.id}: Level name "${row.levelName}" differs from the declared "${declared.name}".`);
  }
  if (!statuses.includes(row.status)) fail(`${row.id}: Status "${row.status}" is not one of ${statuses.join(' / ')}.`);
  if (!row.title) fail(`${row.id}: empty Decision title.`);
  if (!row.details) fail(`${row.id}: empty Details.`);
  if (row.parent === null) {
    if (row.level !== 1) fail(`${row.id}: has no parent but is at level ${row.level}.`);
  } else {
    const parent = byId.get(row.parent);
    if (!parent) fail(`${row.id}: Parent ${row.parent} is not a decision in the table.`);
    else if (row.level !== parent.level + 1) {
      fail(`${row.id}: level ${row.level} is not its parent ${parent.id}'s level ${parent.level} plus one.`);
    }
  }
}
for (const node of outline) {
  const row = byId.get(node.id);
  if (!row) continue;
  if (node.parent !== row.parent) {
    fail(`${node.id}: outline parent ${node.parent ?? '–'} differs from the table's Parent ${row.parent ?? '–'}.`);
  }
  if (node.title !== row.title) {
    fail(`${node.id}: outline title "${node.title}" differs from the table's "${row.title}".`);
  }
  if (node.depth !== row.level) fail(`${node.id}: outline depth ${node.depth} differs from the table's Level ${row.level}.`);
  if (node.open !== (row.status === 'Open')) {
    fail(`${node.id}: outline ${node.open ? 'marks it' : 'does not mark it'} open, but the table's Status is ${row.status}.`);
  }
}

if (errors.length > 0) {
  console.error(`build-pgr2-decisions: ${errors.length} problem(s) in ${SOURCE} — nothing written.`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

// ─── output ────────────────────────────────────────────────────────────────
// The outline order is the reading order of the diagram (a parent, then its
// subtree), so decisions are emitted in that order rather than by id.
const ordered = outline.map((node) => byId.get(node.id));
const q = (s) => JSON.stringify(s);

const out = `/**
 * PGR 2.0 decisions by level — GENERATED, do not edit by hand.
 * ---------------------------------------------------------------------------
 * Source   ${SOURCE}
 *          (the Secretariat's working document; its own date line is
 *          PGR2_DECISIONS_META.provenance below)
 * Built by scripts/build-pgr2-decisions.mjs  (npm run build:pgr2-decisions)
 *
 * Every title, status and detail text is a cell of the document's "Decision
 * list" table, transcribed character for character. The build fails if the
 * document's indented outline and its table disagree on a parent, a title, a
 * level or an open status, so the tree below is the one both parts describe.
 * Decisions are in outline order: each parent is followed by its subtree.
 *
 * To change a decision, edit the working document and rebuild.
 */

export type DecisionStatus = ${statuses.map(q).join(' | ')};

export interface DecisionLevel {
  n: number;
  name: string;
}

export interface Decision {
  id: string;
  /** Level number, 1 (most fundamental) upwards; equals the depth in the tree. */
  level: number;
  /** Id of the decision this one builds on; null for a foundation. */
  parent: string | null;
  title: string;
  status: DecisionStatus;
  details: string;
}

export const PGR2_DECISIONS_META = {
  title: ${q(title)},
  /** The document's own date and basis line, verbatim. */
  provenance: ${q(provenance)},
  /** The document's own statement of how the levels depend on each other, verbatim. */
  rule: ${q(rule)},
  sourceFile: ${q(SOURCE)},
} as const;

export const PGR2_DECISION_LEVELS: DecisionLevel[] = [
${levels.map((l) => `  { n: ${l.n}, name: ${q(l.name)} },`).join('\n')}
];

export const PGR2_DECISION_STATUSES: DecisionStatus[] = [${statuses.map(q).join(', ')}];

export const PGR2_DECISIONS: Decision[] = [
${ordered
  .map(
    (d) =>
      `  { id: ${q(d.id)}, level: ${d.level}, parent: ${d.parent ? q(d.parent) : 'null'}, title: ${q(d.title)}, status: ${q(d.status)},\n    details: ${q(d.details)} },`,
  )
  .join('\n')}
];
`;

const outPath = path.join(ROOT, OUT);
const counts = statuses.map((s) => `${ordered.filter((d) => d.status === s).length} ${s}`).join(', ');
if (CHECK) {
  const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
  if (current !== out) {
    console.error(`build-pgr2-decisions --check: ${OUT} is out of date with ${SOURCE}. Run npm run build:pgr2-decisions.`);
    process.exit(1);
  }
  console.log(`build-pgr2-decisions --check: ${OUT} matches the document (${ordered.length} decisions: ${counts}).`);
} else {
  fs.writeFileSync(outPath, out);
  console.log(`build-pgr2-decisions: wrote ${OUT} (${ordered.length} decisions: ${counts}).`);
}
