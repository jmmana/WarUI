import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Every WarGrid example must show the real grid through the demo helper
 * (`mountGridDemo` / `mountGridView`, or an `_element/` module) and never build its own `<table>`.
 * `pending` lists the examples not converted yet. It only shrinks: when you
 * convert one, delete it from the list (the last test enforces that).
 */
const pending: readonly string[] = [];

const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = readdirSync(dir).filter((name) => /^GRID-.*\.ts$/.test(name));
// `_element/` modules build `<war-grid>` themselves and are shown as they are.
const isReal = (source: string) =>
  /from '\.\/_element\//.test(source) ||
  (/\bmount(GridDemo|GridView|RemoteDemo|SortDemo|PageDemo|SelectDemo|FilterDemo|ColumnDemo|EditDemo|GroupingDemo|TreeDemo)\b/.test(
    source,
  ) &&
    !/createElement\(\s*['"]table['"]\s*\)/.test(source));

describe('WarGrid examples use the demo helper', () => {
  const offenders = files
    .filter((name) => !isReal(readFileSync(join(dir, name), 'utf8')))
    .map((name) => name.replace(/\.ts$/, ''));

  it('has no example with hand-made tables or loose controls', () => {
    expect(offenders.filter((id) => !pending.includes(id))).toEqual([]);
  });

  it('keeps the pending list honest (remove converted examples)', () => {
    expect(pending.filter((id) => !offenders.includes(id))).toEqual([]);
  });
});
