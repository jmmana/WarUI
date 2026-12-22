// @vitest-environment node
// Two faults that each turned every page of `astro dev` into a 500.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const app = fileURLToPath(new URL('../../', import.meta.url));
// A module specifier that reaches into a package's source. `?raw` and `.json` carry no code.
const sourceImport =
  /(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(?:\.\.\/)+packages\/[^/'"]+\/src\/(?![^'"]*(?:\?raw|\.json)\1)[^'"]*\1/g;

/** Lists the lines of one docs file that import package source. */
function findSourceImports(file: string): string[] {
  const text = readFileSync(`${app}src/${file}`, 'utf8');
  return (text.match(sourceImport) ?? []).map((found) => `${file}: ${found}`);
}

describe('docs dev server', () => {
  it('imports packages by name, so each element is registered once', () => {
    const files = readdirSync(`${app}src`, {
      recursive: true,
      encoding: 'utf8',
    })
      .filter((file) => /\.(ts|tsx|astro)$/.test(file))
      .filter((file) => !file.endsWith('.test.ts'));
    expect(files.flatMap(findSourceImports)).toEqual([]);
  });

  it('builds the workspace packages before it starts', () => {
    const { scripts } = JSON.parse(
      readFileSync(`${app}package.json`, 'utf8'),
    ) as { scripts: Record<string, string> };
    expect(scripts.dev).toContain('scripts/prepare-dev.mjs &&');
    expect(readFileSync(`${app}scripts/prepare-dev.mjs`, 'utf8')).toContain(
      "'docs^...'",
    );
  });
});
