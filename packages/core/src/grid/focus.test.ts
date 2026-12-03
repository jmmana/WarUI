import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; price: number };
const rows: Row[] = [
  { id: 1, price: 3 },
  { id: 2, price: 2 },
  { id: 3, price: 1 },
];
const make = (focusRestoreOnRefresh?: boolean) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'price', field: 'price' },
    ],
    getRowId: (row) => row.id,
    ...(focusRestoreOnRefresh !== undefined && { focusRestoreOnRefresh }),
  });

it('keys focus by row and column id and emits focus:changed', () => {
  const api = make();
  const listener = vi.fn();
  api.on('focus:changed', listener);
  expect(api.getFocusedCell()).toBeUndefined();
  api.setFocusedCell({ rowId: '2', columnId: 'price' });
  expect(api.getFocusedCell()).toEqual({ rowId: '2', columnId: 'price' });
  expect(listener).toHaveBeenCalledWith({
    previous: undefined,
    next: { rowId: '2', columnId: 'price' },
  });
  api.setFocusedCell({ rowId: '2', columnId: 'price' });
  expect(listener).toHaveBeenCalledOnce();
  api.setFocusedCell(undefined);
  expect(api.getFocusedCell()).toBeUndefined();
  expect(listener).toHaveBeenCalledTimes(2);
  api.setFocusedCell(undefined);
  expect(listener).toHaveBeenCalledTimes(2);
  expect(() => api.setFocusedCell({ rowId: 'x', columnId: 'id' })).toThrow(
    GridConfigError,
  );
});

it('keeps the logical cell through sort and refresh', () => {
  const api = make();
  api.setFocusedCell({ rowId: '1', columnId: 'id' });
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  expect(api.getFocusedCell()).toEqual({ rowId: '1', columnId: 'id' });
  api.setRows(rows.map((row) => ({ ...row })));
  expect(api.getFocusedCell()).toEqual({ rowId: '1', columnId: 'id' });
});

it('clears focus when the row is removed and restore is off', () => {
  const api = make();
  const listener = vi.fn();
  api.setFocusedCell({ rowId: '2', columnId: 'id' });
  api.on('focus:changed', listener);
  api.setRows([rows[0]!, rows[2]!]);
  expect(api.getFocusedCell()).toBeUndefined();
  expect(listener).toHaveBeenCalledWith({
    previous: { rowId: '2', columnId: 'id' },
    next: undefined,
  });
});

it('moves focus to the next row, or the previous at the end', () => {
  const api = make(true);
  api.setFocusedCell({ rowId: '2', columnId: 'price' });
  api.setRows([rows[0]!, rows[2]!]);
  expect(api.getFocusedCell()).toEqual({ rowId: '3', columnId: 'price' });
  api.setRows([rows[0]!]);
  expect(api.getFocusedCell()).toEqual({ rowId: '1', columnId: 'price' });
  api.setRows([]);
  expect(api.getFocusedCell()).toBeUndefined();
});

it('focusGrid picks the first visible cell and keeps an existing position', () => {
  const api = make();
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  expect(api.focusGrid()).toEqual({ rowId: '3', columnId: 'id' });
  api.setFocusedCell({ rowId: '1', columnId: 'price' });
  expect(api.focusGrid()).toEqual({ rowId: '1', columnId: 'price' });
  expect(make().focusGrid()).toEqual({ rowId: '1', columnId: 'id' });
});
