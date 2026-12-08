import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

test('the system dark rule is no more specific than an app :root', () => {
  const source = readFileSync(
    join(import.meta.dirname, '../../generate-css.mjs'),
    'utf8',
  );
  expect(source).toContain(':root:where(:not([data-war-theme]))');
  expect(source).not.toContain(':root:not([data-war-theme])');
});
