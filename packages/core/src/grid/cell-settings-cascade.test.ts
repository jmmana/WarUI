import { describe, expect, it } from 'vitest';
import { createGridCellSettings } from './cell-settings-cascade.js';

describe('cell settings cascade', () => {
  it('later levels win', () => {
    const s = createGridCellSettings(
      { color: 'd', bold: false },
      { price: { color: 'c' } },
    );
    s.setRowSettings('r1', { bold: true });
    s.setCellSettings('r1', 'price', { color: 'x' });
    expect(s.resolve('r1', 'price')).toEqual({ color: 'x', bold: true });
    expect(s.resolve('r2', 'price')).toEqual({ color: 'c', bold: false });
    expect(s.resolve('r2', 'name')).toEqual({ color: 'd', bold: false });
  });
});
