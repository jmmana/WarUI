import { describe, expect, it, vi } from 'vitest';
import {
  buildOffsets,
  computeRenderedColRange,
  createColVirtualizer,
  firstVisibleColumn,
  lastVisibleColumn,
  MIN_COLUMN_WIDTH,
} from './column-virtualization.js';
import { GridConfigError, GridDisposedError } from './create-grid.js';

// ── buildOffsets ────────────────────────────────────────────────────────────

describe('buildOffsets', () => {
  it('returns an empty array for zero columns', () => {
    expect(buildOffsets([])).toEqual([]);
  });

  it('computes prefix sums correctly', () => {
    expect(buildOffsets([100, 200, 150])).toEqual([0, 100, 300]);
  });

  it('handles uniform widths', () => {
    expect(buildOffsets([50, 50, 50, 50])).toEqual([0, 50, 100, 150]);
  });
});

// ── firstVisibleColumn ──────────────────────────────────────────────────────

describe('firstVisibleColumn', () => {
  const offsets = [0, 100, 200, 300, 400];
  const widths = [100, 100, 100, 100, 100];

  it('returns 0 when scrollLeft is 0', () => {
    expect(firstVisibleColumn(offsets, widths, 0)).toBe(0);
  });

  it('returns the column where scrollLeft lands mid-column', () => {
    // scrollLeft=150 → col 1 ends at 200, so col 1 is still visible
    expect(firstVisibleColumn(offsets, widths, 150)).toBe(1);
  });

  it('returns the column right after a full-width scroll', () => {
    // scrollLeft=200 → col 1 ends exactly at 200, so col 2 starts
    expect(firstVisibleColumn(offsets, widths, 200)).toBe(2);
  });

  it('returns the last column index when scrolled to end', () => {
    // scrollLeft=399 → col 3 (offset 300, width 100, right edge=400 > 399): visible
    // col 4 is at offset 400, right edge=500. With scrollLeft=399 col 3 is the last
    // column whose left edge is in view.
    expect(firstVisibleColumn(offsets, widths, 399)).toBe(3);
  });

  it('returns 0 for an empty array', () => {
    expect(firstVisibleColumn([], [], 100)).toBe(0);
  });
});

// ── lastVisibleColumn ───────────────────────────────────────────────────────

describe('lastVisibleColumn', () => {
  const offsets = [0, 100, 200, 300, 400];

  it('returns count when viewport covers all', () => {
    expect(lastVisibleColumn(offsets, 0, 500)).toBe(5);
  });

  it('returns 1 for a narrow viewport at scrollLeft 0', () => {
    expect(lastVisibleColumn(offsets, 0, 50)).toBe(1);
  });

  it('returns the right edge column', () => {
    expect(lastVisibleColumn(offsets, 100, 150)).toBe(3);
  });
});

// ── computeRenderedColRange ─────────────────────────────────────────────────

