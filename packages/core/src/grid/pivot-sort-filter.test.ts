import { describe, expect, it } from 'vitest';
import {
  gridExportPivotSort,
  gridPivotValueFilter,
  gridSortPivotNodes,
  type GridPivotNode,
} from './pivot-sort-filter.js';

const tree: GridPivotNode[] = [
  {
    key: 'A',
    value: 5,
    type: 'data',
    children: [
      { key: 'a2', value: 1, type: 'data', children: [] },
      { key: 'a1', value: 4, type: 'data', children: [] },
    ],
  },
  { key: 'B', value: 9, type: 'data', children: [] },
  { key: 'Total', value: 14, type: 'total', children: [] },
];
describe('pivot sort and filter', () => {
  it('sorts siblings by value and keeps totals last', () => {
    const s = gridSortPivotNodes(tree, { by: 'value', direction: 'desc' });
    expect(s.map((n) => n.key)).toEqual(['B', 'A', 'Total']);
    expect(s[1]?.children.map((n) => n.key)).toEqual(['a1', 'a2']);
  });
  it('value filter at level', () =>
    expect(
      gridPivotValueFilter(tree, 0, (v) => v > 6).map((n) => n.key),
    ).toEqual(['B', 'Total']));
  it('exports sort state', () =>
    expect(gridExportPivotSort({ by: 'key', direction: 'asc' })).toContain(
      '"sortBy"',
    ));
});
