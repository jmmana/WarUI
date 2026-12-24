// Build step: minifies the css`` literals of the compiled components, after
// tsc and before anything reads or packs dist/.
//   node tools/minify-styles/run.mjs [dist folder]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { minifySourceStyles } from './minify-source.mjs';

const componentsDist = fileURLToPath(
  new URL('../../packages/components/dist/', import.meta.url),
);

/** Rewrites every module under `folder`; unchanged files are not touched. */
export function minifyDistStyles(folder) {
  let changed = 0;
  let saved = 0;
  for (const name of readdirSync(folder, { recursive: true })) {
    if (!name.endsWith('.js')) continue;
    const path = join(folder, name);
    const code = readFileSync(path, 'utf8');
    const out = minifySourceStyles(code, path);
    if (out === code) continue;
    writeFileSync(path, out);
    changed++;
    saved += code.length - out.length;
  }
  return { changed, saved };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { changed, saved } = minifyDistStyles(
    process.argv[2] ?? componentsDist,
  );
  console.log(`minify-styles: ${changed} files, ${saved} characters removed`);
}
