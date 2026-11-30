import { expect, test } from 'vitest';
import { createVirtualizer, VirtualAxis } from './index.js';

test('computes independent row and column ranges for a million-row grid', () => {
  const grid = createVirtualizer(
    { count: 1_000_000, estimate: 24, overscan: 24 },
    { count: 50, estimate: 100, overscan: 100 },
  );
  const height = 240;
  const viewport = {
    top: grid.rows.toPhysical(2401, height),
    left: 500,
    height,
    width: 300,
  };

  expect(grid.visibleRange(viewport)).toEqual({
    rows: {
      pinnedStart: { start: 0, end: 0 },
      visible: { start: 99, end: 112 },
      pinnedEnd: { start: 1_000_000, end: 1_000_000 },
    },
    columns: {
      pinnedStart: { start: 0, end: 0 },
      visible: { start: 4, end: 9 },
      pinnedEnd: { start: 50, end: 50 },
    },
  });
  expect(grid.rows.measurementSlots).toBe(0);
  const anchored = grid.rows.measure(0, 48, viewport.top, height);
  expect(grid.rows.measurementSlots).toBe(2_000_001);
  expect(grid.rows.visibleRange(anchored, height).visible).toEqual({
    start: 99,
    end: 112,
  });
});

test('reserves pinned start and end space without duplicating items', () => {
  const axis = new VirtualAxis({
    count: 10,
    estimate: 20,
    pinnedStart: 1,
    pinnedEnd: 2,
    overscan: 200,
  });
  expect(axis.visibleRange(0, 100)).toEqual({
    pinnedStart: { start: 0, end: 1 },
    visible: { start: 1, end: 8 },
    pinnedEnd: { start: 8, end: 10 },
  });
  expect(axis.visibleRange(0, 60).visible).toEqual({ start: 1, end: 1 });
  expect(axis.scrollToIndex(9, 'start', 10, 100)).toBe(10);
});

test('keeps the item and its within-item offset anchored when sizes change', () => {
  const axis = new VirtualAxis({ count: 20, estimate: 20, pinnedStart: 1 });
  expect(axis.measure(0, 25, 65, 100)).toBe(65);
  expect(axis.measure(2, 35, 65, 100)).toBe(80);
  expect(axis.measure(2, 25, 80, 100)).toBe(70);
  expect(axis.offset(4)).toBe(90);
  expect(axis.visibleRange(70, 100).visible.start).toBe(4);
});

test('aligns items at the viewport edges and leaves fully visible items in place', () => {
  const axis = new VirtualAxis({ count: 20, estimate: 20 });
  expect(axis.scrollToIndex(10, 'start', 0, 100)).toBe(200);
  expect(axis.scrollToIndex(10, 'center', 0, 100)).toBe(160);
  expect(axis.scrollToIndex(10, 'end', 0, 100)).toBe(120);
  expect(axis.scrollToIndex(10, 'nearest', 150, 100)).toBe(150);
  expect(axis.scrollToIndex(10, 'nearest', 0, 100)).toBe(120);
});

test('maps large logical extents to a capped physical browser scroll range', () => {
  const axis = new VirtualAxis({ count: 1_000_000, estimate: 30 });
  const viewport = 300;
  expect(axis.totalSize).toBe(30_000_000);
  expect(axis.scrollSize(viewport)).toBe(16_000_000);
  expect(axis.toLogical(15_999_700, viewport)).toBe(29_999_700);
  expect(axis.toPhysical(29_999_700, viewport)).toBe(15_999_700);
  expect(
    axis.toLogical(axis.toPhysical(15_000_000, viewport), viewport),
  ).toBeCloseTo(15_000_000);
  expect(axis.visibleRange(15_999_700, viewport).visible).toEqual({
    start: 999_990,
    end: 1_000_000,
  });
});

test('handles empty and non-scrolling viewports', () => {
  const empty = new VirtualAxis({ count: 0, estimate: 20 });
  expect(empty.visibleRange(0, 50).visible).toEqual({ start: 0, end: 0 });
  const axis = new VirtualAxis({ count: 2, estimate: 20 });
  expect(axis.visibleRange(25, 50).visible).toEqual({ start: 0, end: 2 });
});
