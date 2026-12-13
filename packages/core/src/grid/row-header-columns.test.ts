import { describe, expect, it } from 'vitest';
import { createGridRowHeaderColumns } from './row-header-columns.js';

describe('row header columns', () => {
  it('orders, totals and exports only opted-in', () => {
    const r = createGridRowHeaderColumns([
      { id: 'sel', width: 40, order: 2, ariaLabel: 'Select' },
    ]);
    r.addRowHeaderColumn({
      id: 'num',
      width: 50,
      order: 1,
      ariaLabel: 'Row number',
      exportable: true,
    });
    expect(r.getRowHeaderColumns().map((c) => c.id)).toEqual(['num', 'sel']);
    expect(r.totalWidth()).toBe(90);
    expect(r.exportColumns()).toEqual(['num']);
  });
  it('rejects duplicates and removes', () => {
    const r = createGridRowHeaderColumns([
      { id: 'a', width: 1, ariaLabel: 'a' },
    ]);
    expect(() =>
      r.addRowHeaderColumn({ id: 'a', width: 1, ariaLabel: 'a' }),
    ).toThrow();
    r.removeRowHeaderColumn('a');
    expect(r.totalWidth()).toBe(0);
  });
});
