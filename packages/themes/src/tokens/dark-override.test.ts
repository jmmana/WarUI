import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';

test('the system dark rule is no more specific than an app :root', () => {
  const source = readFileSync(
    fileURLToPath(new URL('../../generate-css.mjs', import.meta.url)),
    'utf8',
  );
  expect(source).toContain(':root:where(:not([data-war-theme]))');
  expect(source).not.toContain(':root:not([data-war-theme])');
});
