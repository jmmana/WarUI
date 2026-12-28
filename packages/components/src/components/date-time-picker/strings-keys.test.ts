/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtin } from './strings.js';
import { shortcutDescriptions } from './strings-shortcuts.js';

const ROOT = join(
  process.cwd(),
  'packages/components/src/components/date-time-picker',
);

/** Every key the sources ask `getUi`, or a plugin's `t`, to translate. */
function getAskedKeys(): string[] {
  const files = [ROOT, join(ROOT, 'features')].flatMap((folder) =>
    readdirSync(folder)
      .filter((name) => name.endsWith('.ts') && !name.includes('.test.'))
      .map((name) => readFileSync(join(folder, name), 'utf8')),
  );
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
