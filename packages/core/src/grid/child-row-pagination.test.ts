import { describe, expect, it } from 'vitest';
import {
  paginateRows,
  paginationTotals,
  type PageRow,
} from './child-row-pagination.js';

const rows: PageRow[] = [
  { id: 'a', depth: 0 },
  { id: 'a1', depth: 1 },
  { id: 'a2', depth: 1 },
  { id: 'b', depth: 0 },
  { id: 'b1', depth: 1 },
  { id: 'c', depth: 0 },
];
describe('GRID-A19-F27 child-row pagination', () => {
  it('keeps parents with their expanded children in top-level mode', () => {
    const pages = paginateRows(rows, 2, 'topLevel');
    expect(pages.map((p) => p.map((r) => r.id))).toEqual([
      ['a', 'a1', 'a2', 'b', 'b1'],
      ['c'],
    ]);
    expect(pages[0]!.filter((r) => r.depth === 0)).toHaveLength(2);
  });
  it('counts every visible row in all-rows mode', () => {
    const pages = paginateRows(rows, 4, 'allRows');
    expect(pages.map((p) => p.length)).toEqual([4, 2]);
  });
  it('reports totals for the chosen counting', () => {
    expect(paginationTotals(rows, 2, 'topLevel')).toEqual({
      total: 3,
      pageCount: 2,
    });
    expect(paginationTotals(rows, 2, 'allRows')).toEqual({
      total: 6,
      pageCount: 3,
    });
  });
});
