// Measures what real imports of WarUI cost, from the built package, with esbuild.
// Output: src/data/bundle-sizes.json, read by the "lazy loading and bundlers" examples.
// Run by the docs build after the packages are built; nothing here is estimated.
import { mkdirSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const comp = '@warlockcode/warui/components';

const size = (parts) => {
  const all = Buffer.concat(parts);
  return {
    min: all.length,
    gzip: all.length ? gzipSync(all).length : 0,
    brotli: all.length ? brotliCompressSync(all).length : 0,
  };
};

async function measure(source) {
  const result = await build({
    stdin: { contents: source, resolveDir: root, sourcefile: 'entry.js' },
    bundle: true,
    minify: true,
    format: 'esm',
    splitting: true,
    outdir: 'out',
    write: false,
    metafile: true,
    conditions: ['browser', 'import'],
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'silent',
  });
  const outputs = result.metafile.outputs;
  const entry = Object.keys(outputs).find(
    (n) =>
      outputs[n].entryPoint &&
      resolve(outputs[n].entryPoint) === resolve(root, 'entry.js'),
  );
  if (!entry) throw new Error('Bundle measurement entry was not emitted');
  const initial = new Set();
  const walk = (name) => {
    if (initial.has(name)) return;
    initial.add(name);
    for (const i of outputs[name].imports)
      if (i.kind === 'import-statement' && !i.external) walk(i.path);
  };
  walk(entry);
  const first = [],
    later = [];
  for (const file of result.outputFiles) {
    const key = Object.keys(outputs).find((k) => file.path.endsWith(k));
    (initial.has(key) ? first : later).push(Buffer.from(file.contents));
  }
  const packages = new Set();
  const modules = new Set();
  for (const out of Object.values(outputs))
    for (const [input, { bytesInOutput }] of Object.entries(out.inputs)) {
      if (!bytesInOutput) continue;
      modules.add(input.split('/').pop());
      const names = [
        ...input.matchAll(/node_modules\/((?:@[^/]+\/)?[^/.][^/]*)\//g),
      ];
      const last = names.at(-1)?.[1];
      if (last && !last.startsWith('@warlockcode/')) packages.add(last);
    }
  return {
    initial: size(first),
    lazy: size(later),
    packages: [...packages].sort(),
    modules: [...modules].sort(),
  };
}

const eager = (tag, name) => `import '${comp}/${tag}/war-${name ?? tag}';`;
const lazy = (tag) =>
  `document.querySelector('button').onclick = () => import('${comp}/${tag}/war-${tag}');`;

const components = [
  'grid-system',
  'list-box',
  'range-slider',
  'input-group',
  'lightbox',
  'sidebar',
  'masked-input',
  'sparkline',
  'result-page',
  'tour',
  'gauge',
  'alert-dialog',
  'combo-box',
  'currency-input',
  'masonry',
];
const sizes = {
  measuredWith: `esbuild, minified, ES modules, tree-shaken`,
  components: {},
  variants: {},
};
for (const tag of components) {
  sizes.components[tag] = {
    eager: await measure(eager(tag)),
    lazy: await measure(lazy(tag)),
  };
}
// Optional parts that must stay out of the base bundle.
sizes.variants['grid-system'] = {
  base: await measure(eager('grid-system')),
  withMount: await measure(
    `import { mountGridSystem } from '${comp}/grid-system/grid-system-mount'; console.log(mountGridSystem);`,
  ),
  withTestDriver: await measure(
    `import { warGridSystemTestUtils } from '${comp}/grid-system/grid-system-testing'; console.log(warGridSystemTestUtils);`,
  ),
};
sizes.variants['alert-dialog'] = {
  base: await measure(
    `import { WarAlertDialog } from '${comp}/alert-dialog/war-alert-dialog'; console.log(WarAlertDialog);`,
  ),
  withService: await measure(
    `import { warAlertDialog } from '${comp}/alert-dialog/alert-dialog-service'; console.log(warAlertDialog);`,
  ),
};
// One shape of the gauge instead of both.
sizes.variants['gauge'] = {
  radial: await measure(
    `import { WarGauge } from '${comp}/gauge/radial'; console.log(WarGauge);`,
  ),
  linear: await measure(
    `import { WarGauge } from '${comp}/gauge/linear'; console.log(WarGauge);`,
  ),
};
sizes.variants['masked-input'] = {
  base: await measure(
    `import { WarMaskedInput } from '${comp}/masked-input/war-masked-input'; console.log(WarMaskedInput);`,
  ),
  loader: await measure(
    `import { loadMaskedInput } from '${comp}/masked-input/extras'; loadMaskedInput();`,
  ),
};
// Helpers a basic field never pays for: they are separate modules.
sizes.variants['currency-input'] = {
  formBinding: await measure(
    `import { bindCurrencyForm } from '${comp}/currency-input/form-binding'; console.log(bindCurrencyForm);`,
  ),
  testUtils: await measure(
    `import { warCurrencyTestUtils } from '${comp}/currency-input/currency-test-utils'; console.log(warCurrencyTestUtils);`,
  ),
  money: await measure(
    `import { addMoney } from '${comp}/currency-input/money'; console.log(addMoney);`,
  ),
};
// Packing alone, the helpers and the element: a page pays only for what it imports.
sizes.variants['masonry'] = {
  packingOnly: await measure(
    `import { pack } from '${comp}/masonry/masonry-model'; console.log(pack);`,
  ),
  helpers: await measure(
    `import { findOverlaps } from '${comp}/masonry/masonry-extras'; console.log(findOverlaps);`,
  ),
  element: await measure(eager('masonry')),
};
sizes.variants['sidebar'] = {
  loader: await measure(
    `import { loadSidebar } from '${comp}/sidebar/sidebar-tooling'; loadSidebar();`,
  ),
};
// Standalone WarComboBox modules: what each one costs when imported on its own.
sizes.variants['combo-box'] = {
  core: await measure(eager('combo-box')),
  headless: await measure(
    `import { createWarComboBox } from '${comp}/combo-box/combo-headless'; console.log(createWarComboBox);`,
  ),
  'worker-filter': await measure(
    `import { FilterWorkerClient } from '${comp}/combo-box/combo-filter'; console.log(FilterWorkerClient);`,
  ),
  fuzzy: await measure(
    `import { filterLabels } from '${comp}/combo-box/combo-filter'; console.log(filterLabels);`,
  ),
  bindings: await measure(
    `import { bindComboBox } from '${comp}/combo-box/combo-bindings'; console.log(bindComboBox);`,
  ),
  harness: await measure(
    `import { WarComboBoxHarness } from '${comp}/combo-box/combo-harness'; console.log(WarComboBoxHarness);`,
  ),
  transfer: await measure(
    `import { readTransfer } from '${comp}/combo-box/combo-transfer'; console.log(readTransfer);`,
  ),
};
mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(
  `${root}src/data/bundle-sizes.json`,
  JSON.stringify(sizes, null, 2) + '\n',
);
console.log(
  'bundle sizes written for',
  Object.keys(sizes.components).length,
  'components',
);
