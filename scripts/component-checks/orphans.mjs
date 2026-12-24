// Every optional-feature file (src/**/features/**/*.ts, not tests) must be referenced by a
// load: () => import(...), a loadFeature call, a full.ts or any other import. Otherwise it is
// dead optional code outside the feature pattern.
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defaultSrc, isCompatibilityPath, isSource, read, rel, walk } from './lib.mjs';

const SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(['"])(\.[^'"\n]*)\1/g;
const TYPE_ONLY = /\b(?:import|export)\s+type\b[^;]*?\bfrom\s*['"][^'"]+['"]/g;
const normalize = (p) => p.replace(/\.[cm]?js$/, '.ts').replace(/\/$/, '/index.ts');

/** Returns the orphan feature files (relative paths) under `srcDir`. */
export function findOrphans(srcDir = defaultSrc) {
  const files = walk(srcDir, isSource);
  const features = files.filter((f) => /\/features\//.test(f));
  const referenced = new Set();
  for (const f of files) {
    // import type erases at build time, so it does not keep a module alive.
    const text = read(f).replace(TYPE_ONLY, '');
    for (const m of text.matchAll(SPEC)) referenced.add(normalize(resolve(dirname(f), m[2])));
  }
  // Package entry points (package.json "exports" -> dist/**/*.js) are public references.
  const pkg = existsSync(join(srcDir, '../package.json')) ? read(join(srcDir, '../package.json')) : '';
  // A file with only types (interfaces, aliases) has no runtime code: nothing to load.
  const runtime = (f) => /^export\s+(?:const|let|var|function|async|class|enum|default|\*|\{)/m.test(read(f));
  return features
    .filter((f) => runtime(f) && !isCompatibilityPath(read(f)) && !referenced.has(f) && !pkg.includes(`dist/${rel(f, srcDir).replace(/\.ts$/, '.js')}`))
    .map((f) => rel(f, srcDir));
}
