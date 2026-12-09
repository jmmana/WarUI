import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowTransactions } from './row-transactions.js';

type Row = { id: number; price: number };
const rows: Row[] = [1, 2, 3].map((id) => ({ id, price: 10 - id }));
const make = () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'price', field: 'price' }],
    getRowId: (r) => r.id,
  });
  const onRowsAdded = vi.fn();
  const tx = createRowTransactions(api, {
    getRowId: (r) => r.id,
    onRowsAdded,
  });
  return { api, tx, onRowsAdded };
};
const ids = (api: ReturnType<typeof make>['api']) =>
  api.getVisibleRows().map((r) => r.id);

it('appends rows, returns nodes in input order and keeps selection', () => {
  const { api, tx, onRowsAdded } = make();
  api.setSelection(['2']);
  const result = tx.applyTransaction({
    add: [
      { id: 10, price: 1 },
      { id: 11, price: 2 },
    ],
  });
  expect(result.add.map((n) => [n.id, n.index])).toEqual([
    ['10', 3],
    ['11', 4],
  ]);
  expect(api.getRowCount()).toBe(5);
  expect(api.getState().selection.rowIds).toEqual(['2']);
  expect(onRowsAdded).toHaveBeenCalledWith(2);
});

it('respects addIndex and clamps beyond the length', () => {
  const { api, tx } = make();
  tx.applyTransaction({ add: [{ id: 10, price: 1 }], addIndex: 1 });
  expect(ids(api)).toEqual([1, 10, 2, 3]);
  const r = tx.applyTransaction({ add: [{ id: 11, price: 1 }], addIndex: 99 });
  expect(r.add[0]?.index).toBe(4);
  expect(ids(api).at(-1)).toBe(11);
});

it('applies the active sort to new rows', () => {
  const { api, tx } = make();
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  tx.applyTransaction({ add: [{ id: 10, price: 0 }], addIndex: 3 });
  expect(ids(api)[0]).toBe(10);
});

it('rejects duplicate ids and reports them', () => {
  const { api, tx } = make();
  const r = tx.applyTransaction({
    add: [
      { id: 1, price: 0 },
      { id: 20, price: 0 },
      { id: 20, price: 0 },
    ],
  });
  expect(r.add.map((n) => n.id)).toEqual(['20']);
  expect(r.rejected.map((x) => x.inputIndex)).toEqual([0, 2]);
  expect(api.getRowCount()).toBe(4);
});

it('treats zero rows as a no-op', () => {
  const { api, tx, onRowsAdded } = make();
  const before = api.getState();
  expect(tx.applyTransaction({ add: [] })).toEqual({
    add: [],
    update: [],
    remove: [],
    missing: [],
    rejected: [],
    summary: '',
  });
  expect(api.getState()).toBe(before);
  expect(onRowsAdded).not.toHaveBeenCalled();
});