describe('computeRenderedColRange', () => {
  const cols = [100, 200, 150, 120, 80];
  const offsets = buildOffsets(cols);

  it('returns empty when there are no columns', () => {
    expect(computeRenderedColRange({ offsets: [], widths: [], viewportWidth: 500, scrollLeft: 0 }))
      .toEqual({ start: 0, end: 0 });
  });

  it('returns empty when viewport width is 0', () => {
    expect(computeRenderedColRange({ offsets, widths: cols, viewportWidth: 0, scrollLeft: 0 }))
      .toEqual({ start: 0, end: 0 });
  });

  it('returns all columns when total width <= viewportWidth', () => {
    const total = cols.reduce((a, b) => a + b, 0); // 650
    expect(
      computeRenderedColRange({ offsets, widths: cols, viewportWidth: total + 100, scrollLeft: 0 }),
    ).toEqual({ start: 0, end: 5 });
  });

  it('renders only visible columns at scrollLeft 0', () => {
    // viewport=200 → cols 0 (100) + col 1 starts at 100, partially visible
    const range = computeRenderedColRange({
      offsets,
      widths: cols,
      viewportWidth: 150,
      scrollLeft: 0,
    });
    expect(range.start).toBe(0);
    expect(range.end).toBeLessThanOrEqual(2);
    expect(range.end).toBeGreaterThanOrEqual(1);
  });

  it('applies overscan on both sides', () => {
    // scrolled to col 2 (offset 300), viewport 150, overscan 1
    const range = computeRenderedColRange({
      offsets,
      widths: cols,
      viewportWidth: 150,
      scrollLeft: 300,
      overscanColumns: 1,
    });
    expect(range.start).toBeLessThan(2);
    expect(range.end).toBeGreaterThan(3);
  });

  it('never renders indices outside [0, columnCount)', () => {
    const range = computeRenderedColRange({
      offsets,
      widths: cols,
      viewportWidth: 100,
      scrollLeft: 650,
      overscanColumns: 10,
    });
    expect(range.start).toBeGreaterThanOrEqual(0);
    expect(range.end).toBeLessThanOrEqual(cols.length);
  });

  it('clamps scrollLeft to max scrollable extent', () => {
    const r1 = computeRenderedColRange({ offsets, widths: cols, viewportWidth: 100, scrollLeft: 999 });
    const r2 = computeRenderedColRange({ offsets, widths: cols, viewportWidth: 100, scrollLeft: 550 });
    expect(r1).toEqual(r2);
  });
});

// ── createColVirtualizer ────────────────────────────────────────────────────

