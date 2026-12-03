import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowTransactions } from './row-transactions.js';

type Row = { id: number; price: number };
const rows: Row[] = [1, 2, 3, 4].map((id) => ({ id, price: id * 10 }));
const make = (onWarning?: (m: string) => void) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'price', field: 'price' }],
    getRowId: (r) => r.id,
  });
  const tx = createRowTransactions(api, {
    getRowId: (r) => r.id,
    ...(onWarning && { onWarning }),
  });
  return { api, tx };
};

it('replaces rows matched by id and returns their nodes', () => {
  const { api, tx } = make();
  const next = { id: 2, price: 99 };
  const result = tx.applyTransaction({ update: [next] });
  expect(result.update.map((n) => [n.id, n.index])).toEqual([['2', 1]]);
  expect(api.getRowNode('2')?.data).toBe(next);
  expect(api.getRowCount()).toBe(4);
});

it('reports unknown ids as missing without throwing', () => {
  const { api, tx } = make();
  const result = tx.applyTransaction({
    update: [
      { id: 9, price: 1 },
      { id: 1, price: 5 },
    ],
  });
  expect(result.missing).toEqual([
    { id: '9', inputIndex: 0, reason: 'missing-id' },
  ]);
  expect(result.update).toHaveLength(1);
  expect(api.getRowCount()).toBe(4);
});

it('re-applies sort and filter and keeps focus by id', () => {
  const { api, tx } = make();
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  api.setFocusedCell({ rowId: '1', columnId: 'price' });
  tx.applyTransaction({ update: [{ id: 1, price: 100 }] });
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([2, 3, 4, 1]);
  expect(api.getFocusedCell()).toEqual({ rowId: '1', columnId: 'price' });
  api.setPipeline({ filter: (r) => r.price < 50 });
  tx.applyTransaction({ update: [{ id: 2, price: 500 }] });
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([3, 4]);
});

it('lets the last duplicate win and warns', () => {
  const warn = vi.fn();
  const { api, tx } = make(warn);
  tx.applyTransaction({
    update: [
      { id: 3, price: 1 },
      { id: 3, price: 2 },
    ],
  });
  expect(warn).toHaveBeenCalledOnce();
  expect(api.getRowNode('3')?.data.price).toBe(2);
});

it('combines update and add and ignores an empty update', () => {
  const { api, tx } = make();
  const before = api.getState();
  tx.applyTransaction({ update: [] });
  expect(api.getState()).toBe(before);
  const result = tx.applyTransaction({
    update: [{ id: 1, price: 7 }],
    add: [{ id: 10, price: 1 }],
  });
  expect(result.add).toHaveLength(1);
  expect(result.update).toHaveLength(1);
  expect(api.getRowCount()).toBe(5);
  expect(api.getRowNode('1')?.data.price).toBe(7);
});
