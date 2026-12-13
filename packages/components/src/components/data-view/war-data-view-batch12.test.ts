import { describe, expect, it, vi } from 'vitest';
import { createDataViewState } from './corestate.js';

const items = [
  { id: 1, name: 'b', qty: 2 },
  { id: 2, name: 'a', qty: 9 },
  { id: 3, name: 'c', qty: 5 },
];
const make = () =>
  createDataViewState({
    items,
    columns: [{ field: 'name' }, { field: 'qty', header: 'Qty' }],
    getItemId: (item) => item.id,
  });

describe('WarDataView DATA-A13 headless state', () => {
  it('DATA-A13-F11 exposes snapshot, subscribe, select, dispatch and models', () => {
    const store = make();
    const seen = vi.fn();
    const stop = store.subscribe(seen);
    store.setSort([{ field: 'name', direction: 'asc' }]);
    expect(store.getRowModel().map((r) => r.id)).toEqual([2, 1, 3]);
    store.setFilter('B');
    expect(store.getRowModel().map((r) => r.id)).toEqual([1]);
    store.setFilter('');
    store.toggleSelect(3);
    expect(store.select((s) => s.selection)).toEqual([3]);
    expect(store.getRowModel().find((r) => r.id === 3)?.selected).toBe(true);
    expect(store.getHeaderModel()[0]).toMatchObject({
      field: 'name',
      sortDirection: 'asc',
    });
    expect(store.getHeaderModel()[1]?.header).toBe('Qty');
    expect(store.getA11yProps('header', 'name')['aria-sort']).toBe('ascending');
    expect(store.getA11yProps('grid')['aria-rowcount']).toBe('4');
    expect(store.getA11yProps('row', 3)['aria-selected']).toBe('true');
    stop();
    store.dispatch({ type: 'clearSelection' });
    expect(seen).toHaveBeenCalledTimes(4);
  });
  it('DATA-A13-F12 serializes, restores and migrates versions', () => {
    const store = make();
    store.setSort([{ field: 'qty', direction: 'desc' }]);
    store.toggleSelect(2);
    const text = store.serialize();
    const other = make();
    const restored = vi.fn();
    other.onRestored = restored;
    expect(other.restore(text)).toBe(true);
    expect(other.getSnapshot().sort[0]?.field).toBe('qty');
    expect(restored).toHaveBeenCalled();
    expect(other.restore('not json')).toBe(false);
    const v2 = createDataViewState({
      items,
      columns: [{ field: 'name' }],
      getItemId: (i) => i.id,
      stateVersion: 2,
      migrateState: (old) => ({ filter: (old as { q: string }).q }),
    });
    expect(v2.restore(JSON.stringify({ version: 1, q: 'a' }))).toBe(true);
    expect(v2.getSnapshot().filter).toBe('a');
    const strict = createDataViewState({
      items,
      columns: [],
      getItemId: (i) => i.id,
      stateVersion: 3,
    });
    expect(strict.restore(JSON.stringify({ version: 1 }))).toBe(false);
  });
  it('DATA-A13-F14 applies add, update and remove transactions by stable id', () => {
    const store = make();
    store.toggleSelect(1);
    const applied = vi.fn();
    store.onTransaction = applied;
    const summary = store.applyTransaction({
      add: [
        { id: 4, name: 'd', qty: 1 },
        { id: 1, name: 'dup', qty: 0 },
      ],
      update: [
        { id: 2, name: 'A2', qty: 9 },
        { id: 99, name: 'x', qty: 0 },
      ],
      remove: [1, 50],
    });
    expect(summary).toEqual({ added: 1, updated: 1, removed: 1 });
    expect(applied).toHaveBeenCalledWith(summary);
    expect(store.getSnapshot().items.map((i) => i.id)).toEqual([2, 3, 4]);
    expect(store.getSnapshot().selection).toEqual([]);
    expect(store.getSnapshot().items.find((i) => i.id === 2)?.name).toBe('A2');
  });
});
