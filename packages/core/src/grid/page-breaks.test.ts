import { describe, expect, it } from 'vitest';
import { pageLabels, paginateWithBreaks } from './page-breaks.js';

const names = ['Ada', 'Alan', 'Bea', 'Bob', 'Cy', 'Dan', 'Dee'];
describe('GRID-A19-F40 variable-size pages', () => {
  it('breaks where a list of sizes says', () => {
    expect(paginateWithBreaks(names, [2, 3]).map((p) => p.length)).toEqual([
      2, 3, 2,
    ]);
    expect(paginateWithBreaks(names, [0, 20]).map((p) => p.length)).toEqual([
      7,
    ]);
  });
  it('breaks where the predicate says and labels pages from the first row', () => {
    const pages = paginateWithBreaks(names, (row, prev) => row[0] !== prev[0]);
    expect(pages.map((p) => p.length)).toEqual([2, 2, 1, 2]);
    expect(pageLabels(pages, (_, first) => first[0]!)).toEqual([
      'A',
      'B',
      'C',
      'D',
    ]);
  });
  it('recomputes after sorting or filtering and skips empty groups', () => {
    const filtered = names.filter((n) => n[0] !== 'B');
    const pages = paginateWithBreaks(
      filtered,
      (row, prev) => row[0] !== prev[0],
    );
    expect(pageLabels(pages, (_, first) => first[0]!)).toEqual(['A', 'C', 'D']);
    expect(paginateWithBreaks([], [3])).toEqual([]);
  });
});
