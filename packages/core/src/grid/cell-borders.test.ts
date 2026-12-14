import { describe, expect, it } from 'vitest';
import { createCellBorders } from './cell-borders.js';

const thin = { width: 1, token: 'border-default' };
const thick = { width: 3, token: 'border-strong' };

describe('cell borders', () => {
  it('sets sides on a range', () => {
    const b = createCellBorders();
    b.set({ top: 0, left: 0, bottom: 1, right: 1 }, ['top', 'bottom'], thin);
    expect(b.resolve(0, 0).top).toEqual(thin);
    expect(b.resolve(0, 0).left).toBeUndefined();
  });
  it('draws one edge on a shared side, thicker first then latest', () => {
    const b = createCellBorders();
    b.set({ top: 0, left: 0, bottom: 0, right: 0 }, ['right'], thin);
    b.set({ top: 0, left: 1, bottom: 0, right: 1 }, ['left'], thick);
    expect(b.resolve(0, 0).right).toEqual(thick);
    expect(b.resolve(0, 1).left).toEqual(thick);
    const c = createCellBorders();
    c.set({ top: 0, left: 0, bottom: 0, right: 0 }, ['bottom'], thin);
    const other = { width: 1, token: 'border-focus' };
    c.set({ top: 1, left: 0, bottom: 1, right: 0 }, ['top'], other);
    expect(c.resolve(0, 0).bottom).toEqual(other);
  });
  it('removes a side with null', () => {
    const b = createCellBorders();
    b.set({ top: 2, left: 2, bottom: 2, right: 2 }, ['left'], thin);
    b.set({ top: 2, left: 2, bottom: 2, right: 2 }, ['left'], null);
    expect(b.resolve(2, 2)).toEqual({});
  });
});
