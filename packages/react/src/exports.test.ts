// @vitest-environment node

import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const components = new URL('../../components/src/components/', import.meta.url);

/** Published elements that have no React wrapper yet. Shrink, never grow. */
const withoutWrapper = new Set([
  'accordion',
  'autocomplete',
  'avatar-group',
  'chip-group',
  'chip-input',
  'date-time-picker',
  'grid-group-panel',
  'kanban',
  'multi-select',
]);

const pascal = (name: string) =>
  `War${name.replace(/(?:^|-)([a-z])/g, (_, c: string) => c.toUpperCase())}`;

test('every published element is exported by the React package', async () => {
  const published = readdirSync(components, {
    recursive: true,
    encoding: 'utf8',
  })
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .flatMap((file) =>
      [
        ...readFileSync(new URL(file, components), 'utf8').matchAll(
          /defineWarElement\(\s*'([a-z-]+)'/g,
        ),
      ].map((match) => match[1] ?? ''),
    );
  const api: Record<string, unknown> = await import('./index.js');
  const missing = [...new Set(published)].filter(
    (name) => !withoutWrapper.has(name) && !api[pascal(name)],
  );

  expect(published.length).toBeGreaterThan(30);
  expect(missing).toEqual([]);
});
