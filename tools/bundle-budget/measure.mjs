// Bundle-size budget tool. Builds each component entry
// (packages/components/src/components/<name>/war-<name>.ts) with Vite
// (rolldown), code splitting ON, minified, and reports its FIRST-LOAD gzip
// size: the entry chunk plus every chunk reachable through static imports,
// concatenated and gzipped -9 once. Lazy import() chunks are not counted and
// there is no limit on the full component (unbreakable rule 2).
//
//   node tools/bundle-budget/measure.mjs             check against budgets.json
//   node tools/bundle-budget/measure.mjs --seed      write budgets.json (first load + 5 %)
//   node tools/bundle-budget/measure.mjs --only=button,tabs
//
// The check also fails when component code loads the core root barrel (#3886).
import { existsSync, readdirSync, writeFileSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { findRootBarrelImports } from './root-barrel.mjs';
import { createMinifyStylesPlugin } from '../minify-styles/vite-plugin.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const componentsDir = `${root}packages/components/src/components`;
export const budgetFile = fileURLToPath(
  new URL('./budgets.json', import.meta.url),
);
export const HEADROOM = 1.05;

export function listEntries(only) {
  return readdirSync(componentsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => existsSync(`${componentsDir}/${name}/war-${name}.ts`))
    .filter((name) => !only || only.includes(name))
    .sort();
}

/** The library build of one component entry, as it is measured. */
function createBuildConfig(name) {
  return {
    root,
    logLevel: 'silent',
    configFile: false,
    // Always the production build (Lit's dev build adds ~4 KB that never ships), whatever NODE_ENV the caller has.
    mode: 'production',
    define: { 'process.env.NODE_ENV': '"production"' },
    // The published dist ships minified css`` literals; measure the same.
    plugins: [createMinifyStylesPlugin()],
    resolve: {
      alias: {
        '@warlockcode/warui-themes': `${root}packages/themes/src/index.ts`,
        // Before the package alias, which would also capture this subpath.
        '@warlockcode/warui-core/i18n/messages': `${root}packages/core/src/i18n/messages`,
        '@warlockcode/warui-core/': `${root}packages/core/src/`,
        '@warlockcode/warui-core': `${root}packages/core/src/index.ts`,
      },
    },
    build: {
      write: false,
      minify: true,
      target: 'es2022',
      lib: {
        entry: `${componentsDir}/${name}/war-${name}.ts`,
        formats: ['es'],
        fileName: 'out',
      },
    },
  };
}

/** Builds one component and returns the chunks of its first load (entry plus static imports). */
export async function buildFirstLoad(name) {
  // Vite derives its resolve conditions (Lit dev vs prod) from process.env.NODE_ENV.
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let result;
  try {
    result = await build(createBuildConfig(name));
  } finally {
    if (previousEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnv;
  }
  const outputs = (Array.isArray(result) ? result : [result]).flatMap(
    (r) => r.output,
  );
  const chunks = new Map(
    outputs.filter((o) => o.type === 'chunk').map((o) => [o.fileName, o]),
  );
  const entry = [...chunks.values()].find((c) => c.isEntry);
  const seen = new Set();
  const pending = [entry.fileName];
  while (pending.length) {
    const file = pending.pop();
    if (seen.has(file) || !chunks.has(file)) continue;
    seen.add(file);
    pending.push(...chunks.get(file).imports);
  }
  return [...seen].map((file) => chunks.get(file));
}

/** Gzips -9 the concatenated code of the given chunks. */
export function gzipChunks(chunks) {
  return gzipSync(chunks.map((chunk) => chunk.code).join(''), { level: 9 })
    .length;
}

/** First-load gzip size of one component. */
export async function gzipSizeOf(name) {
  return gzipChunks(await buildFirstLoad(name));
}

export function checkBudgets(sizes, budgets) {
  const rows = Object.entries(sizes).map(([name, size]) => {
    const budget = budgets[name];
    const status =
      budget === undefined ? 'NO BUDGET' : size > budget ? 'OVER' : 'ok';
    return { name, size, budget, status };
  });
  return { rows, failed: rows.filter((r) => r.status !== 'ok') };
}

export function formatTable(rows) {
  const w = Math.max(9, ...rows.map((r) => r.name.length));
  const line = (a, b, c, d) =>
    `${a.padEnd(w)}  ${b.padStart(9)}  ${c.padStart(9)}  ${d}`;
  return [
    line('component', 'gzip (B)', 'budget (B)', 'status'),
    ...rows.map((r) =>
      line(r.name, String(r.size), String(r.budget ?? '-'), r.status),
    ),
  ].join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const only = args
    .find((a) => a.startsWith('--only='))
    ?.slice(7)
    .split(',');
  const seed = args.includes('--seed');
  const sizes = {};
  for (const name of listEntries(only)) sizes[name] = await gzipSizeOf(name);
  if (seed) {
    const previous = existsSync(budgetFile)
      ? JSON.parse(readFileSync(budgetFile, 'utf8'))
      : {};
    const budgets = { ...previous };
    for (const [name, size] of Object.entries(sizes))
      budgets[name] = Math.ceil(size * HEADROOM);
    writeFileSync(
      budgetFile,
      JSON.stringify(
        Object.fromEntries(Object.entries(budgets).sort()),
        null,
        2,
      ) + '\n',
    );
    console.log(
      `Seeded ${Object.keys(sizes).length} budgets (first-load gzip size + 5 %).`,
    );
    return;
  }
  const budgets = JSON.parse(readFileSync(budgetFile, 'utf8'));
  const { rows, failed } = checkBudgets(sizes, budgets);
  console.log(formatTable(rows));
  const barrelImports = findRootBarrelImports();
  if (barrelImports.length) {
    console.error(
      `\nImport from a narrow subpath, not the @warlockcode/warui-core root: ${barrelImports.join(', ')}`,
    );
    process.exitCode = 1;
  }
  if (failed.length) {
    console.error(
      `\n${failed.length} component(s) over budget or without one: ${failed.map((r) => r.name).join(', ')}`,
    );
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
