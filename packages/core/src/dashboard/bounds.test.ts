import { describe, expect, it } from 'vitest';
import type { LayoutItem } from './collision-modes.js';
import {
  addBounded,
  capacity,
  describeRejection,
  moveBounded,
  normalizeMaxRows,
  resizeBounded,
  resolveMaxRows,
  rowsHeight,
  usedRows,
  viewportSize,
  type BoundsConfig,
} from './bounds.js';

const get = (items: readonly LayoutItem[], id: string): LayoutItem => {
  const item = items.find((o) => o.id === id);
  if (!item) throw new Error(`missing ${id}`);
  return item;
};

const stack = (): LayoutItem[] => [
  { id: 'a', x: 0, y: 0, w: 2, h: 1 },
  { id: 'b', x: 0, y: 1, w: 2, h: 1 },
  { id: 'c', x: 0, y: 2, w: 2, h: 1 },
];

describe('bounded grid (F21)', () => {
  it('rejects an add that cannot fit and leaves the input unchanged', () => {
    const items = stack().slice(0, 2);
    const cfg: BoundsConfig = { columns: 2, maxRows: 2 };
    const result = addBounded(items, cfg, { id: 'n', x: 0, y: 2, w: 2, h: 1 });
    expect(result.rejected).toMatchObject({ reason: 'maxRows', id: 'n' });
    expect(result.items).toEqual(items);
    const rejected = result.rejected;
    if (rejected?.reason === 'maxRows')
      expect(describeRejection(rejected)).toContain('"n"');
  });

  it('accepts an add that fits', () => {
    const result = addBounded(
      stack().slice(0, 1),
      { columns: 2, maxRows: 2 },
      { id: 'n', x: 0, y: 1, w: 2, h: 1 },
    );
    expect(result.rejected).toBeUndefined();
    expect(result.items).toHaveLength(2);
  });

  it('rolls back a push cascade that would exceed maxRows atomically', () => {
    const items = stack();
    const result = resizeBounded(items, { columns: 2, maxRows: 3 }, 'a', 2, 2);
    expect(result.rejected).toMatchObject({ reason: 'maxRows', overflow: ['c'] });
    expect(result.items).toEqual(items);
    expect(result.moved).toEqual([]);
  });

  it('applies the same cascade when the cap is large enough or in scroll mode', () => {
    const roomy = resizeBounded(stack(), { columns: 2, maxRows: 4 }, 'a', 2, 2);
    expect(roomy.rejected).toBeUndefined();
    expect(get(roomy.items, 'c').y).toBe(3);
    const scroll = resizeBounded(
      stack(),
      { columns: 2, maxRows: 3, rowOverflow: 'scroll' },
      'a',
      2,
      2,
    );
    expect(scroll.rejected).toBeUndefined();
    expect(get(scroll.items, 'c').y).toBe(3);
  });

  it('rejects a move that ends below the cap', () => {
    const result = moveBounded(
      [{ id: 'a', x: 0, y: 0, w: 2, h: 1 }],
      { columns: 2, maxRows: 2 },
      'a',
      0,
      5,
    );
    expect(result.rejected).toMatchObject({
      reason: 'maxRows',
      requested: { x: 0, y: 5, w: 2, h: 1 },
    });
  });

  it('never rejects with the default maxRows of Infinity', () => {
    const result = addBounded(stack(), { columns: 2 }, { id: 'n', x: 0, y: 50, w: 2, h: 3 });
    expect(result.rejected).toBeUndefined();
    expect(() => resolveMaxRows(0)).toThrow(RangeError);
    expect(resolveMaxRows(undefined)).toBe(Infinity);
  });

  it('computes scroll container height as maxRows rows plus gaps', () => {
    const metrics = { rowHeight: 40, gap: 8 };
    const items = [...stack(), { id: 'd', x: 0, y: 3, w: 2, h: 1 }];
    expect(rowsHeight(3, metrics)).toBe(136);
    expect(
      viewportSize(items, { maxRows: 3, rowOverflow: 'scroll' }, metrics),
    ).toEqual({ height: 136, contentHeight: 184, scrollable: true });
    expect(viewportSize(items, { maxRows: 3 }, metrics)).toEqual({
      height: 184,
      contentHeight: 184,
      scrollable: false,
    });
  });

  it('normalizes an initial layout that exceeds maxRows, with warnings', () => {
    const messages: string[] = [];
    const result = normalizeMaxRows(
      [
        { id: 'tall', x: 0, y: 2, w: 1, h: 5 },
        { id: 'low', x: 1, y: 5, w: 1, h: 1 },
      ],
      { columns: 2, maxRows: 3 },
      (m) => messages.push(m),
    );
    expect(get(result.items, 'tall')).toMatchObject({ y: 0, h: 3 });
    expect(get(result.items, 'low')).toMatchObject({ y: 2, h: 1 });
    expect(messages).toHaveLength(2);
    expect(result.items.every((o) => o.y + o.h <= 3)).toBe(true);
  });

  it('reports filled capacity', () => {
    expect(usedRows(stack())).toBe(3);
    expect(capacity(stack(), { maxRows: 3 })).toEqual({
      usedRows: 3,
      maxRows: 3,
      full: true,
    });
  });
});