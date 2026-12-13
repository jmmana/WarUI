import { describe, expect, it } from 'vitest';
import { createGridGeometry } from './cell-geometry.js';

const base = {
  columns: [
    { id: 'id', width: 50, pinned: 'left' as const },
    { id: 'a', width: 100 },
    { id: 'b', width: 100 },
    { id: 'z', width: 40, pinned: 'right' as const },
  ],
  rowIds: ['r1', 'r2', 'r3'],
  rowHeight: 20,
  headerHeight: 30,
  viewportWidth: 300,
  scrollLeft: 0,
  scrollTop: 0,
};

describe('createGridGeometry', () => {
  it('computes bounds for pinned and scrolled columns', () => {
    const g = createGridGeometry({ ...base, scrollLeft: 30, scrollTop: 10 });
    expect(g.getCellBounds('r2', 'a')).toEqual({
      x: 20,
      y: 40,
      width: 100,
      height: 20,
    });
    expect(g.getCellBounds('r1', 'id')?.x).toBe(0);
    expect(g.getCellBounds('r1', 'z')?.x).toBe(260);
    expect(g.getCellBounds('nope', 'a')).toBeUndefined();
  });
  it('hit-tests areas, rows and columns', () => {
    const g = createGridGeometry(base);
    expect(g.hitTest(10, 40)).toEqual({
      rowId: 'r1',
      colId: 'id',
      area: 'pinned-left',
    });
    expect(g.hitTest(120, 55)).toEqual({
      rowId: 'r2',
      colId: 'a',
      area: 'body',
    });
    expect(g.hitTest(280, 35).area).toBe('pinned-right');
    expect(g.hitTest(120, 5)).toEqual({ colId: 'a', area: 'header' });
    expect(g.hitTest(120, 500).area).toBe('outside');
    expect(g.hitTest(-1, 5).area).toBe('outside');
  });
  it('sizes merged cells', () => {
    const g = createGridGeometry({
      ...base,
      merges: [{ rowId: 'r1', colId: 'a', rowSpan: 2, colSpan: 2 }],
    });
    expect(g.getCellBounds('r1', 'a')).toMatchObject({
      width: 200,
      height: 40,
    });
  });
});
