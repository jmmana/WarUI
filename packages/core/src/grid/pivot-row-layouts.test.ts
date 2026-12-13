import { describe, expect, it } from 'vitest';
import { gridPivotLayoutRows } from './pivot-row-layouts.js';

const nodes = [
  {
    key: 'N',
    value: 30,
    children: [
      { key: 'a', value: 10 },
      { key: 'b', value: 20 },
    ],
  },
];
describe('row layouts', () => {
  it('compact indents in one column', () => {
    const r = gridPivotLayoutRows(nodes, 2, 'compact', 'top');
    expect(r.map((x) => x.cells)).toEqual([
      ['N', '30'],
      ['  a', '10'],
      ['  b', '20'],
    ]);
  });
  it('outline has a column per level', () =>
    expect(
      gridPivotLayoutRows(nodes, 2, 'outline', 'top').map((x) => x.cells),
    ).toEqual([
      ['N', '', '30'],
      ['', 'a', '10'],
      ['', 'b', '20'],
    ]));
  it('tabular repeats parents', () =>
    expect(gridPivotLayoutRows(nodes, 2, 'tabular', 'top')[1]?.cells).toEqual([
      'N',
      'a',
      '10',
    ]));
  it('bottom subtotals', () => {
    const r = gridPivotLayoutRows(nodes, 2, 'tabular', 'bottom');
    expect(r.at(-1)?.kind).toBe('subtotal');
    expect(r.at(-1)?.cells.at(-1)).toBe('30');
  });
});
