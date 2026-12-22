// Component code must not load the `@warlockcode/warui-core` root barrel (#3886):
// it re-exports the grid and every model, and esbuild --splitting keeps them on
// the first load. Only `import type` and `export type` of the root are allowed;
// runtime values come from a narrow subpath such as `.../i18n/catalog`.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sources = fileURLToPath(
  new URL('../../packages/components/src/', import.meta.url),
);

const SPECIFIER = `['"]@warlockcode/warui-core['"]`;
// One whole statement: `import ... from`, `export ... from` or a bare `import`.
const STATIC = new RegExp(
  `^[ \\t]*(?:import|export)\\b(?:[^;'"]*?\\bfrom)?\\s*${SPECIFIER}`,
  'gm',
);
const AWAITED = new RegExp(`\\bawait\\s+import\\(\\s*${SPECIFIER}`, 'g');

/** Lists the statements of one source text that load the core root barrel. */
export function findRootBarrelStatements(text) {
  const statements = [...text.matchAll(STATIC)]
    .map((match) => match[0].trim())
    .filter((statement) => !/^(import|export)\s+type\b/.test(statement));
  return [...statements, ...[...text.matchAll(AWAITED)].map((m) => m[0])];
}

/** Lists the component source files that load the core root barrel. */
export function findRootBarrelImports(directory = sources) {
  return readdirSync(directory, { recursive: true })
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .filter(
      (file) =>
        findRootBarrelStatements(readFileSync(`${directory}/${file}`, 'utf8'))
          .length > 0,
    )
    .sort();
}
