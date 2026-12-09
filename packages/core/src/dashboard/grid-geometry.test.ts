// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  computeGeometry,
  containerHeight,
  deriveHeightForAspect,
  itemPixelRect,
  parseAspectRatio,
  pixelToCell,
  resolveGap,
  resolvePadding,
  rowsForContentHeight,
  sizeTracks,
  snapToCell,
} from './grid-geometry.js';
import {
  applyMaxRows,
  autoPlace,
  compactHorizontal,
  constrainSize,
  normalizeGridLayout,
  occupancy,
} from './layout-normalize.js';

describe('geometry', () => {
  it('computes columns, gaps and padding', () => {
    const g = computeGeometry({ width: 1200, columns: 12, rowHeight: 80 });
    expect(g.columnWidths[0]).toBe(100);
    expect(itemPixelRect(g, { x: 0, y: 0, w: 1, h: 3 }).height).toBe(240);
    expect(containerHeight(g, [{ x: 0, y: 0, w: 1, h: 3 }])).toBe(240);
    const gap = computeGeometry({ width: 1200, columns: 12, gap: 16, rowHeight: 80 });
    expect(gap.columnWidths[0]).toBeCloseTo((1200 - 16 * 11) / 12);
    const r = itemPixelRect(gap, { x: 0, y: 1, w: 2, h: 2 });
    expect(r.width).toBeCloseTo(2 * (gap.columnWidths[0] as number) + 16);
    expect(r.top).toBe(96);
    expect(r.height).toBe(176);
  });
  it('gap precedence and padding shorthand', () => {
    expect(resolveGap({ gap: 8, gapX: 24 })).toEqual({ x: 24, y: 8 });
    expect(resolveGap({})).toEqual({ x: 0, y: 0 });
    expect(resolvePadding(20)).toEqual({ top: 20, right: 20, bottom: 20, left: 20 });
    expect(resolvePadding([1, 2])).toEqual({ top: 1, right: 2, bottom: 1, left: 2 });
    expect(resolvePadding([1, 2, 3, 4])).toEqual({ top: 1, right: 2, bottom: 3, left: 4 });
    const g = computeGeometry({ width: 440, columns: 2, padding: 20, rowHeight: 10 });
    expect(g.columnOffsets[0]).toBe(20);
    expect(containerHeight(g, [{ x: 0, y: 0, w: 1, h: 2 }])).toBe(60);
    const rtl = computeGeometry({ width: 440, columns: 2, padding: { left: 20 }, rtl: true, rowHeight: 10 });
    expect(rtl.columnOffsets[0]).toBeGreaterThan(rtl.columnOffsets[1] as number);
  });
  it('sizes fr and fixed tracks', () => {
    expect(sizeTracks(400, [{ fr: 2 }, { fr: 1 }, { fr: 1 }])).toEqual([200, 100, 100]);
    expect(sizeTracks(600, [{ px: 240 }, { fr: 1, min: 180 }, { fr: 1, min: 180 }])).toEqual([240, 180, 180]);
    const tight = sizeTracks(500, [{ px: 240 }, { fr: 1, min: 180 }, { fr: 1, min: 180 }], 'scroll');
    expect(tight).toEqual([240, 180, 180]);
    const squeezed = sizeTracks(500, [{ px: 240 }, { fr: 1, min: 180 }, { fr: 1, min: 180 }], 'compress');
    expect(squeezed.reduce((a, b) => a + b, 0)).toBeCloseTo(500);
    expect(sizeTracks(300, [{ fr: 1, max: 50 }, { fr: 1 }])).toEqual([50, 250]);
    const g = computeGeometry({ width: 500, columnTracks: ['2fr', '1fr'], columns: 5, gap: 10 });
    expect(g.warnings).toHaveLength(1);
    expect(g.contentWidth).toBe(500);
  });
  it('ratio rows, aspect ratio and content rows', () => {
    const g = computeGeometry({ width: 1200, columns: 12, rowHeightMode: 'ratio', rowRatio: 1 });
    expect(g.rowHeight).toBe(100);
    expect(computeGeometry({ width: 1200, columns: 12, rowHeightMode: 'fixed', rowRatio: 3, rowHeight: 50 }).rowHeight).toBe(50);
    expect(parseAspectRatio('16:9')).toBeCloseTo(16 / 9);
    expect(() => parseAspectRatio('x')).toThrow();
    const f = computeGeometry({ width: 1200, columns: 12, rowHeight: 100 });
    expect(deriveHeightForAspect(f, { x: 0, w: 4 }, '1:1')).toBe(4);
    expect(deriveHeightForAspect(f, { x: 0, w: 4 }, '1:1', 'up', { maxH: 3 })).toBe(3);
    expect(rowsForContentHeight(f, 250)).toBe(3);
    expect(rowsForContentHeight(f, 0, { minH: 2 })).toBe(2);
  });
  it('hit tests', () => {
    const g = computeGeometry({ width: 220, columns: 2, gap: 20, rowHeight: 50 });
    expect(pixelToCell(g, 10, 10)).toEqual({ x: 0, y: 0 });
    expect(pixelToCell(g, 105, 10)).toBeUndefined();
    expect(pixelToCell(g, 150, 80)).toEqual({ x: 1, y: 1 });
    expect(snapToCell(g, 105, 10)).toEqual({ x: 0, y: 0 });
  });
});

