import { describe, expect, it } from 'vitest';
import statement from '../../../../docs/product/date-picker-accessibility.md?raw';
import {
  dateScreenReaderMatrix,
  ENTRIES,
  FEATURES,
  filterDateMatrix,
  NOT_TESTED,
  READERS,
} from './date-a11y-matrix.js';

describe('DATE-A16-F28 matrix', () => {
  it('covers F01 to F27 for every screen reader and browser pair', () => {
    expect(FEATURES.map((f) => f[0])).toEqual(
      Array.from(
        { length: 27 },
        (_, i) => `F${String(i + 1).padStart(2, '0')}`,
      ),
    );
    expect(ENTRIES).toHaveLength(27 * READERS.length);
  });

  it('claims no observation nobody made', () => {
    for (const entry of ENTRIES) {
      expect([entry.observed, entry.tester, entry.date]).toEqual([
        NOT_TESTED,
        NOT_TESTED,
        NOT_TESTED,
      ]);
      expect(entry.result).toBe('untested');
    }
    for (const reader of READERS)
      expect(dateScreenReaderMatrix.supports(reader)).toBe(false);
  });

  it('matches the published statement row by row', () => {
    for (const [code, title, , expected] of FEATURES) {
      const line = statement
        .split('\n')
        .map((l) => l.replace(/ +/g, ' '))
        .find((l) => l.startsWith(`| ${code} ${title}`));
      expect(line, code).toContain(`| ${expected} |`);
      expect(line!.includes('postponed, P2'), code).toBe(
        ENTRIES.find((e) => e.feature === code)!.postponed,
      );
    }
  });

  it('filters by reader, criterion and known issues', () => {
    expect(filterDateMatrix({ reader: 'TalkBack with Chrome' })).toHaveLength(
      27,
    );
    expect(
      new Set(filterDateMatrix({ wcag: '2.5.8' }).map((e) => e.feature)),
    ).toEqual(new Set(['F21']));
    expect(filterDateMatrix({ knownOnly: true }).every((e) => e.issue)).toBe(
      true,
    );
  });
});
