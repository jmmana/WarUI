import { build } from 'vite';
const root = '/private/tmp/wt/autocomplete/';
const name = process.argv[2];
const result = await build({ root, logLevel: 'silent', configFile: false,
  resolve: { alias: { '@warlockcode/warui-themes': `${root}packages/themes/src/index.ts`, '@warlockcode/warui-core': `${root}packages/core/src/index.ts` } },
  build: { write: false, minify: true, target: 'es2022', lib: { entry: `${root}packages/components/src/components/${name}/war-${name}.ts`, formats: ['es'], fileName: 'out' }, rollupOptions: { output: { codeSplitting: false } } } });
const outs = (Array.isArray(result) ? result : [result]).flatMap((r) => r.output).filter((o) => o.type === 'chunk');
const mods = {};
for (const o of outs) for (const [k, v] of Object.entries(o.modules)) mods[k.replace(root, '')] = v.renderedLength;
const rows = Object.entries(mods).sort((a, b) => b[1] - a[1]).slice(0, 40);
let tot = 0; for (const v of Object.values(mods)) tot += v;
console.log('total rendered', tot);
for (const [k, v] of rows) console.log(String(v).padStart(8), k);
