import { describe, expect, it } from 'vitest';
import { builtin } from './strings.js';
import { shortcutDescriptions } from './strings-shortcuts.js';

const SOURCES = import.meta.glob<string>(['./*.ts', './features/*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Every key the sources ask `getUi`, or a plugin's `t`, to translate. */
function getAskedKeys(): string[] {
  const files = Object.entries(SOURCES)
    .filter(([path]) => !path.includes('.test.'))
    .map(([, source]) => source);
  const literal = files.flatMap((source) =>
    [...source.matchAll(/\b(?:getUi|t)\(\s*'([\w:.]+)'/g)].map((m) => m[1]!),
  );
  const shortcuts = Object.keys(shortcutDescriptions).map(
    (command) => `shortcut.${command}`,
  );
  return [...new Set([...literal, ...shortcuts])];
}

describe('date-time-picker message catalogs', () => {
  const keys = getAskedKeys();

  it('finds the keys in the sources', () => {
    expect(keys.length).toBeGreaterThan(55);
  });

  it.each(Object.keys(builtin))('%s has a text for every key', (language) => {
    const all = [...new Set([...keys, ...Object.keys(builtin['en']!)])];
    expect(all.filter((key) => !(key in builtin[language]!))).toEqual([]);
  });
});
