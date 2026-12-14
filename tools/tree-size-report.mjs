// Measures the WarTreeGrid size budget entries on the reproducible source
// fixture and writes the result into size-budget.json for the given version.
// Usage: node tools/tree-size-report.mjs <version> [--check]
// With --check it only verifies the budget and exits 1 when it is exceeded.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const dir = new URL('../packages/components/src/components/tree-grid/', import.meta.url);
const file = new URL('size-budget.json', dir);
const budget = JSON.parse(readFileSync(file, 'utf8'));
const sizes = {};
for (const [name, { files }] of Object.entries(budget.budget))
  sizes[name] = files.reduce(
    (n, f) => n + gzipSync(readFileSync(new URL(f, dir)), { level: 9 }).length,
    0,
  );
const over = Object.entries(sizes).filter(([k, v]) => v > budget.budget[k].max);
if (process.argv.includes('--check')) {
  for (const [k, v] of over) console.error(`over budget: ${k} ${v} > ${budget.budget[k].max}`);
  process.exit(over.length ? 1 : 0);
}
const version = process.argv[2];
if (!version) throw new Error('usage: tree-size-report.mjs <version>');
budget.releases = budget.releases.filter((r) => r.version !== version);
budget.releases.push({ version, sizes });
writeFileSync(file, JSON.stringify(budget, null, 2) + '\n');
console.log(`wrote ${version}`, sizes);
