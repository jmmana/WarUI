// A component folder with features/ must declare `static features`; otherwise its feature
// files are never loaded lazily and the lazy-leak check cannot see them.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readdirSync } from 'node:fs';
import { defaultSrc, read } from './lib.mjs';

/** Returns the component folders that have features/ but no `static features` declaration. */
export function findUndeclared(srcDir = defaultSrc) {
  const base = join(srcDir, 'components');
  const out = [];
  if (!existsSync(base)) return out;
  for (const d of readdirSync(base, { withFileTypes: true })) {
    if (!d.isDirectory() || !existsSync(join(base, d.name, 'features'))) continue;
    const files = readdirSync(join(base, d.name)).filter((f) => !/\.test\.ts$/.test(f));
    // A shared `*-element.ts` base counts only inside a folder that has its own `war-*.ts` component.
    const hasComponent = files.some((f) => /^war-.*\.ts$/.test(f));
    const declared = files.some(
      (f) => (/^war-.*\.ts$/.test(f) || (hasComponent && /-element\.ts$/.test(f))) && /static (override )?features\b/.test(read(join(base, d.name, f))),
    );
    if (!declared) out.push(d.name);
  }
  return out;
}
