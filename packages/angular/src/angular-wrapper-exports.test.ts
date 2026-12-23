import '@angular/compiler';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import * as entry from '@warui/angular-test-entry';

// `import.meta.url` is not a file URL in the DOM environment.
const generated = readdirSync(join(__dirname, 'generated'))
  .filter((file) => file.endsWith('.ts'))
  .map((file) => file.slice(0, -3))
  // A test fixture, not a component of the library.
  .filter((name) => name !== 'WarFixture');

test('every generated wrapper is exported from the package entry', () => {
  expect(generated.length).toBeGreaterThan(150);
  const names = entry as Record<string, unknown>;
  expect(generated.filter((name) => !names[name])).toEqual([]);
});
