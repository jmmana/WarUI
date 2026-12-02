import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createRowHeights,
  rowDensityHeights,
  type RowHeightChange,
} from './row-heights.js';

type Row = { id: number; featured: boolean };
const rows: Row[] = Array.from({ length: 200 }, (_, i) => ({
  id: i,
  featured: i % 5 === 0,
}));
const featured = (r: Row) => (r.featured ? 72 : undefined);

it('resolves callback, then rowHeight, then density and sums the total', () => {
  const h = createRowHeights({ rows, rowHeight: 36, getRowHeight: featured });
  expect(h.getRowHeight(0)).toBe(72);
  expect(h.getRowHeight(1)).toBe(36);
  expect(h.getTotalHeight()).toBe(40 * 72 + 160 * 36);
  expect(h.getRowOffset(200)).toBe(h.getTotalHeight());
  expect(h.getRowOffset(2)).toBe(108);
  expect(createRowHeights({ rows }).getRowHeight(3)).toBe(36);
});

it('documents density presets', () => {
  expect(rowDensityHeights).toEqual({
    compact: 28,
    standard: 36,
    comfortable: 44,
  });
  const h = createRowHeights({ rows, density: 'comfortable' });
  expect(h.getTotalHeight()).toBe(200 * 44);
  expect(h.getHeaderHeight()).toBe(44);
  const own = createRowHeights({ rows, density: 'compact', rowHeight: 50 });
  expect(own.getBaseRowHeight()).toBe(50);
});

it('falls back with a warning for invalid values and throws', () => {
  const warn = vi.fn();
  const h = createRowHeights({
    rows: rows.slice(0, 4),
    rowHeight: 30,
    onWarning: warn,
    getRowHeight: (_r, i) => {
      if (i === 0) return Number.NaN;
      if (i === 1) return 0;
      if (i === 2) throw new Error('boom');
      return 90;
    },
  });
  expect([0, 1, 2, 3].map((i) => h.getRowHeight(i))).toEqual([30, 30, 30, 90]);
  expect(warn).toHaveBeenCalledTimes(3);
});

it('handles rows taller than the viewport and finds rows by offset', () => {
  const h = createRowHeights({
    rows: rows.slice(0, 3),
    viewportHeight: 100,
    getRowHeight: (_r, i) => (i === 1 ? 500 : 40),
  });
  expect(h.getRowIndexAtOffset(39)).toBe(0);
  expect(h.getRowIndexAtOffset(40)).toBe(1);
  expect(h.getRowIndexAtOffset(539)).toBe(1);
  expect(h.getRowIndexAtOffset(540)).toBe(2);
  h.setScrollTop(100);
  expect(h.getVisibleRange()).toEqual({ start: 1, end: 2 });
  expect(h.getVisibleRange(1)).toEqual({ start: 0, end: 3 });
});

it('preserves the anchor row on a density change and reports changes', () => {
  const events: RowHeightChange[] = [];
  const h = createRowHeights({
    rows,
    viewportHeight: 360,
    onRowHeightChange: (e) => events.push(e),
  });
  h.setScrollTop(36 * 100);
  expect(h.getRowIndexAtOffset(h.getScrollTop())).toBe(100);
  h.setDensity('comfortable');
  expect(h.getRowIndexAtOffset(h.getScrollTop())).toBe(100);
  expect(h.getScrollTop()).toBe(44 * 100);
  expect(events).toHaveLength(200);
  expect(events[0]).toEqual({ index: 0, previous: 36, next: 44 });
  events.length = 0;
  h.setDensity('comfortable');
  expect(events).toHaveLength(0);
});

it('virtualizes a window and validates options', () => {
  const h = createRowHeights({ rows, viewportHeight: 360 });
  expect(h.getVisibleRange()).toEqual({ start: 0, end: 10 });
  expect(
    createRowHeights({ rows: [], viewportHeight: 100 }).getVisibleRange(),
  ).toEqual({ start: 0, end: 0 });
  expect(() => createRowHeights({ rows, rowHeight: 0 })).toThrow(
    GridConfigError,
  );
  expect(() => createRowHeights({ rows, density: 'huge' as never })).toThrow(
    GridConfigError,
  );
  expect(() => h.getRowHeight(500)).toThrow(GridConfigError);
  h.setGetRowHeight(featured);
  expect(h.getTotalHeight()).toBe(40 * 72 + 160 * 36);
});
