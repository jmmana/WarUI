import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  autoScrollDelta,
  createRangeSelection,
  normalizeRange,
  type RangeChange,
} from './range-selection.js';

type Row = { id: number; a: number; b: number; c: number };
const rows: Row[] = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  a: i,
  b: i,
  c: i,
}));
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'a', field: 'a' },
      { id: 'b', field: 'b' },
      { id: 'c', field: 'c' },
    ],
    getRowId: (row) => row.id,
  });
function setup(enabled = true, mode: 'cell' | 'range' = 'range') {
  const frames: (() => void)[] = [];
  const changes: RangeChange[] = [];
  const ends: RangeChange[] = [];
  const sel = createRangeSelection(make(), {
    rangeSelection: { enabled, mode },
    onRangeChange: (e) => changes.push(e),
    onRangeChangeEnd: (e) => ends.push(e),
    scheduleFrame: (cb) => frames.push(cb),
    cancelFrame: () => undefined,
  });
  return { sel, frames, changes, ends };
}
const at = (rowIndex: number, columnIndex: number) => ({
  rowIndex,
  columnIndex,
});

it('normalizes a drag in any direction into one range', () => {
  expect(normalizeRange(at(5, 2), at(1, 0))).toEqual({
    startRow: 1,
    endRow: 5,
    startColumn: 0,
    endColumn: 2,
  });
  const { sel } = setup();
  sel.pointerDown(at(5, 2));
  sel.pointerMove(at(1, 0));
  sel.pointerUp();
  expect(sel.getSelectedRanges()).toEqual([
    { startRow: 1, endRow: 5, startColumn: 0, endColumn: 2 },
  ]);
  expect(sel.getActiveCell()).toEqual(at(5, 2));
  expect(sel.isCellSelected(3, 1)).toBe(true);
  expect(sel.isCellSelected(6, 1)).toBe(false);
});

it('throttles rangeChange to one per frame and ends exactly once', () => {
  const { sel, frames, changes, ends } = setup();
  sel.pointerDown(at(0, 0));
  expect(changes).toHaveLength(1);
  sel.pointerMove(at(1, 1));
  sel.pointerMove(at(2, 2));
  sel.pointerMove(at(3, 2));
  expect(frames).toHaveLength(1);
  expect(changes).toHaveLength(1);
  frames[0]?.();
  expect(changes).toHaveLength(2);
  expect(changes[1]?.ranges[0]?.endRow).toBe(3);
  sel.pointerMove(at(4, 2));
  sel.pointerUp();
  expect(changes).toHaveLength(3);
  expect(ends).toHaveLength(1);
  sel.pointerUp();
  expect(ends).toHaveLength(1);
});

it('selects nothing while disabled and clears when disabled', () => {
  const off = setup(false);
  off.sel.pointerDown(at(0, 0));
  off.sel.pointerMove(at(2, 2));
  off.sel.pointerUp();
  expect(off.sel.getSelectedRanges()).toEqual([]);
  expect(off.changes).toHaveLength(0);
  expect(off.ends).toHaveLength(0);
  off.sel.setEnabled(true);
  off.sel.pointerDown(at(1, 1));
  off.sel.pointerUp();
  expect(off.sel.getSelectedRanges()).toHaveLength(1);
  off.sel.setEnabled(false);
  expect(off.sel.getSelectedRanges()).toEqual([]);
});

it('selects a 1x1 range on click, and in cell mode ignores drags', () => {
  const { sel } = setup(true, 'cell');
  sel.pointerDown(at(2, 1));
  sel.pointerMove(at(5, 2));
  sel.pointerUp();
  expect(sel.getSelectedRanges()).toEqual([
    { startRow: 2, endRow: 2, startColumn: 1, endColumn: 1 },
  ]);
});

it('clamps out-of-range moves, rejects bad anchors and clears', () => {
  const { sel, changes } = setup();
  expect(() => sel.pointerDown(at(99, 0))).toThrow();
  sel.pointerDown(at(0, 0));
  sel.pointerMove(at(500, 500));
  sel.pointerUp();
  expect(sel.getSelectedRanges()[0]).toMatchObject({ endRow: 19, endColumn: 2 });
  const count = changes.length;
  sel.clearRangeSelection();
  expect(sel.getSelectedRanges()).toEqual([]);
  expect(changes).toHaveLength(count + 1);
  const listener = vi.fn();
  sel.clearRangeSelection();
  expect(listener).not.toHaveBeenCalled();
});

it('computes auto-scroll within 24px of an edge only', () => {
  expect(autoScrollDelta(100, 0, 300)).toBe(0);
  expect(autoScrollDelta(24, 0, 300)).toBe(0);
  expect(autoScrollDelta(10, 0, 300)).toBeLessThan(0);
  expect(autoScrollDelta(290, 0, 300)).toBeGreaterThan(0);
  expect(autoScrollDelta(-50, 0, 300)).toBe(-20);
  expect(autoScrollDelta(400, 0, 300)).toBe(20);
  expect(Math.abs(autoScrollDelta(0, 0, 300))).toBeGreaterThan(
    Math.abs(autoScrollDelta(20, 0, 300)),
  );
});
