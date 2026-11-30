import { describe, expect, it, vi } from 'vitest';
import { createGrid, GridDisposedError } from './create-grid.js';

const rows = [{ price: 4 }, { price: 2 }, { price: 8 }];
const columns = [{ id: 'price', field: 'price' }] as const;
const asc = [{ columnId: 'price', direction: 'asc' }] as const;

describe('grid snapshots', () => {
  it('preserves references for untouched slices and freezes owned state', () => {
    const grid = createGrid({
      batching: 'sync',
      rows,
      columns,
      development: true,
    });
    const initial = grid.getState();
    grid.setSort(asc);
    const sorted = grid.getState();
    expect(grid.getVisibleRows()).toEqual([rows[1], rows[0], rows[2]]);
    expect(sorted.version).toBe(1);
    expect(sorted.columns).toBe(initial.columns);
    expect(sorted.selection).toBe(initial.selection);
    expect(sorted.query).not.toBe(initial.query);
    expect(() =>
      Object.assign(sorted.query.sort[0]!, { direction: 'desc' }),
    ).toThrow(TypeError);
    expect(Object.isFrozen(sorted)).toBe(true);
    expect(Object.isFrozen(sorted.columns[0])).toBe(true);
    expect(Object.isFrozen(rows[0])).toBe(false);

    grid.setSelection(['2']);
    const selected = grid.getState();
    expect(selected.version).toBe(2);
    expect(selected.query).toBe(sorted.query);
    expect(selected.columns).toBe(sorted.columns);
    expect(selected.selection).not.toBe(sorted.selection);
    grid.setSelection(['2']);
    expect(grid.getState()).toBe(selected);
  });

  it('skips runtime freezing when development checks are disabled', () => {
    const grid = createGrid({
      batching: 'sync',
      rows,
      columns,
      development: false,
    });
    expect(Object.isFrozen(grid.getState())).toBe(false);
    expect(Object.isFrozen(grid.getState().query.sort)).toBe(false);
    expect(Object.isFrozen(grid.getState().columns[0])).toBe(false);
  });

  it('exposes only the committed snapshot during a batch', () => {
    const grid = createGrid({ batching: 'sync', rows, columns });
    const before = grid.getState();
    grid.batch(() => {
      grid.setSort(asc);
      grid.setSelection(['2']);
      expect(grid.getState()).toBe(before);
    });
    expect(grid.getState().version).toBe(1);
    expect(grid.getState().selection.rowIds).toEqual(['2']);
  });
});

describe('grid selectors', () => {
  it('fires immediately and compares with custom equality after a commit', () => {
    const grid = createGrid({ batching: 'sync', rows, columns });
    const listener = vi.fn();
    const unsubscribe = grid.subscribe(
      (state) => [...state.selection.rowIds],
      listener,
      {
        fireImmediately: true,
        equalityFn: (left, right) => left.join(',') === right.join(','),
      },
    );
    expect(listener.mock.calls).toEqual([[[], []]]);
    grid.setSort(asc);
    expect(listener).toHaveBeenCalledTimes(1);
    grid.batch(() => {
      grid.setSelection(['1']);
      grid.setSelection(['2']);
      expect(listener).toHaveBeenCalledTimes(1);
    });
    expect(listener).toHaveBeenLastCalledWith(['2'], []);
    unsubscribe();
    unsubscribe();
    grid.setSelection(['1']);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(grid.select((state) => state.selection.rowIds)).toEqual(['1']);
  });

  it('defers observers added inside a callback and honors immediate removal', () => {
    const grid = createGrid({ batching: 'sync', rows, columns });
    const later = vi.fn();
    const removed = vi.fn();
    const stopAdding = grid.subscribe(
      (state) => state.version,
      () => {
        unsubscribe();
        grid.subscribe((state) => state.version, later);
      },
    );
    const unsubscribe = grid.subscribe((state) => state.version, removed);
    grid.setSort(asc);
    expect(later).not.toHaveBeenCalled();
    expect(removed).not.toHaveBeenCalled();
    stopAdding();
    grid.setSelection(['1']);
    expect(later).toHaveBeenCalledWith(2, 1);
  });

  it('reports selector exceptions without interrupting later observers', () => {
    const report = vi.fn();
    const grid = createGrid({
      batching: 'sync',
      rows,
      columns,
      onSubscriptionError: report,
    });
    const listener = vi.fn();
    const problem = new Error('selector failed');
    grid.subscribe((state) => {
      if (state.version) throw problem;
      return state.version;
    }, vi.fn());
    grid.subscribe((state) => state.version, listener);
    grid.setSort(asc);
    expect(report).toHaveBeenCalledWith(problem);
    expect(listener).toHaveBeenCalledOnce();
    grid.dispose();
    expect(() => grid.subscribe((state) => state.version, listener)).toThrow(
      GridDisposedError,
    );
  });
});
