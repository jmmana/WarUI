import { describe, expect, it } from 'vitest';
import {
  gridBuildHierarchy,
  gridHierarchyFilter,
  gridTreemapRects,
} from './chart-hierarchy.js';

const rows = [
  { r: 'N', c: 'a', v: 10 },
  { r: 'N', c: 'b', v: 30 },
  { r: 'S', c: 'c', v: 60 },
];
describe('hierarchy charts', () => {
  it('matches grouping and sums', () => {
    const h = gridBuildHierarchy(rows, ['r', 'c'], 'v');
    expect(h.map((n) => [n.name, n.size])).toEqual([
      ['N', 40],
      ['S', 60],
    ]);
    expect(h[0]?.children.map((n) => n.name)).toEqual(['a', 'b']);
  });
  it('rect sizes follow aggregate', () =>
    expect(
      gridTreemapRects(gridBuildHierarchy(rows, ['r'], 'v'), 100, 50).map(
        (r) => r.w,
      ),
    ).toEqual([40, 60]));
  it('drill-down filter', () =>
    expect(gridHierarchyFilter(['N', 'a'], ['r', 'c'])).toEqual({
      r: 'N',
      c: 'a',
    }));
});
