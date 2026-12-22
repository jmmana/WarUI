// Weight of the component set an embedded chat needs (#3884): each component and
// the combined set, as a consumer's build sees it (built packages, minified,
// gzip -9), with esbuild (--splitting) and Vite/Rollup. First load is the entry
// plus its static imports; on demand is every other emitted chunk.
//
//   node tools/bundle-budget/embed-weight.mjs              print the table
//   node tools/bundle-budget/embed-weight.mjs --write      also rewrite the table in PROGRESS.md
//   node tools/bundle-budget/embed-weight.mjs --why=button largest modules of a first load (esbuild)
//
// Needs a built workspace (`pnpm run build`).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build as esbuild } from 'esbuild';
import { build as vite } from 'vite';
import { replaceSection } from '../../scripts/size-lib.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}packages/components/dist/components`;
const START = '<!-- embed-weight:start -->';
const END = '<!-- embed-weight:end -->';

export const EMBED_SET = [
  'button', 'text-area', 'modal', 'code-view', 'grid',
  'line-chart', 'bar-chart', 'pie-chart', 'markdown-editor',
];
const ALSO = ['chat', 'stepper', 'divider'];

const entrySource = (names) =>
  names.map((n) => `import '${dist}/${n}/war-${n}.js';`).join('\n');

/** Splits emitted chunks into the static closure of the entry and the rest. */
function split(chunks, entry) {
  const first = new Set();
  const pending = [entry];
  while (pending.length) {
    const file = pending.pop();
    if (first.has(file) || !chunks.has(file)) continue;
    first.add(file);
    pending.push(...chunks.get(file).imports);
  }
  const gzip = (wanted) => {
    const code = [...chunks]
      .filter(([file]) => first.has(file) === wanted)
      .map(([, chunk]) => chunk.code)
      .join('');
    return code ? gzipSync(code, { level: 9 }).length : 0;
  };
  return { firstLoad: gzip(true), onDemand: gzip(false), first };
}

async function withEsbuild(names) {
  const result = await esbuild({
    stdin: { contents: entrySource(names), resolveDir: root, sourcefile: 'entry.js' },
    absWorkingDir: root,
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    splitting: true,
    outdir: 'out',
    write: false,
    metafile: true,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const { outputs } = result.metafile;
  const chunks = new Map(
    result.outputFiles.map((file) => {
      const key = Object.keys(outputs).find((k) => resolve(root, k) === file.path);
      const imports = outputs[key].imports
        .filter((i) => i.kind === 'import-statement')
        .map((i) => i.path);
      return [key, { code: file.text, imports }];
    }),
  );
  const entry = Object.keys(outputs).find((k) => outputs[k].entryPoint === 'entry.js');
  return { ...split(chunks, entry), outputs };
}

async function withVite(names) {
  const id = `${root}tools/bundle-budget/virtual-entry.js`;
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const result = await vite({
      root,
      configFile: false,
      logLevel: 'silent',
      mode: 'production',
      define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [
        {
          name: 'virtual-entry',
          resolveId: (source) => (source === id ? id : undefined),
          load: (source) => (source === id ? entrySource(names) : undefined),
        },
      ],
      build: {
        write: false,
        minify: true,
        target: 'es2022',
        modulePreload: false,
        rollupOptions: { input: id },
      },
    });
    const outputs = [result].flat().flatMap((r) => r.output);
    const chunks = new Map(
      outputs.filter((o) => o.type === 'chunk').map((o) => [o.fileName, o]),
    );
    return split(chunks, [...chunks.values()].find((c) => c.isEntry).fileName);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
}

/** Sizes in bytes of one component list with both bundlers. */
export async function measureSet(names) {
  const [es, vt] = [await withEsbuild(names), await withVite(names)];
  return {
    esbuild: { firstLoad: es.firstLoad, onDemand: es.onDemand },
    vite: { firstLoad: vt.firstLoad, onDemand: vt.onDemand },
  };
}

const kb = (bytes) => (bytes / 1024).toFixed(1);

export function formatWeights(rows) {
  return [
    '| Import | esbuild first load | esbuild on demand | Vite first load | Vite on demand |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...rows.map(
      ({ name, esbuild: e, vite: v }) =>
        `| ${name} | ${kb(e.firstLoad)} | ${kb(e.onDemand)} | ${kb(v.firstLoad)} | ${kb(v.onDemand)} |`,
    ),
  ].join('\n');
}

async function why(name) {
  const { outputs, first } = await withEsbuild(name.split(','));
  const modules = new Map();
  for (const file of first)
    for (const [input, { bytesInOutput }] of Object.entries(outputs[file].inputs))
      modules.set(input, (modules.get(input) ?? 0) + bytesInOutput);
  const sorted = [...modules].sort((a, b) => b[1] - a[1]);
  console.log(`${name}: ${sorted.length} modules, minified bytes`);
  for (const [input, bytes] of sorted)
    console.log(`${bytes}\t${input.replace('packages/', '')}`);
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => a.startsWith('--why='))?.slice(6);
  if (target) return why(target);
  const rows = [];
  for (const name of [...EMBED_SET, ...ALSO])
    rows.push({ name, ...(await measureSet([name])) });
  rows.push({ name: `combined set (${EMBED_SET.length})`, ...(await measureSet(EMBED_SET)) });
  const table = formatWeights(rows);
  console.log(table);
  if (!args.includes('--write')) return;
  const body = [
    '## Weight of the embedded chat set',
    '',
    'Written by `node tools/bundle-budget/embed-weight.mjs --write` from the built packages. KB (1024 bytes), minified, gzip -9, Lit included.',
    `The combined set imports ${EMBED_SET.map((n) => `\`${n}\``).join(', ')} in one entry, so shared code counts once.`,
    'First load is the entry plus its static imports; on demand is every other chunk the build emits, downloaded only when a feature is used.',
    '',
    table,
  ].join('\n');
  const path = `${root}PROGRESS.md`;
  writeFileSync(path, replaceSection(readFileSync(path, 'utf8'), body, START, END));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
