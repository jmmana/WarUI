// Every file that registers an element or features when imported must be listed in `sideEffects`;
// otherwise bundlers drop it and the element never exists (#3885, and six chat elements in Blazor).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const REGISTERS =
  /^(?:defineWarElement|customElements\.define|provideFeatures)\(/m;

/** Turns one `sideEffects` glob into a regular expression. */
export function toPattern(glob) {
  const body = glob
    .replace(/^\.\//, '')
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replaceAll('**/', '\0')
    .replaceAll('*', '[^/]*')
    .replaceAll('\0', '(?:.*/)?');
  return new RegExp(`^${body}$`);
}

/** Lists the registering source files that no `sideEffects` entry covers. */
export function findUnlistedFiles(packageDir) {
  const { sideEffects } = JSON.parse(
    readFileSync(path.join(packageDir, 'package.json'), 'utf8'),
  );
  const patterns = sideEffects.map(toPattern);
  const sourceDir = path.join(packageDir, 'src');
  return readdirSync(sourceDir, { recursive: true })
    .map((name) => name.split(path.sep).join('/'))
    .filter(
      (name) =>
        /\.ts$/.test(name) &&
        !/\.test\.ts$|\.d\.ts$|(^|\/)(fixture|__fixtures__)/.test(name),
    )
    .filter((name) =>
      REGISTERS.test(readFileSync(path.join(sourceDir, name), 'utf8')),
    )
    .filter((name) => {
      const output = `dist/${name.replace(/\.ts$/, '.js')}`;
      return !patterns.some((pattern) => pattern.test(output));
    })
    .sort();
}
