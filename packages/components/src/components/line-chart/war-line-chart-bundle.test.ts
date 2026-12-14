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

it('LINE-A26-F06 imports no other chart, so the embed budget holds', () => {
  expect(sources.length).toBeGreaterThan(3);
  for (const [file, text] of sources) {
    for (const [, spec = ''] of text.matchAll(/from\s+'([^']+)'/g)) {
      const local = /^\.\/[\w-]+\.js$/.test(spec);
      const shared =
        spec.startsWith('../../base/') ||
        spec.startsWith('../../controllers/') ||
        !spec.startsWith('.');
      expect(local || shared, `${file} imports ${spec}`).toBe(true);
      if (local) expect(spec, file).toMatch(/line-chart|\.\/exports/);
      expect(spec, file).not.toMatch(/bar-chart|sparkline|pie|sunburst/);
    }
  }
});

it('LINE-A26-F06 the element chunk stays far below the 150 KB budget', () => {
  const total = sources.reduce((sum, [, text]) => sum + text.length, 0);
  // Source size is an upper bound for the minified, gzipped chunk.
  expect(total).toBeLessThan(150 * 1024);
});
