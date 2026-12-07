import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Every WarGrid example must show the real grid through the demo helper
 * (`mountGridDemo` / `mountGridView`) and never build its own `<table>`.
 * `pending` lists the examples not converted yet. It only shrinks: when you
 * convert one, delete it from the list (the last test enforces that).
 */
const pending: readonly string[] = [
  'GRID-A03-F06',
  'GRID-A03-F07',
  'GRID-A03-F09',
  'GRID-A03-F10',
  'GRID-A03-F11',
  'GRID-A03-F13',
  'GRID-A03-F14',
  'GRID-A03-F18',
  'GRID-A03-F22',
  'GRID-A03-F23',
  'GRID-A03-F24',
  'GRID-A03-F25',
  'GRID-A03-F26',
  'GRID-A03-F28',
  'GRID-A03-F29',
  'GRID-A03-F30',
  'GRID-A03-F33',
  'GRID-A04-F01',
  'GRID-A04-F02',
  'GRID-A04-F03',
  'GRID-A04-F04',
  'GRID-A04-F05',
  'GRID-A04-F07',
  'GRID-A04-F14',
  'GRID-A04-F16',
  'GRID-A05-F01',
  'GRID-A05-F02',
  'GRID-A05-F03',
  'GRID-A05-F04',
  'GRID-A05-F05',
  'GRID-A05-F07',
  'GRID-A05-F08',
  'GRID-A05-F09',
  'GRID-A05-F10',
  'GRID-A05-F11',
  'GRID-A06-F01',
  'GRID-A06-F02',
  'GRID-A06-F03',
  'GRID-A07-F16',
  'GRID-A11-F01',
  'GRID-A11-F09',
  'GRID-A12-F01',
  'GRID-A12-F02',
  'GRID-A12-F08',
  'GRID-A12-F15',
  'GRID-A12-F16',
  'GRID-A13-F01',
  'GRID-A13-F02',
  'GRID-A13-F03',
  'GRID-A13-F05',
  'GRID-A13-F06',
  'GRID-A14-F12',
  'GRID-A15-F03',
  'GRID-A15-F05',
  'GRID-A16-F01',
  'GRID-A16-F02',
  'GRID-A16-F03',
  'GRID-A16-F05',
  'GRID-A16-F08',
  'GRID-A17-F01',
  'GRID-A17-F02',
  'GRID-A17-F03',
  'GRID-A17-F11',
  'GRID-A18-F01',
  'GRID-A18-F02',
  'GRID-A18-F03',
  'GRID-A20-F01',
  'GRID-A20-F02',
  'GRID-A20-F03',
  'GRID-A20-F04',
  'GRID-A20-F05',
  'GRID-A20-F06',
  'GRID-A20-F07',
  'GRID-A20-F08',
  'GRID-A20-F09',
  'GRID-A20-F10',
  'GRID-A20-F11',
  'GRID-A20-F12',
  'GRID-A20-F13',
  'GRID-A20-F14',
  'GRID-A20-F15',
  'GRID-A20-F16',
  'GRID-A20-F17',
  'GRID-A20-F18',
  'GRID-A20-F19',
  'GRID-A20-F20',
  'GRID-A20-F21',
  'GRID-A20-F22',
  'GRID-A20-F23',
  'GRID-A20-F24',
  'GRID-A23-F01',
  'GRID-A23-F02',
  'GRID-A23-F05',
  'GRID-A24-F01',
  'GRID-A24-F02',
  'GRID-A24-F05',
  'GRID-A24-F06',
  'GRID-A24-F07',
  'GRID-A25-F01',
  'GRID-A25-F02',
  'GRID-A25-F03',
  'GRID-A25-F05',
  'GRID-A28-F04',
  'GRID-A28-F05',
  'GRID-A29-F01',
  'GRID-A29-F02',
  'GRID-A29-F03',
  'GRID-A29-F04',
  'GRID-A29-F05',
  'GRID-A29-F06',
  'GRID-A29-F07',
  'GRID-A29-F08',
  'GRID-A29-F09',
  'GRID-A29-F10',
  'GRID-A29-F11',
  'GRID-A29-F12',
  'GRID-A29-F13',
  'GRID-A29-F14',
  'GRID-A29-F15',
  'GRID-A29-F16',
  'GRID-A29-F17',
  'GRID-A29-F18',
  'GRID-A29-F19',
  'GRID-A29-F20',
  'GRID-A29-F21',
  'GRID-A29-F22',
];

const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = readdirSync(dir).filter((name) => /^GRID-.*\.ts$/.test(name));
const isReal = (source: string) =>
  /\bmount(GridDemo|GridView)\b/.test(source) &&
  !/createElement\(\s*['"]table['"]\s*\)/.test(source);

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
