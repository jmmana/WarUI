// Fails when benchmark results exceed the budget.
// Usage: node tools/bench/check-bar-chart.mjs results.json [history.jsonl]
import { appendFileSync, readFileSync } from 'node:fs';

const config = JSON.parse(
  readFileSync(new URL('./bar-chart-budget.json', import.meta.url)),
);
const [file, history] = process.argv.slice(2);
if (!file) {
  console.error('Pass the results JSON of runBenchmark().');
  process.exit(2);
}
const results = JSON.parse(readFileSync(file));
const failed = results.filter(
  (r) => r.ms > (config.budgets[r.id] ?? r.budgetMs) * (1 + config.tolerance),
);
if (history)
  appendFileSync(
    history,
    `${JSON.stringify({ at: new Date().toISOString(), results })}\n`,
  );
for (const r of failed)
  console.error(`${r.id}: ${r.ms.toFixed(1)}ms over budget`);
process.exit(failed.length ? 1 : 0);
