import { describe, expect, it } from 'vitest';
import {
  describeAspectResize,
  parseAspectRatio,
  resolveAspect,
  type AspectGrid,
} from './aspect-ratio.js';
import { spanSize } from './row-height.js';

const grid: AspectGrid = { unit: 50, rowHeight: 40, gapX: 12, gapY: 12, columns: 12 };

describe('parseAspectRatio', () => {
  it('accepts numbers and W:H strings', () => {
    expect(parseAspectRatio(1.5)).toBe(1.5);
    expect(parseAspectRatio('16:9')).toBeCloseTo(16 / 9);
    expect(parseAspectRatio(' 4 : 3 ')).toBeCloseTo(4 / 3);
    expect(parseAspectRatio('1:1')).toBe(1);
  });

  it('rejects invalid values', () => {
    for (const value of [0, -1, Number.NaN, Infinity, '0:5', '5:0', 'abc', '16/9', '']) {
      expect(parseAspectRatio(value)).toBeUndefined();
    }
  });
});

describe('resolveAspect rounding', () => {
  const item = { w: 6, h: 99, aspectRatio: '16:9' };

  it('honours the rounding mode and overrides explicit h', () => {
    expect(resolveAspect(item, grid).h).toBe(4);
    expect(resolveAspect(item, { ...grid, aspectRounding: 'nearest' }).h).toBe(4);
    expect(resolveAspect(item, { ...grid, aspectRounding: 'up' }).h).toBe(5);
    expect(resolveAspect(item, { ...grid, aspectRounding: 'down' }).h).toBe(4);
  });

  it('matches a brute-force minimisation that accounts for gapY', () => {
    const ratio = 16 / 9;
    for (let w = 1; w <= 12; w++) {
      const target = spanSize(w, grid.unit, grid.gapX) / ratio;
      let best = 1;
      for (let h = 1; h <= 100; h++) {
        const diff = Math.abs(spanSize(h, grid.rowHeight, grid.gapY) - target);
        const bestDiff = Math.abs(spanSize(best, grid.rowHeight, grid.gapY) - target);
        if (diff < bestDiff) best = h;
      }
      expect(resolveAspect({ w, h: 1, aspectRatio: '16:9' }, grid).h).toBe(best);
    }
  });

  it('does not round exact results up or down', () => {
    const exact: AspectGrid = { unit: 100, rowHeight: 50, gapX: 0, gapY: 0 };
    const square = { w: 4, h: 1, aspectRatio: 2 };
    expect(resolveAspect(square, { ...exact, aspectRounding: 'up' }).h).toBe(4);
    expect(resolveAspect(square, { ...exact, aspectRounding: 'down' }).h).toBe(4);
  });

  it('keeps h at least 1', () => {
    expect(resolveAspect({ w: 1, h: 5, aspectRatio: 100 }, { ...grid, aspectRounding: 'down' }).h).toBe(1);
  });
});

describe('resolveAspect constraints', () => {
  it('clamps to maxH and adjusts w', () => {
    const result = resolveAspect({ w: 6, h: 1, aspectRatio: '16:9', maxH: 3 }, grid);
    expect(result.h).toBe(3);
    expect(result.w).toBe(4);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it('clamps to minH and adjusts w', () => {
    const result = resolveAspect({ w: 1, h: 1, aspectRatio: '1:1', minH: 3 }, grid);
    expect(result.h).toBe(3);
    expect(result.w).toBe(3);
  });

  it('limits an adjusted w to the column count', () => {
    const result = resolveAspect(
      { w: 2, h: 1, aspectRatio: '21:9', minH: 10 },
      { ...grid, columns: 5 },
    );
    expect(result.h).toBe(10);
    expect(result.w).toBe(5);
  });
});

describe('resolveAspect conflicts', () => {
  it('warns when aspectRatio wins over autoHeight', () => {
    const result = resolveAspect({ w: 4, h: 1, aspectRatio: 1, autoHeight: true }, grid);
    expect(result.warnings.join(' ')).toMatch(/autoHeight/);
    expect(result.h).toBeGreaterThan(1);
  });

  it('ignores an invalid ratio with a warning', () => {
    const result = resolveAspect({ w: 4, h: 7, aspectRatio: 0 }, grid);
    expect(result).toMatchObject({ w: 4, h: 7 });
    expect(result.warnings).toHaveLength(1);
  });

  it('leaves items without aspectRatio unchanged', () => {
    expect(resolveAspect({ w: 3, h: 2 }, grid)).toEqual({ w: 3, h: 2, warnings: [] });
  });

  it('works with a ratio-mode row height', () => {
    const result = resolveAspect(
      { w: 3, h: 1, aspectRatio: 1 },
      { unit: 80, rowHeight: 80, gapX: 10, gapY: 10 },
    );
    expect(result.h).toBe(3);
  });

  it('describes the new size for announcements', () => {
    expect(describeAspectResize(6, 4)).toBe('Width 6 columns, height 4 rows');
    expect(describeAspectResize(1, 1)).toBe('Width 1 column, height 1 row');
  });
});