import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('the system dark rule is no more specific than an app :root', () => {
  const source = readFileSync('packages/themes/generate-css.mjs', 'utf8');
  expect(source).toContain(':root:where(:not([data-war-theme]))');
  expect(source).not.toContain(':root:not([data-war-theme])');
});
