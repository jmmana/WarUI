import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createFocusModel } from './focus-model.js';

type Row = { id: number; a: number; b: number };
const rows: Row[] = [1, 2, 3, 4, 5].map((id) => ({ id, a: id, b: id }));
const make = (data: Row[] = rows) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [
      { id: 'a', field: 'a' },
      { id: 'b', field: 'b' },
    ],
    getRowId: (row) => row.id,
  });
const getRowId = (row: Row) => row.id;

it('has exactly one tab stop in roving mode', () => {
  const api = make();
  const model = createFocusModel(api, { getRowId });
  const zeros: string[] = [];
  for (const row of rows)
    for (const col of ['a', 'b'])
      if (model.getTabIndex(String(row.id), col) === 0)
        zeros.push(`${row.id}${col}`);
  expect(zeros).toEqual(['1a']);
  expect(model.getContainerTabIndex()).toBeUndefined();
});

it('moves the tab stop with focus and reports changes', () => {
  const api = make();
  const onFocusedCellChange = vi.fn();
  const model = createFocusModel(api, { getRowId, onFocusedCellChange });
  model.focusCell('3', 'b');
  expect(model.getTabIndex('3', 'b')).toBe(0);
  expect(model.getTabIndex('1', 'a')).toBe(-1);
  expect(onFocusedCellChange).toHaveBeenCalledWith({
    previous: undefined,
    next: { rowId: '3', columnId: 'b' },
  });
});

it('uses the container and aria-activedescendant in active-descendant mode', () => {
  const api = make();
  const model = createFocusModel(api, {
    getRowId,
    focusModel: 'active-descendant',
  });
  expect(model.getContainerTabIndex()).toBe(0);
  expect(model.getTabIndex('1', 'a')).toBe(-1);
  expect(model.getActiveDescendantId()).toBeUndefined();
  model.enter();
  expect(model.getActiveDescendantId()).toBe(model.getCellId('1', 'a'));
  model.focusCell('2', 'b');
  expect(model.getActiveDescendantId()).toBe('war-grid-cell-1-1');
});

it('restores the last focused cell on re-entry', () => {
  const api = make();
  const model = createFocusModel(api, { getRowId });
  model.focusCell('4', 'b');
  api.setFocusedCell(undefined);
  expect(model.getTabStop()).toEqual({ rowId: '4', columnId: 'b' });
  expect(model.enter()).toEqual({ rowId: '4', columnId: 'b' });
  expect(api.getFocusedCell()).toEqual({ rowId: '4', columnId: 'b' });
});

it('falls back to the nearest cell when the focused row disappears', () => {
  const api = make();
  const model = createFocusModel(api, { getRowId });
  model.focusCell('3', 'b');
  api.setRows(rows.filter((r) => r.id !== 3));
  expect(model.getTabStop()).toEqual({ rowId: '4', columnId: 'b' });
  api.setRows([rows[0] as Row]);
  expect(model.getTabStop()).toEqual({ rowId: '1', columnId: 'b' });
});

it('reports an empty grid and has no tab stop', () => {
  const model = createFocusModel(make([]), { getRowId });
  expect(model.isEmpty()).toBe(true);
  expect(model.getTabStop()).toBeUndefined();
  expect(model.enter()).toBeUndefined();
});

it('resolves the initial focus target', () => {
  const api = make();
  api.setSelection(['4']);
  const selected = createFocusModel(api, {
    getRowId,
    initialFocus: 'selected-row',
  });
  expect(selected.getTabStop()).toEqual({ rowId: '4', columnId: 'a' });
  const first = createFocusModel(api, { getRowId });
  expect(first.getTabStop()).toEqual({ rowId: '1', columnId: 'a' });
});

it('validates options', () => {
  const api = make();
  expect(() =>
    createFocusModel(api, { focusModel: 'x' as unknown as 'roving-tabindex' }),
  ).toThrow(GridConfigError);
  expect(() =>
    createFocusModel(api, { initialFocus: 'x' as unknown as 'first-cell' }),
  ).toThrow(GridConfigError);
  const model = createFocusModel(api);
  expect(() =>
    model.setFocusModel('x' as unknown as 'roving-tabindex'),
  ).toThrow(GridConfigError);
});
