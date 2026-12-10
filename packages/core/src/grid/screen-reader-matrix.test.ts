import { describe, expect, it } from 'vitest';
import {
  createScreenReaderMatrix,
  type MatrixEntry,
} from './screen-reader-matrix.js';

const entries: MatrixEntry[] = [
  {
    interaction: 'Arrow to a cell',
    reader: 'NVDA',
    expected: 'Name, Ada, column 1 row 2',
    result: 'pass',
    verifiedWith: 'NVDA 2025.1 Firefox 140',
  },
  {
    interaction: 'Sort a column',
    reader: 'NVDA',
    expected: 'Sorted ascending',
    result: 'pass',
    verifiedWith: 'NVDA 2025.1 Firefox 140',
  },
  {
    interaction: 'Arrow to a cell',
    reader: 'VoiceOver',
    expected: 'Ada, row 2 column 1',
    result: 'known-issue',
    issue: '#123',
  },
  {
    interaction: 'Sort a column',
    reader: 'VoiceOver',
    expected: 'Sorted ascending',
    result: 'untested',
  },
];

describe('screen reader matrix', () => {
  it('filters and summarises', () => {
    const m = createScreenReaderMatrix(entries);
    expect(m.filter({ reader: 'NVDA' })).toHaveLength(2);
    expect(m.filter({ result: 'untested' })[0]!.reader).toBe('VoiceOver');
    expect(m.summary('VoiceOver')).toEqual({
      pass: 0,
      'known-issue': 1,
      fail: 0,
      untested: 1,
    });
  });
  it('claims support only when everything passes', () => {
    const m = createScreenReaderMatrix(entries);
    expect(m.supports('NVDA')).toBe(true);
    expect(m.supports('VoiceOver')).toBe(false);
    expect(m.supports('JAWS')).toBe(false);
  });
  it('lists known issues', () => {
    expect(
      createScreenReaderMatrix(entries)
        .knownIssues()
        .map((e) => e.issue),
    ).toEqual(['#123']);
  });
});
