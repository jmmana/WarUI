import { describe, expect, it } from 'vitest';
import {
  gridRollupRows,
  gridSwitchRollup,
  type GridRollupRow,
} from './group-rollup-modes.js';

const rows: GridRollupRow[] = [
  { kind: 'group', label: 'A', level: 0 },
  { kind: 'leaf', label: 'a1', level: 1 },
  { kind: 'total', label: 'Total', level: 0 },
];
describe('rollup', () => {
  it('each mode shows documented rows', () => {
    expect(gridRollupRows(rows, 'full')).toHaveLength(3);
    expect(gridRollupRows(rows, 'leaves').map((r) => r.label)).toEqual([
      'a1',
      'Total',
    ]);
    expect(gridRollupRows(rows, 'total').map((r) => r.label)).toEqual([
      'Total',
    ]);
  });
  it('switching keeps state', () => {
    const s = gridSwitchRollup(
      { mode: 'full', expanded: ['A'], sort: 'x', filter: 'y' },
      'leaves',
    );
    expect(s).toEqual({
      mode: 'leaves',
      expanded: ['A'],
      sort: 'x',
      filter: 'y',
    });
  });
});
