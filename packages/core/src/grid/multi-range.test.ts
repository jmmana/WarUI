import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createMultiRangeSelection } from './multi-range.js';

const make = (
  options: Parameters<typeof createMultiRangeSelection>[1] = {},
) => {
  const rows = Array.from({ length: 10 }, (_, i) => ({ a: i, b: i, c: i }));
  const grid = createGrid({
    rows,
    batching: 'sync',
    columns: [
      { id: 'a', field: 'a' },
      { id: 'b', field: 'b' },
      { id: 'c', field: 'c' },
    ],
  });
  return createMultiRangeSelection(grid, options);
};

describe('multi range selection', () => {
  it('keeps ranges in creation order', () => {
    const s = make({ platform: 'other' });
    s.pointerDown({ rowIndex: 0, columnIndex: 0 });
    s.pointerMove({ rowIndex: 1, columnIndex: 1 });
    s.pointerUp();
    s.pointerDown({ rowIndex: 5, columnIndex: 2 }, { ctrlKey: true });
    s.pointerUp();
    expect(s.getSelectedRanges()).toEqual([
      { startRow: 0, endRow: 1, startColumn: 0, endColumn: 1 },
      { startRow: 5, endRow: 5, startColumn: 2, endColumn: 2 },
    ]);
  });

  it('replaces on a plain press and when multiple is false', () => {
    const s = make({ platform: 'other', rangeSelection: { multiple: false } });
    s.pointerDown({ rowIndex: 0, columnIndex: 0 });
    s.pointerUp();
    s.pointerDown({ rowIndex: 2, columnIndex: 1 }, { ctrlKey: true });
    s.pointerUp();
    expect(s.getSelectedRanges()).toHaveLength(1);
    expect(s.getSelectedRanges()[0]?.startRow).toBe(2);
  });

  it('drops the oldest range beyond maxRanges and warns', () => {
    const onRangeWarning = vi.fn();
    const s = make({
      platform: 'other',
      rangeSelection: { maxRanges: 2 },
      onRangeWarning,
    });
    for (const r of [0, 1, 2]) {
      s.pointerDown({ rowIndex: r, columnIndex: 0 }, { ctrlKey: true });
      s.pointerUp();
    }
    expect(s.getSelectedRanges().map((r) => r.startRow)).toEqual([1, 2]);
    expect(onRangeWarning).toHaveBeenCalledTimes(1);
    expect(onRangeWarning).toHaveBeenCalledWith(
      expect.objectContaining({
        dropped: expect.objectContaining({ startRow: 0 }) as unknown,
      }),
    );
  });

  it('keeps identical and contained ranges and counts overlap', () => {
    const s = make();
    const big = { startRow: 0, endRow: 4, startColumn: 0, endColumn: 2 };
    s.addRange(big);
    s.addRange(big);
    s.addRange({ startRow: 1, endRow: 2, startColumn: 1, endColumn: 1 });
    expect(s.getSelectedRanges()).toHaveLength(3);
    expect(s.getOverlapCount(1, 1)).toBe(3);
    expect(s.getOverlapCount(4, 0)).toBe(2);
    expect(s.getOverlapCount(9, 0)).toBe(0);
  });

  it('ctrl-click on a selected cell starts a new range', () => {
    const s = make({ platform: 'other' });
    s.addRange({ startRow: 0, endRow: 3, startColumn: 0, endColumn: 0 });
    s.pointerDown({ rowIndex: 1, columnIndex: 0 }, { ctrlKey: true });
    s.pointerUp();
    expect(s.getSelectedRanges()).toHaveLength(2);
    expect(s.isCellSelected(0, 0)).toBe(true);
  });

  it('toggles add mode with Shift+F8 and announces', () => {
    const onAnnounce = vi.fn();
    const s = make({ onAnnounce });
    expect(s.handleKey({ key: 'F8' })).toBe(false);
    expect(s.handleKey({ key: 'F8', shiftKey: true })).toBe(true);
    expect(s.isAddMode()).toBe(true);
    expect(onAnnounce).toHaveBeenLastCalledWith('Add mode on');
    s.pointerDown({ rowIndex: 0, columnIndex: 0 });
    s.pointerUp();
    s.pointerDown({ rowIndex: 3, columnIndex: 1 });
    s.pointerUp();
    expect(s.getSelectedRanges()).toHaveLength(2);
    expect(onAnnounce).toHaveBeenLastCalledWith('2 ranges selected');
    s.handleKey({ key: 'F8', shiftKey: true });
    expect(onAnnounce).toHaveBeenLastCalledWith('Add mode off');
  });

  it('announces a single range and validates input', () => {
    const s = make();
    s.addRange({ startRow: 0, endRow: 0, startColumn: 0, endColumn: 0 });
    expect(s.getAnnouncement()).toBe('1 range selected');
    expect(() => s.setMaxRanges(0)).toThrow();
    expect(() => s.pointerDown({ rowIndex: 99, columnIndex: 0 })).toThrow();
  });

  it('does nothing while disabled', () => {
    const s = make({ rangeSelection: { enabled: false } });
    s.pointerDown({ rowIndex: 0, columnIndex: 0 });
    expect(s.getSelectedRanges()).toEqual([]);
  });
});
