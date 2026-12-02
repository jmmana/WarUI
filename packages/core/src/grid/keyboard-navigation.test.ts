import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createKeyboardNavigation,
  type KeyboardNavigationOptions,
} from './keyboard-navigation.js';

type Row = { id: number };
const make = (n = 5, options: KeyboardNavigationOptions = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: Array.from({ length: n }, (_, id) => ({ id })),
    columns: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
    getRowId: (r) => r.id,
  });
  return { api, nav: createKeyboardNavigation(api, options) };
};
const at = (nav: ReturnType<typeof make>['nav']) => {
  const c = nav.getFocusedCell();
  return c && [c.rowIndex, c.columnIndex];
};

it('has exactly one tab stop', () => {
  const { nav } = make();
  let zeros = 0;
  for (let r = -1; r < 5; r++)
    for (let c = 0; c < 4; c++) if (nav.getTabIndex(r, c) === 0) zeros++;
  expect(zeros).toBe(1);
  expect(nav.getTabStop()).toEqual({ rowIndex: 0, columnIndex: 0 });
});

it('moves with arrows and stops at edges', () => {
  const { nav } = make();
  nav.enter();
  expect(nav.handleKey({ key: 'ArrowUp' })).toBe(true);
  expect(at(nav)).toEqual([-1, 0]);
  nav.handleKey({ key: 'ArrowUp' });
  expect(at(nav)).toEqual([-1, 0]);
  nav.handleKey({ key: 'ArrowLeft' });
  expect(at(nav)).toEqual([-1, 0]);
  nav.handleKey({ key: 'ArrowDown' });
  nav.handleKey({ key: 'ArrowRight' });
  expect(at(nav)).toEqual([0, 1]);
  expect(nav.handleKey({ key: 'x' })).toBe(false);
  expect(nav.handleKey({ key: 'ArrowDown', ctrlKey: true })).toBe(false);
});

it('wraps when enabled', () => {
  const { nav } = make(3, { wrapNavigation: true });
  nav.focusCell(0, 3);
  nav.handleKey({ key: 'ArrowRight' });
  expect(at(nav)).toEqual([1, 0]);
  nav.focusCell(2, 3);
  nav.handleKey({ key: 'ArrowDown' });
  expect(at(nav)).toEqual([-1, 3]);
  nav.handleKey({ key: 'ArrowUp' });
  expect(at(nav)).toEqual([2, 3]);
});

it('handles Home, End, Ctrl+Home, Ctrl+End and paging', () => {
  const { nav } = make(30, { pageSize: 4 });
  nav.focusCell(5, 2);
  nav.handleKey({ key: 'Home' });
  expect(at(nav)).toEqual([5, 0]);
  nav.handleKey({ key: 'End' });
  expect(at(nav)).toEqual([5, 3]);
  nav.handleKey({ key: 'End', ctrlKey: true });
  expect(at(nav)).toEqual([29, 3]);
  nav.handleKey({ key: 'Home', ctrlKey: true });
  expect(at(nav)).toEqual([0, 0]);
  nav.handleKey({ key: 'PageDown' });
  expect(at(nav)).toEqual([4, 0]);
  nav.handleKey({ key: 'PageUp' });
  nav.handleKey({ key: 'PageUp' });
  expect(at(nav)).toEqual([0, 0]);
  nav.setHomeEndScope('grid');
  nav.handleKey({ key: 'End' });
  expect(at(nav)).toEqual([29, 3]);
});

it('mirrors horizontal arrows in RTL', () => {
  const { nav } = make(3, { isRtl: () => true });
  nav.focusCell(0, 1);
  nav.handleKey({ key: 'ArrowRight' });
  expect(at(nav)).toEqual([0, 0]);
  nav.handleKey({ key: 'ArrowLeft' });
  expect(at(nav)).toEqual([0, 1]);
});

it('restores the remembered cell and adjusts it after data changes', () => {
  const { api, nav } = make(5);
  nav.focusCell(4, 2);
  expect(nav.enter()).toEqual({ rowIndex: 4, columnIndex: 2 });
  api.setRows([{ id: 0 }, { id: 1 }]);
  expect(nav.getTabStop()).toEqual({ rowIndex: 1, columnIndex: 2 });
  api.setRows([]);
  expect(nav.getTabStop()).toEqual({ rowIndex: -1, columnIndex: 2 });
  expect(nav.isEmpty()).toBe(true);
});

it('skips hidden columns and rows', () => {
  const { nav } = make(5, {
    isColumnHidden: (c) => c === 1,
    isRowHidden: (r) => r === 1,
  });
  nav.focusCell(0, 0);
  nav.handleKey({ key: 'ArrowRight' });
  expect(at(nav)).toEqual([0, 2]);
  nav.handleKey({ key: 'ArrowDown' });
  expect(at(nav)).toEqual([2, 2]);
  nav.focusCell(2, 1);
  expect(nav.getTabStop()).toEqual({ rowIndex: 2, columnIndex: 2 });
});

it('emits events and validates input', () => {
  const onCellFocus = vi.fn();
  const onKeyDown = vi.fn();
  const { nav } = make(5, { onCellFocus, onKeyDown });
  nav.focusCell(1, 1);
  nav.focusCell(1, 1);
  expect(onCellFocus).toHaveBeenCalledTimes(1);
  nav.handleKey({ key: 'q' });
  expect(onKeyDown).toHaveBeenCalledWith({
    key: 'q',
    handled: false,
    cell: { rowIndex: 1, columnIndex: 1 },
  });
  expect(() => nav.focusCell(9, 0)).toThrow(GridConfigError);
  expect(() => nav.setPageSize(0)).toThrow(GridConfigError);
  nav.setEnabled(false);
  expect(nav.handleKey({ key: 'ArrowDown' })).toBe(false);
});
