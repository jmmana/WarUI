// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { LayoutItem } from './collision-modes.js';
import { createGridGeometry, type TrackSize } from './layout-geometry.js';

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EPS = 1e-9;

describe('DASH-A01-F26 conversion and hit testing', () => {
  it('maps pixels to cells and back with padding and gutters', () => {
    const geo = createGridGeometry({
      columns: 4,
      width: 1000,
      rowHeight: 50,
      gutter: 10,
      padding: 20,
    });
    expect(geo.cellToRect(1, 0)).toEqual({ left: 262.5, top: 20, width: 232.5, height: 50 });
    expect(geo.pixelToCell(300, 30)).toEqual({ x: 1, y: 0, inGutter: false });
    expect(geo.pixelToCell(5, 30)).toBeNull();
  });

  it('reports gutter points and snaps floor or nearest', () => {
    const geo = createGridGeometry({
      columns: 4,
      width: 1000,
      rowHeight: 50,
      gutter: 10,
      padding: 20,
    });
    expect(geo.pixelToCell(257.5, 30)).toEqual({ x: 0, y: 0, inGutter: true });
    expect(geo.pixelToCell(260, 30, 'floor')).toEqual({ x: 0, y: 0, inGutter: true });
    expect(geo.pixelToCell(260, 30, 'nearest')).toEqual({ x: 1, y: 0, inGutter: true });
    // Row gutter: row 0 spans 20..70, the gutter spans 70..80.
    expect(geo.pixelToCell(100, 72, 'floor')).toEqual({ x: 0, y: 0, inGutter: true });
    expect(geo.pixelToCell(100, 78, 'nearest')).toEqual({ x: 0, y: 1, inGutter: true });
  });

  it('resolves fixed and fr tracks', () => {
    const geo = createGridGeometry({
      columns: 3,
      width: 400,
      rowHeight: 20,
      tracks: [100, '1fr', '3fr'],
    });
    expect(geo.pixelToCell(99.9, 0)?.x).toBe(0);
    expect(geo.pixelToCell(100, 0)?.x).toBe(1);
    expect(geo.pixelToCell(174.9, 0)?.x).toBe(1);
    expect(geo.pixelToCell(175, 0)?.x).toBe(2);
    expect(geo.pixelToCell(399.9, 0)?.x).toBe(2);
    expect(geo.pixelToCell(400, 0)).toBeNull();
    expect(geo.cellToRect(1, 0).width).toBe(75);
    expect(geo.cellToRect(2, 0).width).toBe(225);
  });

  it('maps x = 0 to the right edge in RTL', () => {
    const geo = createGridGeometry({ columns: 4, width: 400, rowHeight: 20, rtl: true });
    expect(geo.cellToRect(0, 0).left).toBe(300);
    expect(geo.cellToRect(3, 0).left).toBe(0);
    expect(geo.pixelToCell(399, 5)?.x).toBe(0);
    expect(geo.pixelToCell(1, 5)?.x).toBe(3);
  });

  it('honours padding in RTL', () => {
    const geo = createGridGeometry({
      columns: 2,
      width: 220,
      rowHeight: 20,
      padding: { left: 10, right: 30 },
      rtl: true,
    });
    expect(geo.cellToRect(0, 0)).toMatchObject({ left: 100, width: 90 });
    expect(geo.pixelToCell(195, 5)).toBeNull();
    expect(geo.pixelToCell(185, 5)?.x).toBe(0);
  });

  it('supports per-row heights and unbounded rows', () => {
    const geo = createGridGeometry({
      columns: 1,
      width: 100,
      rowHeight: 40,
      rowHeights: [20, 60],
    });
    expect(geo.pixelToCell(0, 10)?.y).toBe(0);
    expect(geo.pixelToCell(0, 50)?.y).toBe(1);
    expect(geo.pixelToCell(0, 100)?.y).toBe(2);
    expect(geo.pixelToCell(0, 200)?.y).toBe(5);
    expect(geo.cellToRect(0, 2)).toMatchObject({ top: 80, height: 40 });
    expect(geo.cellToRect(0, 1)).toMatchObject({ top: 20, height: 60 });
  });

  it('spans gutters for multi-cell rectangles', () => {
    const geo = createGridGeometry({
      columns: 4,
      width: 430,
      rowHeight: 30,
      gutter: 10,
    });
    expect(geo.cellToRect(0, 0, 2, 2)).toEqual({ left: 0, top: 0, width: 210, height: 70 });
  });

  it('returns null for points outside the container or non-finite points', () => {
    const geo = createGridGeometry({ columns: 4, width: 400, rowHeight: 20 });
    expect(geo.pixelToCell(-1, 5)).toBeNull();
    expect(geo.pixelToCell(5, -1)).toBeNull();
    expect(geo.pixelToCell(400, 5)).toBeNull();
    expect(geo.pixelToCell(Number.NaN, 5)).toBeNull();
  });

  it('round-trips: cellToRect(pixelToCell(p)) contains p outside gutters', () => {
    let checked = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const rnd = mulberry32(seed);
      const int = (n: number) => Math.floor(rnd() * n);
      const columns = 1 + int(10);
      const width = 600 + int(600);
      const geo = createGridGeometry({
        columns,
        width,
        rowHeight: 20 + int(40),
        gutter: { x: int(21), y: int(21) },
        padding: { top: int(30), right: int(30), bottom: 0, left: int(30) },
        rtl: rnd() < 0.5,
        tracks: Array.from({ length: columns }, (): TrackSize =>
          rnd() < 0.3 ? 10 + int(20) : `${1 + int(3)}fr`,
        ),
        ...(rnd() < 0.5 ? { rowHeights: [15, 45, 30] } : {}),
      });
      for (let n = 0; n < 40; n++) {
        const px = rnd() * width;
        const py = rnd() * 400;
        const hit = geo.pixelToCell(px, py, 'floor');
        if (!hit || hit.inGutter) continue;
        checked += 1;
        const rect = geo.cellToRect(hit.x, hit.y);
        expect(px).toBeGreaterThanOrEqual(rect.left - EPS);
        expect(px).toBeLessThanOrEqual(rect.left + rect.width + EPS);
        expect(py).toBeGreaterThanOrEqual(rect.top - EPS);
        expect(py).toBeLessThanOrEqual(rect.top + rect.height + EPS);
      }
    }
    expect(checked).toBeGreaterThan(500);
  });

  it('finds the topmost item by z and lists items in a rect', () => {
    const items: LayoutItem[] = [
      { id: 'a', x: 0, y: 0, w: 4, h: 2, z: 1, allowOverlap: true },
      { id: 'b', x: 2, y: 1, w: 4, h: 2, z: 5, allowOverlap: true },
      { id: 'c', x: 8, y: 0, w: 2, h: 2 },
    ];
    const geo = createGridGeometry({ columns: 12, width: 1200, rowHeight: 20, items });
    expect(geo.itemAtCell(0, 0)?.id).toBe('a');
    expect(geo.itemAtCell(2, 1)?.id).toBe('b');
    expect(geo.itemAtCell(7, 7)).toBeUndefined();
    expect(geo.itemsInRect({ x: 2, y: 0, w: 2, h: 2 }).map((i) => i.id)).toEqual(['a', 'b']);
    expect(geo.itemsInRect({ x: 8, y: 0, w: 1, h: 1 }).map((i) => i.id)).toEqual(['c']);
    expect(geo.itemsInRect({ x: 2, y: 0, w: 0, h: 2 })).toEqual([]);
  });

  it('reads items from a getter on every call', () => {
    let items: LayoutItem[] = [];
    const geo = createGridGeometry({ columns: 4, width: 400, rowHeight: 20, items: () => items });
    expect(geo.itemAtCell(0, 0)).toBeUndefined();
    items = [{ id: 'a', x: 0, y: 0, w: 1, h: 1 }];
    expect(geo.itemAtCell(0, 0)?.id).toBe('a');
  });

  it('validates options and cell rectangles', () => {
    const ok = { columns: 4, width: 400, rowHeight: 20 };
    expect(() => createGridGeometry({ ...ok, columns: 0 })).toThrow(RangeError);
    expect(() => createGridGeometry({ ...ok, rowHeight: 0 })).toThrow(RangeError);
    expect(() => createGridGeometry({ ...ok, gutter: -1 })).toThrow(RangeError);
    expect(() => createGridGeometry({ ...ok, tracks: ['1fr'] })).toThrow(RangeError);
    expect(() =>
      createGridGeometry({ ...ok, tracks: ['0fr', '1fr', '1fr', '1fr'] }),
    ).toThrow(RangeError);
    expect(() =>
      createGridGeometry({
        ...ok,
        tracks: ['abc' as unknown as TrackSize, '1fr', '1fr', '1fr'],
      }),
    ).toThrow(RangeError);
    const geo = createGridGeometry(ok);
    expect(() => geo.cellToRect(3, 0, 2)).toThrow(RangeError);
    expect(() => geo.cellToRect(0.5, 0)).toThrow(RangeError);
  });
});