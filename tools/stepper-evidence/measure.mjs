import { build } from 'vite';
import ts from 'typescript';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = `${root}packages/components/src/components/stepper/`;
const budget = JSON.parse(
  await readFile(new URL('./budgets.json', import.meta.url), 'utf8'),
);
export function warStepperMeasureBytes(text) {
  return {
    raw: Buffer.byteLength(text),
    gzip: gzipSync(text, { level: 9 }).length,
    brotli: brotliCompressSync(text, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
    }).length,
  };
}
export function warStepperBudgetFailures(entries, budgets) {
  return Object.entries(budgets)
    .filter(([id, limit]) => !entries[id] || entries[id].gzip > limit)
    .map(
      ([id, limit]) =>
        `${id}: ${entries[id]?.gzip ?? 'not measured'} gzip bytes; budget ${limit}`,
    );
}
async function bundle(entry) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'silent',
    resolve: {
      alias: {
        '@warlockcode/warui-themes': `${root}packages/themes/src/index.ts`,
        '@warlockcode/warui-core/': `${root}packages/core/src/`,
        '@warlockcode/warui-core': `${root}packages/core/src/index.ts`,
      },
    },
    build: {
      write: false,
      minify: true,
      target: 'es2022',
      lib: { entry: `${dir}${entry}`, formats: ['es'] },
      rollupOptions: { output: { codeSplitting: false } },
    },
  });
  return (Array.isArray(result) ? result : [result])
    .flatMap((r) => r.output)
    .filter((o) => o.type === 'chunk')
    .map((o) => o.code)
    .join('\n');
}
async function main() {
  const entries = {};
  entries['headless-core'] = warStepperMeasureBytes(
    await bundle('stepper-state.ts'),
  );
  entries['lit-component-inclusive'] = warStepperMeasureBytes(
    await bundle('war-stepper.ts'),
  );
  const source = ts.createSourceFile(
    'styles.ts',
    await readFile(`${dir}stepper-styles.ts`, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  let css;
  function visit(node) {
    if (
      ts.isTaggedTemplateExpression(node) &&
      node.tag.getText(source) === 'css'
    ) {
      if (!ts.isNoSubstitutionTemplateLiteral(node.template))
        throw new Error(
          'CSS interpolation requires an explicit measurement adapter',
        );
      css = node.template.text;
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (css === undefined) throw new Error('Base CSS not found');
  // CSS text is reported unminified before compression; this is conservative.
  entries['base-css'] = warStepperMeasureBytes(css);
  const failures = warStepperBudgetFailures(entries, budget.budgets);
  const manifest = {
    schemaVersion: 1,
    measuredAt: new Date().toISOString(),
    target: 'es2022',
    cssMethod: 'unminified CSS text; compression excludes Lit runtime',
    entries,
    budgets: budget.budgets,
    failures,
    history: [],
  };
  await writeFile(
    new URL(
      '../../apps/docs/src/examples/stepper/size-manifest.json',
      import.meta.url,
    ),
    JSON.stringify(manifest, null, 2) + '\n',
  );
  console.log(JSON.stringify(manifest, null, 2));
  if (failures.length) process.exitCode = 1;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
