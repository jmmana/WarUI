import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const source = readFileSync(
  join(import.meta.dirname, '../../generate-css.mjs'),
  'utf8',
);

test('themed scopes give native controls a color-scheme, never the root', () => {
  expect(source).toContain('color-scheme: ${value}');
  expect(source).toContain('[data-war-theme="${theme}"]:not(:root)');
  expect(source).toContain(':where(:root:where(:not([data-war-theme])) body)');
});
