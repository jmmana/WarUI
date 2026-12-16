// Fails when a lazily loaded feature module (load: () => import('./features/x.js'))
// ends up statically inside its component's core bundle.
//   node scripts/check-lazy.mjs     (needs `pnpm run build` first)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = `${root}packages/components/dist/components`;
const external = ['react', 'react-dom', 'vue', '@angular/*'];
const rel = (p) => relative(root, resolve(root, p));

let checked = 0;
let leaks = 0;
for (const d of readdirSync(dist, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const entry = `${dist}/${d.name}/war-${d.name}.js`;
  // Components with `static features` or a features/ folder (hand-rolled lazy imports) are checked.
  if (!existsSync(entry) || !(/static (override )?features/.test(readFileSync(entry, 'utf8')) || existsSync(`${dist}/${d.name}/features`))) continue;
  checked++;
  const lazy = new Set();
  const plugin = {
    name: 'lazy-imports-external',
    setup(b) {
      b.onResolve({ filter: /.*/ }, (args) => {
        if (args.kind !== 'dynamic-import') return undefined;
        if (args.path.startsWith('.')) lazy.add(rel(resolve(args.resolveDir, args.path)));
        return { path: args.path, external: true };
      });
    },
  };
  const out = await build({
    entryPoints: [entry], bundle: true, minify: false, format: 'esm', platform: 'browser',
    write: false, logLevel: 'silent', metafile: true, external, plugins: [plugin],
  });
  const inputs = out.metafile.inputs;
  // Only modules that contribute bytes to the output count (tree-shaken ones do not).
  const live = new Set(
    Object.values(out.metafile.outputs).flatMap((o) =>
      Object.entries(o.inputs).filter(([, v]) => v.bytesInOutput > 0).map(([k]) => k),
    ),
  );
  const featureDir = `/components/${d.name}/features/`;
  const importers = (p) => Object.keys(inputs).filter((k) => inputs[k].imports.some((i) => i.path === p && i.kind !== 'dynamic-import'));
  for (const p of Object.keys(inputs)) {
    if (p === rel(entry) || !live.has(p) || !(p.includes(featureDir) || lazy.has(p))) continue;
    leaks++;
    const chain = [p];
    let cur = p;
    const seen = new Set(chain);
    while (cur !== rel(entry)) {
      const next = importers(cur).find((x) => !seen.has(x));
      if (!next) break;
      chain.push(next); seen.add(next); cur = next;
    }
    console.log(`LEAK ${d.name}: ${p} <- ${chain.slice(1).join(' <- ')}`);
  }
}
console.log(`check-lazy: ${checked} components checked, ${leaks} leak(s)`);
process.exit(leaks ? 1 : 0);
