// @vitest-environment node
import { expect, it } from 'vitest';

interface FsLike {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
}

// The package has no Node type definitions, so the module is loaded dynamically.
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;
const dir = decodeURIComponent(new URL('.', import.meta.url).pathname);
const sources = fs
  .readdirSync(dir)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  .map((file) => [file, fs.readFileSync(`${dir}${file}`, 'utf8')] as const);

/** A file that only re-exports keeps an old public path: the element never imports it. */
const isFacade = ([file, text]: readonly [string, string]): boolean =>
  !text.replace(/\/\*\*.*?\*\/|export[^;]*?from\s+'[^']+';/gs, '').trim() &&
  !sources.some(([, other]) =>
    other.includes(`from './${file.slice(0, -3)}.js'`),
  );

it('LINE-A26-F06 imports no other chart, so the embed budget holds', () => {
  expect(sources.length).toBeGreaterThan(3);
  for (const source of sources) {
    const [file, text] = source;
    const facade = isFacade(source);
    for (const [, spec = ''] of text.matchAll(/from\s+'([^']+)'/g)) {
      // Only a facade may name the on-demand parts: the element import()s them.
      const local = (
        facade ? /^\.\/(parts\/|features\/)?[\w-]+\.js$/ : /^\.\/[\w-]+\.js$/
      ).test(spec);
      const shared =
        spec.startsWith('../../base/') ||
        spec.startsWith('../../controllers/') ||
        !spec.startsWith('.');
      expect(local || shared, `${file} imports ${spec}`).toBe(true);
      if (local) expect(spec, file).toMatch(/line-chart|\.\/(exports|parts\/)/);
      expect(spec, file).not.toMatch(/bar-chart|sparkline|pie|sunburst/);
    }
  }
});

/** The files the element imports statically; `import()`ed parts stay out of its chunk. */
function getElementFiles(): string[] {
  const found = new Set(['war-line-chart.ts']);
  for (const file of found) {
    const text = fs.readFileSync(`${dir}${file}`, 'utf8');
    const statements = /^(?:import|export)\s(?!type\s)[^;]*?'(\.[^']+)\.js';/gm;
    for (const [, spec = ''] of text.matchAll(statements)) {
      const next = new URL(`${spec}.ts`, `file:///${file}`).pathname.slice(1);
      if (!spec.startsWith('../')) found.add(next);
    }
  }
  return [...found];
}

it('LINE-A26-F06 the element chunk stays far below the 150 KB budget', () => {
  const total = getElementFiles().reduce(
    (sum, file) => sum + fs.readFileSync(`${dir}${file}`, 'utf8').length,
    0,
  );
  expect(total).toBeGreaterThan(10 * 1024);
  // Source size is an upper bound for the minified, gzipped chunk.
  expect(total).toBeLessThan(150 * 1024);
});