describe('createColVirtualizer', () => {
  const cols4 = [
    { width: 100 },
    { width: 200 },
    { width: 150 },
    { width: 120 },
  ];

  it('returns a range covering all columns when viewport is wider than total', () => {
    const v = createColVirtualizer({ columns: cols4, viewportWidth: 1000 });
    const { start, end } = v.getRenderedColumnRange();
    expect(start).toBe(0);
    expect(end).toBe(4);
    v.dispose();
  });

  it('computes offsets and total width correctly', () => {
    const v = createColVirtualizer({ columns: cols4 });
    expect(v.getColumnOffset(0)).toBe(0);
    expect(v.getColumnOffset(1)).toBe(100);
    expect(v.getColumnOffset(2)).toBe(300);
    expect(v.getColumnOffset(3)).toBe(450);
    expect(v.getTotalWidth()).toBe(570);
    v.dispose();
  });

  it('virtualizes columns once a viewport is set', () => {
    const v = createColVirtualizer({ columns: cols4, viewportWidth: 150, scrollLeft: 0 });
    const { start, end } = v.getRenderedColumnRange();
    expect(start).toBe(0);
    expect(end).toBeLessThan(4);
    v.dispose();
  });

  it('updates the range when scrollLeft changes', () => {
    const v = createColVirtualizer({ columns: cols4, viewportWidth: 150, scrollLeft: 0 });
    const before = v.getRenderedColumnRange();
    v.setScrollLeft(400);
    const after = v.getRenderedColumnRange();
    expect(after.start).toBeGreaterThan(before.start);
    v.dispose();
  });

  it('fires onRenderedRangeChange only when the range changes', () => {
    const cb = vi.fn();
    const v = createColVirtualizer({
      columns: cols4,
      viewportWidth: 150,
      scrollLeft: 0,
      onRenderedRangeChange: cb,
    });
    v.setScrollLeft(1); // likely same range
    v.setScrollLeft(400); // different range
    expect(cb).toHaveBeenCalledTimes(1);
    v.dispose();
  });

  it('renders all columns when columnVirtualization is off', () => {
    const v = createColVirtualizer({
      columns: cols4,
      viewportWidth: 100,
      scrollLeft: 0,
      columnVirtualization: false,
    });
    expect(v.getRenderedColumnRange()).toEqual({ start: 0, end: 4 });
    v.dispose();
  });

  it('toggles virtualization on and off at runtime', () => {
    const v = createColVirtualizer({ columns: cols4, viewportWidth: 100, scrollLeft: 0 });
    const on = v.getRenderedColumnRange();
    v.setColumnVirtualization(false);
    expect(v.getRenderedColumnRange()).toEqual({ start: 0, end: 4 });
    v.setColumnVirtualization(true);
    expect(v.getRenderedColumnRange()).toEqual(on);
    v.dispose();
  });

  it('updates widths and offsets when setColumns is called', () => {
    const v = createColVirtualizer({ columns: [{ width: 100 }] });
    expect(v.getTotalWidth()).toBe(100);
    v.setColumns([{ width: 200 }, { width: 300 }]);
    expect(v.getTotalWidth()).toBe(500);
    expect(v.getColumnOffset(1)).toBe(200);
    v.dispose();
  });

  it('uses defaultColumnWidth for columns without a width', () => {
    const v = createColVirtualizer({ columns: [{}], defaultColumnWidth: 80 });
    expect(v.getColumnWidth(0)).toBe(80);
    v.dispose();
  });

  it('enforces MIN_COLUMN_WIDTH for zero-width declarations', () => {
    const v = createColVirtualizer({ columns: [{ width: 0 }, { width: -1 }] });
    expect(v.getColumnWidth(0)).toBe(MIN_COLUMN_WIDTH);
    expect(v.getColumnWidth(1)).toBe(MIN_COLUMN_WIDTH);
    v.dispose();
  });

  it('removes an onRenderedRangeChange listener via the returned unsubscribe', () => {
    const cb = vi.fn();
    const v = createColVirtualizer({ columns: cols4, viewportWidth: 100, scrollLeft: 0 });
    const off = v.onRenderedRangeChange(cb);
    off();
    v.setScrollLeft(400);
    expect(cb).not.toHaveBeenCalled();
    v.dispose();
  });

  it('throws GridDisposedError after dispose', () => {
    const v = createColVirtualizer({ columns: cols4 });
    v.dispose();
    expect(() => v.getRenderedColumnRange()).toThrow(GridDisposedError);
    expect(() => v.setScrollLeft(0)).toThrow(GridDisposedError);
  });

  it('handles 0 columns without throwing', () => {
    const v = createColVirtualizer({ columns: [], viewportWidth: 500, scrollLeft: 0 });
    expect(v.getRenderedColumnRange()).toEqual({ start: 0, end: 0 });
    expect(v.getTotalWidth()).toBe(0);
    v.dispose();
  });

  it('throws GridConfigError for negative viewportWidth', () => {
    expect(() =>
      createColVirtualizer({ columns: cols4, viewportWidth: -1 }),
    ).toThrow(GridConfigError);
  });

  it('applies overscanColumns beyond viewport edges', () => {
    // 10 columns, each 100px. viewport 100, scrollLeft 400 → col 4 visible.
    // overscan 2 → should include cols 2..6
    const tenCols = Array.from({ length: 10 }, () => ({ width: 100 }));
    const v = createColVirtualizer({
      columns: tenCols,
      viewportWidth: 100,
      scrollLeft: 400,
      overscanColumns: 2,
    });
    const { start, end } = v.getRenderedColumnRange();
    expect(start).toBeLessThanOrEqual(2);
    expect(end).toBeGreaterThanOrEqual(7);
    v.dispose();
  });

  // Header/body alignment: getColumnOffset(i) must be pixel-exact.
  it('offsets match left edges for mixed-width columns (alignment invariant)', () => {
    const widths = [60, 240, 100, 180, 80];
    const v = createColVirtualizer({
      columns: widths.map((width) => ({ width })),
      viewportWidth: 300,
      scrollLeft: 60,
    });
    let cumulative = 0;
    for (let i = 0; i < widths.length; i++) {
      expect(v.getColumnOffset(i)).toBe(cumulative);
      cumulative += widths[i]!;
    }
    v.dispose();
  });
});
