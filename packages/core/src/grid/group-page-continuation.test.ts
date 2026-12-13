import { describe, expect, it } from 'vitest';
import { gridPaginateGroups } from './group-page-continuation.js';

const rows = [
  { group: 'A', label: '1' },
  { group: 'A', label: '2' },
  { group: 'A', label: '3' },
  { group: 'B', label: '4' },
  { group: 'B', label: '5' },
];
describe('continuation', () => {
  it('repeats header only for crossing groups', () => {
    const pages = gridPaginateGroups(rows, 2);
    expect(pages).toHaveLength(3);
    expect(pages[1]?.[0]?.kind).toBe('continued');
    expect(pages[1]?.[0]?.text).toBe('A (continued)');
    expect(pages[2]?.[0]?.kind).toBe('continued');
  });
  it('repeated headers are not counted as rows', () => {
    const pages = gridPaginateGroups(rows, 2);
    expect(pages.map((p) => p.filter((r) => r.kind === 'row').length)).toEqual([
      2, 2, 1,
    ]);
  });
});
