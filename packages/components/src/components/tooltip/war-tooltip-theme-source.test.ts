// @vitest-environment node

import { expect, test } from 'vitest';

interface FsLike {
  readFileSync(path: URL, encoding: 'utf8'): string;
}
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;
const read = (name: string): string =>
  fs.readFileSync(new URL(name, import.meta.url), 'utf8');

test('TOOL-A08-F12: no template or source writes an inline style attribute, so a strict style policy works', () => {
  for (const file of [
    './war-tooltip.ts',
    './tooltip-theme.ts',
    './tooltip-position.ts',
  ]) {
    const source = read(file);
    expect(source, file).not.toMatch(/\sstyle=\$\{/);
    expect(source, file).not.toMatch(/style="/);
    expect(source, file).not.toMatch(/setAttribute\(\s*'style'/);
    expect(source, file).not.toContain('innerHTML');
  }
});

test('TOOL-A08-F12: the instance sheet is written through adopted style sheets with a nonce fallback', () => {
  const source = read('./tooltip-theme.ts');
  expect(source).toContain('applyNonceSheet');
  expect(source).toContain('forceStyleElement: true');
});
