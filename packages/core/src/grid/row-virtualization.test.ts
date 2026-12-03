import { expect, it, vi } from 'vitest';
import { GridConfigError, GridDisposedError } from './create-grid.js';
import {
  computeRenderedRowRange,
  createRowVirtualizer,
} from './row-virtualization.js';

const base = {
  rowCount: 1000,
  rowHeight: 32,
  viewportHeight: 320,
  overscanRows: 3,
};

it('computes the range at the top, middle and bottom', () => {
  expect(computeRenderedRowRange({ ...base, scrollTop: 0 })).toEqual({
    start: 0,
    end: 13,
  });
  expect(computeRenderedRowRange({ ...base, scrollTop: 3200 })).toEqual({
    start: 97,
    end: 113,
  });
  expect(computeRenderedRowRange({ ...base, scrollTop: 31680 })).toEqual({
    start: 987,
    end: 1000,
  });
  expect(computeRenderedRowRange({ ...base, scrollTop: 1e9 })).toEqual({
    start: 987,
    end: 1000,
  });
});

it('keeps the rendered count within the bound for any offset', () => {
  const bound = Math.ceil(320 / 32) + 2 * 3 + 1;
  for (const scrollTop of [0, 1, 15.5, 3215.5, 3231, 9999.9, 31680]) {
    const { start, end } = computeRenderedRowRange({ ...base, scrollTop });
    expect(end - start).toBeLessThanOrEqual(bound);
  }
});

it('starts the visible rows at floor(scrollTop / rowHeight)', () => {
  const { start } = computeRenderedRowRange({
    ...base,
    overscanRows: 0,
    scrollTop: 3215.5,
  });
  expect(start).toBe(Math.floor(3215.5 / 32));
});

it('renders nothing for zero rows or a zero-height viewport', () => {
  expect(
    computeRenderedRowRange({ ...base, rowCount: 0, scrollTop: 0 }),
  ).toEqual({ start: 0, end: 0 });
  expect(
    computeRenderedRowRange({ ...base, viewportHeight: 0, scrollTop: 0 }),
  ).toEqual({ start: 0, end: 0 });
  const empty = createRowVirtualizer({ rowCount: 0, viewportHeight: 100 });
  expect(empty.getTotalHeight()).toBe(0);
});

it('reports total height and notifies only on actual range changes', () => {
  const listener = vi.fn();
  const v = createRowVirtualizer({
    rowCount: 1000,
    rowHeight: 32,
    viewportHeight: 320,
    onRenderedRangeChange: listener,
  });
  expect(v.getTotalHeight()).toBe(32000);
  v.setScrollTop(0);
  expect(listener).not.toHaveBeenCalled();
  v.setScrollTop(64);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenLastCalledWith({ start: 0, end: 15 });
  v.setScrollTop(63);
  expect(listener).toHaveBeenCalledTimes(1);
});

it('recomputes layout when the row height changes at runtime', () => {
  const v = createRowVirtualizer({
    rowCount: 1000,
    rowHeight: 32,
    viewportHeight: 320,
  });
  const listener = vi.fn();
  const off = v.onRenderedRangeChange(listener);
  v.setRowHeight(48);
  expect(v.getTotalHeight()).toBe(48000);
  expect(v.getRenderedRowRange()).toEqual({ start: 0, end: 10 });
  expect(listener).toHaveBeenCalledOnce();
  off();
  v.setRowHeight(24);
  expect(listener).toHaveBeenCalledOnce();
});

it('renders every row when virtualization is off', () => {
  const v = createRowVirtualizer({
    rowCount: 200,
    viewportHeight: 320,
    rowVirtualization: false,
  });
  expect(v.getRenderedRowRange()).toEqual({ start: 0, end: 200 });
  v.setRowVirtualization(true);
  expect(v.getRenderedRowRange().end).toBe(13);
  v.setRowCount(0);
  expect(v.getRenderedRowRange()).toEqual({ start: 0, end: 0 });
});

it('validates input and rejects use after disposal', () => {
  expect(() => createRowVirtualizer({ rowCount: -1 })).toThrow(GridConfigError);
  expect(() => createRowVirtualizer({ rowCount: 1, rowHeight: 0 })).toThrow(
    'rowHeight',
  );
  const v = createRowVirtualizer({ rowCount: 10, viewportHeight: 100 });
  expect(() => v.setViewportHeight(-1)).toThrow(GridConfigError);
  v.dispose();
  expect(() => v.getRenderedRowRange()).toThrow(GridDisposedError);
});
