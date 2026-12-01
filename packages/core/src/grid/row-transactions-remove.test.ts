import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createOverlay } from './overlay.js';
import { createRowTransactions } from './row-transactions.js';

type Row = { id: number; name: string };
const rows: Row[] = [1, 2, 3, 4].map((id) => ({ id, name: `n${id}` }));
const make = (restore = false) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'name', field: 'name' }],
    getRowId: (r) => r.id,
    focusRestoreOnRefresh: restore,
  });
  const onRowsRemoved = vi.fn();
  const tx = createRowTransactions(api, {
    getRowId: (r) => r.id,
    onRowsRemoved,
  });
  return { api, tx, onRowsRemoved };
};

it('removes rows using partial objects and lists removed nodes', () => {
  const { api, tx, onRowsRemoved } = make();
  const result = tx.applyTransaction({ remove: [{ id: 3 }, { id: 1 }] });
  expect(result.remove.map((n) => [n.id, n.index])).toEqual([
    ['1', 0],
    ['3', 2],
  ]);
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([2, 4]);
  expect(onRowsRemoved).toHaveBeenCalledWith(2);
});

it('reports unknown ids as missing and does nothing for them', () => {
  const { api, tx, onRowsRemoved } = make();
  const before = api.getState();
  const result = tx.applyTransaction({ remove: [{ id: 99 }] });
  expect(result.remove).toEqual([]);
  expect(result.missing).toEqual([
    { id: '99', inputIndex: 0, reason: 'missing-id' },
  ]);
  expect(api.getState()).toBe(before);
  expect(onRowsRemoved).not.toHaveBeenCalled();
});

it('cleans up selection and clears focus when restore is off', () => {
  const { api, tx } = make();
  api.setSelection(['1', '2']);
  api.setFocusedCell({ rowId: '2', columnId: 'name' });
  tx.applyTransaction({ remove: [{ id: 2 }] });
  expect(api.getState().selection.rowIds).toEqual(['1']);
  expect(api.getFocusedCell()).toBeUndefined();
});

it('moves focus to the next row, or the previous when the last is removed', () => {
  const { api, tx } = make(true);
  api.setFocusedCell({ rowId: '2', columnId: 'name' });
  tx.applyTransaction({ remove: [{ id: 2 }] });
  expect(api.getFocusedCell()?.rowId).toBe('3');
  api.setFocusedCell({ rowId: '4', columnId: 'name' });
  tx.applyTransaction({ remove: [{ id: 4 }] });
  expect(api.getFocusedCell()?.rowId).toBe('3');
});

it('shows the empty overlay when every row is removed, also under a filter', () => {
  const { api, tx } = make();
  const overlay = createOverlay(api);
  api.setPipeline({ filter: (r) => r.id > 2 });
  tx.applyTransaction({ remove: [{ id: 3 }, { id: 4 }] });
  expect(overlay.getOverlay()).toBe('noMatch');
  tx.applyTransaction({ remove: [{ id: 1 }, { id: 2 }] });
  expect(overlay.getOverlay()).toBe('noRows');
});

it('combines remove, update and add', () => {
  const { api, tx } = make();
  const result = tx.applyTransaction({
    remove: [{ id: 1 }],
    update: [{ id: 2, name: 'x' }],
    add: [{ id: 9, name: 'y' }],
  });
  expect(result.remove).toHaveLength(1);
  expect(result.update).toHaveLength(1);
  expect(result.add).toHaveLength(1);
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([2, 3, 4, 9]);
});
