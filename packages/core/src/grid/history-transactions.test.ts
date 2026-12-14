import { describe, expect, it } from 'vitest';
import { createHistoryTransactions } from './history-transactions.js';
import { createRangeHistory } from './range-history.js';

const setup = () => {
  const data: Record<string, number> = { a: 1, b: 2, c: 3 };
  const history = createRangeHistory({
    apply: (writes) =>
      writes.forEach((w) => (data[w.rowId] = w.value as number)),
  });
  return { data, history, tx: createHistoryTransactions(history) };
};
const edit = (rowId: string, o: number, n: number) => ({
  rowId,
  columnId: 'v',
  oldValue: o,
  newValue: n,
});

describe('history transactions', () => {
  it('commits many edits as one entry and one undo reverts all', () => {
    const { data, history, tx } = setup();
    tx.beginTransaction('Apply 10% discount');
    tx.applyEdits('x', [edit('a', 1, 10)]);
    tx.applyEdits('x', [edit('b', 2, 20)]);
    tx.commitTransaction();
    expect(history.getEntries()).toEqual(['Apply 10% discount']);
    history.undo();
    expect(data).toEqual({ a: 1, b: 2, c: 3 });
  });
  it('rolls back with no partial changes', () => {
    const { data, history, tx } = setup();
    tx.beginTransaction('bulk');
    tx.applyEdits('x', [edit('a', 1, 10)]);
    tx.rollbackTransaction();
    expect(data.a).toBe(1);
    expect(history.getEntries()).toEqual([]);
    expect(tx.inTransaction()).toBe(false);
  });
  it('keeps non-undoable edits out of the history and merges nested transactions', () => {
    const { data, history, tx } = setup();
    tx.applyEdits('sync', [edit('c', 3, 30)], { undoable: false });
    expect(data.c).toBe(30);
    expect(history.getEntries()).toEqual([]);
    tx.beginTransaction('outer');
    tx.beginTransaction('inner');
    tx.applyEdits('x', [edit('a', 1, 5)]);
    tx.commitTransaction();
    expect(history.getEntries()).toEqual([]);
    tx.commitTransaction();
    expect(history.getEntries()).toEqual(['outer']);
    expect(() => tx.commitTransaction()).toThrow();
  });
});
