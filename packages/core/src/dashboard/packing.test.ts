import { describe, expect, it } from 'vitest';
import type { LayoutItem } from './collision-modes.js';
import { occupancy, packItems, type AutoPlaceItem } from './packing.js';

const get = (items: readonly LayoutItem[], id: string): LayoutItem => {
  const item = items.find((o) => o.id === id);
  if (!item) throw new Error(`missing ${id}`);
  return item;
};

const hit = (a: LayoutItem, b: LayoutItem) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const widths = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1];
const heights = [1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 2];
const tiles: AutoPlaceItem[] = widths.map((w, i) => ({
  id: `t${i}`,
  w,
  h: heights[i] ?? 1,
}));

describe('dense packing (F20)', () => {
  it('returns an empty list for empty input', () => {
    expect(packItems([], { columns: 4, autoPlace: true })).toEqual([]);
  });

  it('places items sequentially in input order without dense packing', () => {
    const items: AutoPlaceItem[] = [
      { id: 'a', w: 3, h: 1 },
      { id: 'b', w: 4, h: 1 },
      { id: 'c', w: 1, h: 1 },
    ];
    const out = packItems(items, { columns: 4, autoPlace: true });
    expect(get(out, 'a')).toMatchObject({ x: 0, y: 0 });
    expect(get(out, 'b')).toMatchObject({ x: 0, y: 1 });
    expect(get(out, 'c')).toMatchObject({ x: 0, y: 2 });
    expect(occupancy(out, 4)).toBeCloseTo(8 / 12);
  });

  it('fills earlier holes in dense mode and raises occupancy', () => {
    const items: AutoPlaceItem[] = [
      { id: 'a', w: 3, h: 1 },
      { id: 'b', w: 4, h: 1 },
      { id: 'c', w: 1, h: 1 },
    ];
    const out = packItems(items, { columns: 4, autoPlace: true, packing: 'dense' });
    expect(get(out, 'c')).toMatchObject({ x: 3, y: 0 });
    expect(occupancy(out, 4)).toBe(1);
  });

  it('places every dense item at the first (y, x) slot that fits', () => {
    const cols = 6;
    const out = packItems(tiles, { columns: cols, autoPlace: true, packing: 'dense' });
    out.forEach((item, k) => {
      const before = out.slice(0, k);
      for (const o of before) expect(hit(item, o)).toBe(false);
      for (let y = 0; y <= item.y; y += 1) {
        for (let x = 0; x + item.w <= cols; x += 1) {
          if (y * 1000 + x >= item.y * 1000 + item.x) continue;
          expect(before.some((o) => hit({ ...item, x, y }, o))).toBe(true);
        }
      }
    });
  });

  it('is deterministic and does not mutate its input', () => {
    const snapshot = JSON.stringify(tiles);
    const cfg = { columns: 6, autoPlace: true, packing: 'dense' as const };
    expect(packItems(tiles, cfg)).toEqual(packItems(tiles, cfg));
    expect(JSON.stringify(tiles)).toBe(snapshot);
  });

  it('places explicit items first and never relocates them', () => {
    const items: AutoPlaceItem[] = [
      { id: 'x', w: 2, h: 1 },
      { id: 'e', x: 0, y: 0, w: 2, h: 1 },
    ];
    const out = packItems(items, { columns: 4, autoPlace: true, packing: 'dense' });
    expect(out.map((o) => o.id)).toEqual(['x', 'e']);
    expect(get(out, 'e')).toMatchObject({ x: 0, y: 0 });
    expect(get(out, 'x')).toMatchObject({ x: 2, y: 0 });
  });

  it('clamps an item wider than the grid and places it below the others', () => {
    const out = packItems(
      [
        { id: 'a', w: 2, h: 1 },
        { id: 'wide', w: 9, h: 1 },
      ],
      { columns: 4, autoPlace: true, packing: 'dense' },
    );
    expect(get(out, 'wide')).toMatchObject({ x: 0, y: 1, w: 4 });
  });

  it('throws when coordinates are missing and autoPlace is off', () => {
    expect(() => packItems([{ id: 'a', w: 1, h: 1 }], { columns: 4 })).toThrow(
      RangeError,
    );
  });

  it('reports 0 occupancy for no items', () => {
    expect(occupancy([], 4)).toBe(0);
  });
});