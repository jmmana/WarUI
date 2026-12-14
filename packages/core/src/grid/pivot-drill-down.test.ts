import { describe, expect, it } from 'vitest';
import {
  gridPivotCellSourceRows,
  gridPivotDrillClose,
  gridPivotDrillDown,
} from './pivot-drill-down.js';

const rows = [
  { r: 'N', c: 'a', v: 1 },
  { r: 'N', c: 'b', v: 2 },
  { r: 'S', c: 'a', v: 3 },
];
const cfg = { rowFields: ['r'], colFields: ['c'] };
describe('drill down', () => {
  it('rows match keys after source filter', () => {
    expect(gridPivotCellSourceRows(rows, cfg, ['N'], ['a'])).toHaveLength(1);
    expect(
      gridPivotCellSourceRows(rows, cfg, ['N'], [], (r) => r.v !== 2),
    ).toHaveLength(1);
  });
  it('grand total up to maxRows', () =>
    expect(
      gridPivotCellSourceRows(rows, cfg, [], [], () => true, { maxRows: 2 }),
    ).toHaveLength(2));
  it('payload and cancel', () => {
    const r = gridPivotDrillDown(rows, cfg, ['N'], ['a'], 'v', (p) => {
      p.cancelled = true;
    });
    expect(r.payload).toMatchObject({
      keyPath: ['N', 'a'],
      valueField: 'v',
      rowCount: 1,
    });
    expect(r.opened).toBe(false);
  });
  it('focus returns', () =>
    expect(gridPivotDrillClose('C4')).toEqual({ focus: 'C4' }));
});
