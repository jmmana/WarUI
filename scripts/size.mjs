// Per-entry gzip size of the built components, compared with size-budget.json.
//   node scripts/size.mjs            print the table
//   node scripts/size.mjs --check    exit 1 if an entry with "enforce": true is over budget
//   node scripts/size.mjs --seed     write size-budget.json (measured + 15 %, informational)
//   node scripts/size.mjs --write    rewrite the size table in PROGRESS.md and docs/progress/size.json
//   node scripts/size.mjs --json     only rewrite docs/progress/size.json (read by `pnpm progress` and the docs)
// Needs `pnpm run build` first (reads packages/components/dist).
// Dynamic imports (lazily loaded features, exporters, extra locales) are not
// counted: an entry's size is what a page downloads when it imports it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import {
  budgetFor,
  compare,
  failing,
  formatTable,
  replaceSection,
} from './size-lib.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = `${root}packages/components/dist/components`;
const budgetPath = `${root}packages/components/size-budget.json`;
const progressPath = `${root}PROGRESS.md`;
const sizeJsonPath = `${root}docs/progress/size.json`;
const external = ['react', 'react-dom', 'vue', '@angular/*'];
const lazyImportsExternal = {
  name: 'lazy-imports-external',
  setup(b) {
    b.onResolve({ filter: /.*/ }, (args) =>
      args.kind === 'dynamic-import'
        ? { path: args.path, external: true }
        : undefined,
    );
  },
};

async function gzipBytes(options) {
  const out = await build({
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    write: false,
    logLevel: 'silent',
    external,
    plugins: [lazyImportsExternal],
    ...options,
  });
  return gzipSync(out.outputFiles[0].contents, { level: 9 }).length;
}

export async function measure() {
  const sizes = {};
  for (const d of readdirSync(dist, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    for (const file of [`war-${d.name}.js`, 'full.js']) {
      const path = `${dist}/${d.name}/${file}`;
      if (existsSync(path)) {
        sizes[`${d.name}/${file.replace(/\.js$/, '')}`] = await gzipBytes({
          entryPoints: [path],
        });
      }
    }
  }
  sizes['lit (floor)'] = await gzipBytes({
    stdin: {
      contents: "export * from 'lit';",
      resolveDir: `${root}packages/components`,
    },
  });
  return sizes;
}

const args = new Set(process.argv.slice(2));
const sizes = await measure();
if (args.has('--seed')) {
  const entries = Object.fromEntries(
    Object.entries(sizes).map(([e, b]) => [
      e,
      { budget: budgetFor(b), enforce: false },
    ]),
  );
  writeFileSync(
    budgetPath,
    `${JSON.stringify({ comment: 'Budgets in KB gzip (measured + 15 %). All informational ("enforce": false) in phase 0; budgets become enforced per migrated component in phase 2 of #3800.', entries }, null, 2)}\n`,
  );
}
const budgets = existsSync(budgetPath)
  ? (JSON.parse(readFileSync(budgetPath, 'utf8')).entries ?? {})
  : {};
const rows = Object.entries(sizes).map(([e, b]) => compare(e, b, budgets));
const table = formatTable(rows);
console.log(table);

if (args.has('--write') || args.has('--json')) {
  // Committed so `pnpm progress:check` and the docs build need no full build: gzip bytes of each war-<name> entry.
  const perComponent = Object.fromEntries(
    Object.entries(sizes)
      .filter(([e]) => /^[^/]+\/war-[^/]+$/.test(e))
      .map(([e, b]) => [e.split('/')[0], b])
      .sort(([a], [b]) => a.localeCompare(b, 'en')),
  );
  writeFileSync(sizeJsonPath, `${JSON.stringify(perComponent, null, 2)}\n`);
}

if (args.has('--write')) {
  const date = new Date().toISOString().slice(0, 10);
  const body = [
    '## Bundle size per entry',
    '',
    `Measured ${date} with \`node scripts/size.mjs --write\` (${rows.length} entries).`,
    'Method: each built entry in `packages/components/dist/components/<name>/` (`war-<name>.js`, `full.js`) is bundled alone with esbuild (React, Vue and Angular external; dynamic imports, which load lazily, are not counted), then gzipped at level 9. Budgets live in `packages/components/size-budget.json` and are informational until phase 2 of #3800.',
    '',
    'A host can measure an entry itself:',
    '',
    '```sh',
    "npx esbuild node_modules/@warlockcode/warui/dist/components/button/war-button.js --bundle --minify --format=esm --platform=browser --external:react --external:react-dom --external:vue '--external:@angular/*' | gzip -9 | wc -c",
    '```',
    '',
    table,
  ].join('\n');
  writeFileSync(
    progressPath,
    replaceSection(readFileSync(progressPath, 'utf8'), body),
  );
}

const bad = failing(rows);
if (args.has('--check') && bad.length > 0) {
  console.error(`Over budget: ${bad.map((r) => r.entry).join(', ')}`);
  process.exit(1);
}
