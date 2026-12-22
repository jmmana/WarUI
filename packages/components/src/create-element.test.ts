/// <reference types="vite/client" />
import { expect, test } from 'vitest';

// A real browser refuses `document.createElement` when a constructor adds
// attributes or children. happy-dom does not, so this test asserts it.
const modules = import.meta.glob([
  './components/**/war-*.ts',
  './components/chat/extras/*.ts',
  './components/button/features/config-provider.ts',
  './components/rating/rating-config.ts',
  './components/spinner/spinner-config.ts',
  '!./components/**/*.test.ts',
]);

/** Tags that the sources register by name, so a new one cannot be skipped. */
const declaredTags = (): string[] => {
  const sources = import.meta.glob<string>(
    ['./components/**/*.ts', '!./components/**/*.test.ts'],
    { query: '?raw', import: 'default', eager: true },
  );
  const tags = Object.values(sources).flatMap((source) =>
    [
      ...source.matchAll(
        /(?:defineWarElement\(\s*'|customElements\.define\(\s*'war-)([a-z0-9-]+)'/g,
      ),
    ].map((match) => `war-${match[1]!.replace(/^war-/, '')}`),
  );
  return [...new Set(tags)];
};

test('no element gets attributes or children while it is constructed', async () => {
  const registry = globalThis.customElements;
  const define = registry.define.bind(registry);
  const tags = new Set<string>();
  registry.define = (tag, constructor, options) => {
    tags.add(tag);
    define(tag, constructor, options);
  };
  for (const load of Object.values(modules)) await load();
  registry.define = define;

  expect(declaredTags().filter((tag) => !tags.has(tag))).toEqual([]);
  const failures: string[] = [];
  for (const tag of tags) {
    const element = new (registry.get(tag)!)();
    const attributes = [...element.attributes].map(({ name }) => name);
    if (attributes.length > 0 || element.childNodes.length > 0)
      failures.push(
        `${tag}: attributes [${attributes.join()}], ${element.childNodes.length} children`,
      );
  }
  expect(failures).toEqual([]);
}, 120_000);
