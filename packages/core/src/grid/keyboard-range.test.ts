import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createKeyboardRangeSelection,
  type KeyboardRangeOptions,
} from './keyboard-range.js';

type Row = { id: number; a: number; b: number | null; c: number };
const rows: Row[] = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  a: i,
  b: i === 5 ? null : i,
  c: i,
}));
const make = (options: KeyboardRangeOptions = {}, at = [1, 1]) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'a', field: 'a' },
      { id: 'b', field: 'b' },
      { id: 'c', field: 'c' },
    ],
    getRowId: (r) => r.id,
  });
  const sel = createKeyboardRangeSelection(api, {
    platform: 'other',
    announceDelayMs: 0,
    ...options,
  });
  sel.setActiveCell({
    rowIndex: at[0] as number,
    columnIndex: at[1] as number,
  });
  return sel;
};
const shift = (key: string) => ({ key, shiftKey: true });
const jumpKey = (key: string) => ({ key, shiftKey: true, ctrlKey: true });

it('keeps the anchor fixed and shrinks back past it', () => {
  const s = make();
  s.handleKey(shift('ArrowDown'));
  s.handleKey(shift('ArrowDown'));
  expect(s.getSelectedRanges()[0]).toMatchObject({ startRow: 1, endRow: 3 });
  for (let i = 0; i < 3; i++) s.handleKey(shift('ArrowUp'));
  expect(s.getSelectedRanges()[0]).toMatchObject({ startRow: 0, endRow: 1 });
  expect(s.getActiveCell()).toEqual({ rowIndex: 1, columnIndex: 1 });
  s.handleKey(shift('ArrowRight'));
  expect(s.getSelectedRanges()[0]).toMatchObject({ endColumn: 2 });
});

it('jumps to the last non-empty cell of a block, then past the gap', () => {
  const s = make();
  expect(s.handleKey(jumpKey('ArrowDown'))).toBe(true);
  expect(s.getSelectedRanges()[0]?.endRow).toBe(4);
  s.handleKey(jumpKey('ArrowDown'));
  expect(s.getSelectedRanges()[0]?.endRow).toBe(6);
  s.handleKey(jumpKey('ArrowDown'));
  expect(s.getSelectedRanges()[0]?.endRow).toBe(9);
  s.handleKey(jumpKey('ArrowDown'));
  expect(s.getSelectedRanges()[0]?.endRow).toBe(9);
  s.handleKey(jumpKey('ArrowUp'));
  expect(s.getSelectedRanges()[0]).toMatchObject({ startRow: 1, endRow: 6 });
});

it('selects all and collapses with Escape', () => {
  const s = make();
  s.handleKey({ key: 'a', ctrlKey: true });
  expect(s.getSelectedRanges()).toEqual([
    { startRow: 0, endRow: 9, startColumn: 0, endColumn: 2 },
  ]);
  s.handleKey({ key: 'A', ctrlKey: true, shiftKey: true });
  expect(s.isCellSelected(9, 2)).toBe(true);
  s.handleKey({ key: 'Escape' });
  expect(s.getSelectedRanges()).toEqual([
    { startRow: 1, endRow: 1, startColumn: 1, endColumn: 1 },
  ]);
});

it('handles Home, End and paging, clamped at the boundary', () => {
  const s = make({ pageSize: 4 });
  s.handleKey(shift('End'));
  expect(s.getSelectedRanges()[0]?.endColumn).toBe(2);
  s.handleKey(shift('Home'));
  expect(s.getSelectedRanges()[0]).toMatchObject({
    startColumn: 0,
    endColumn: 1,
  });
  s.handleKey(shift('PageDown'));
  expect(s.getSelectedRanges()[0]?.endRow).toBe(5);
  s.handleKey(shift('PageUp'));
  s.handleKey(shift('PageUp'));
  expect(s.getSelectedRanges()[0]?.startRow).toBe(0);
  const top = make({}, [0, 0]);
  top.handleKey(shift('ArrowUp'));
  expect(top.getSelectedRanges()[0]).toMatchObject({ startRow: 0, endRow: 0 });
});

it('skips hidden columns', () => {
  const s = make({ isColumnHidden: (c) => c === 1 }, [2, 0]);
  s.handleKey(shift('ArrowRight'));
  expect(s.getSelectedRanges()[0]?.endColumn).toBe(2);
  s.handleKey(jumpKey('ArrowLeft'));
  expect(s.getSelectedRanges()[0]).toMatchObject({
    startColumn: 0,
    endColumn: 0,
  });
});

it('supports remapping, platform modifiers and disabling', () => {
  const s = make({
    keymap: {
      extendSelection: { extendDown: ['Alt+J'.replace('Alt', 'Shift')] },
    },
  });
  expect(s.handleKey(shift('ArrowDown'))).toBe(false);
  expect(s.handleKey(shift('J'))).toBe(true);
  expect(s.getSelectedRanges()[0]?.endRow).toBe(2);
  const mac = make({ platform: 'mac' });
  expect(mac.getModifierLabel()).toBe('Cmd');
  expect(mac.handleKey(jumpKey('ArrowDown'))).toBe(true);
  expect(mac.getSelectedRanges()[0]?.endRow).toBe(2);
  mac.handleKey({ key: 'Escape' });
  expect(
    mac.handleKey({ key: 'ArrowDown', shiftKey: true, metaKey: true }),
  ).toBe(true);
  s.setEnabled(false);
  expect(s.handleKey(shift('ArrowDown'))).toBe(false);
  expect(() =>
    make({ keymap: { extendSelection: { collapse: ['Hyper+X'] } } }),
  ).toThrow();
});

it('ignores keys while editing and announces the range', () => {
  let editing = true;
  const announce = vi.fn();
  const change = vi.fn();
  const s = make({
    isEditing: () => editing,
    onAnnounce: announce,
    onRangeChange: change,
  });
  expect(s.handleKey(shift('ArrowDown'))).toBe(false);
  editing = false;
  s.handleKey(jumpKey('ArrowDown'));
  expect(announce).toHaveBeenLastCalledWith('B2 to B5, 4 rows selected');
  expect(s.getAnnouncement()).toBe('B2 to B5, 4 rows selected');
  expect(change).toHaveBeenCalledTimes(2);
  expect(s.getShortcuts().length).toBeGreaterThan(10);
});