describe('normalize and constraints', () => {
  it('normalizes broken layouts idempotently', () => {
    const broken = [
      { id: 'a', x: -2, y: 0, w: 3, h: 1 },
      { id: 'b', x: 0, y: 0, w: 20, h: 1 },
      { id: 'c', x: 10.5, y: -1, w: 4, h: 1 },
    ];
    for (const s of ['shift', 'shrink', 'wrap'] as const) {
      const r = normalizeGridLayout(broken, 12, s);
      expect(r.changed).toBe(true);
      for (const i of r.layout) {
        expect(i.x).toBeGreaterThanOrEqual(0);
        expect(i.x + i.w).toBeLessThanOrEqual(12);
      }
      const again = normalizeGridLayout(r.layout, 12, s);
      expect(again.layout).toEqual(r.layout);
      expect(again.changed).toBe(false);
    }
    expect(normalizeGridLayout(broken, 12, 'shrink').layout[2]).toMatchObject({ x: 10, w: 2 });
    expect(normalizeGridLayout(broken, 12, 'shift').layout[2]).toMatchObject({ x: 8 });
  });
  it('constrains sizes', () => {
    const it1 = { id: 'a', x: 0, y: 0, w: 2, h: 2, minW: 2, maxW: 4, minH: 1, maxH: 3 };
    expect(constrainSize(it1, 9, 9, 12)).toMatchObject({ w: 4, h: 3 });
    expect(constrainSize(it1, 9, 1, 12, 'strict')).toMatchObject({ w: 2, h: 2 });
    expect(constrainSize(it1, 9, 1, 12, 'strict').violations[0]?.action).toBe('rejected');
    expect(constrainSize({ ...it1, minW: 5, maxW: 3 }, 1, 1, 12).w).toBe(5);
    expect(constrainSize({ ...it1, maxW: 50, minW: 1 }, 50, 1, 6).w).toBe(6);
  });
});

describe('placement', () => {
  it('compacts horizontally', () => {
    const out = compactHorizontal(
      [
        { id: 'a', x: 3, y: 0, w: 2, h: 1 },
        { id: 'b', x: 8, y: 0, w: 2, h: 1 },
        { id: 'c', x: 5, y: 1, w: 2, h: 1 },
      ],
      12,
    );
    expect(out.map((i) => [i.id, i.x, i.y])).toEqual([['a', 0, 0], ['b', 2, 0], ['c', 0, 1]]);
  });
  it('auto places densely', () => {
    const items = [
      { id: 'a', w: 8, h: 1 },
      { id: 'b', w: 6, h: 1 },
      { id: 'c', w: 4, h: 1 },
      { id: 'd', w: 6, h: 1 },
    ];
    const dense = autoPlace(items, 12, 'dense');
    expect(dense.find((i) => i.id === 'c')).toMatchObject({ x: 8, y: 0 });
    const seq = autoPlace(items, 12, 'none');
    expect(seq.find((i) => i.id === 'c')).toMatchObject({ x: 6, y: 1 });
    expect(occupancy(dense, 12)).toBeGreaterThan(occupancy(seq, 12));
    expect(autoPlace(items, 12)).toEqual(dense);
  });
  it('bounds rows', () => {
    const l = [
      { id: 'a', x: 0, y: 0, w: 2, h: 2 },
      { id: 'b', x: 0, y: 2, w: 2, h: 3 },
      { id: 'c', x: 0, y: 6, w: 2, h: 1 },
    ];
    expect(applyMaxRows(l, 4, 'reject')).toMatchObject({ overflow: ['b', 'c'] });
    expect(applyMaxRows(l, 4, 'reject').layout).toHaveLength(1);
    expect(applyMaxRows(l, 4, 'clip').layout.map((i) => i.h)).toEqual([2, 2]);
    expect(applyMaxRows(l, 4, 'extend').layout).toHaveLength(3);
  });
});
