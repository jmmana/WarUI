import { expect, expectTypeOf, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type { GridSort } from './state.js';

const makeGrid = (onEventError = vi.fn()) =>
  createGrid({
    batching: 'sync',
    rows: [{ price: 4 }],
    columns: [{ id: 'price', field: 'price' }],
    getRowId: () => 'pencil',
    onEventError,
  });
const sort = [{ columnId: 'price', direction: 'asc' }] as const;

it('infers payloads and emits changes in operation order after a batch', () => {
  const api = makeGrid();
  const calls: string[] = [];
  api.on('sortChanged', (event) => {
    expectTypeOf(event.sort).toEqualTypeOf<readonly GridSort[]>();
    expect(api.getState().selection.rowIds).toEqual(['pencil']);
    calls.push('sort');
  });
  api.on('selectionChanged', () => calls.push('selection'));
  api.batch(() => {
    api.setSelection(['pencil']);
    api.setSort(sort);
    expect(calls).toEqual([]);
  });
  expect(calls).toEqual(['selection', 'sort']);
});

it('delivers priority, then registration order, with abort and once', () => {
  const api = makeGrid();
  const calls: string[] = [];
  const controller = new AbortController();
  api.on('sortChanged', () => calls.push('first'));
  api.once('sortChanged', () => calls.push('once'), { priority: 1 });
  api.on('sortChanged', () => calls.push('second'), {
    signal: controller.signal,
  });
  api.setSort(sort);
  controller.abort();
  api.setSort([]);
  expect(calls).toEqual(['once', 'first', 'second', 'first']);
});

it('isolates throwing listeners and skips removals during dispatch', () => {
  const onEventError = vi.fn();
  const api = makeGrid(onEventError);
  const problematic = new Error('listener failed');
  const removed = vi.fn();
  const later = vi.fn();
  api.on(
    'sortChanged',
    () => {
      api.off('sortChanged', removed);
      api.on('sortChanged', later);
      throw problematic;
    },
    { priority: 1 },
  );
  api.on('sortChanged', removed);
  const retained = vi.fn();
  api.on('sortChanged', retained);
  api.setSort(sort);
  expect(removed).not.toHaveBeenCalled();
  expect(later).not.toHaveBeenCalled();
  expect(onEventError).toHaveBeenCalledWith(problematic);
  expect(retained).toHaveBeenCalledOnce();
  api.setSort([]);
  expect(later).toHaveBeenCalledOnce();
});

it('delivers a lazy row-model event after a batch with no state changes', () => {
  const api = makeGrid();
  const listener = vi.fn();
  const subscriber = vi.fn();
  api.on('rowModel:recomputed', listener);
  api.subscribe((state) => state.version, subscriber);
  api.batch(() => {
    api.getVisibleRows();
    expect(listener).not.toHaveBeenCalled();
  });
  expect(listener).toHaveBeenCalledOnce();
  expect(subscriber).not.toHaveBeenCalled();
  expect(api.getState().version).toBe(0);
});
