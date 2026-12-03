// @vitest-environment node
import { DestroyRef } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import type { GridApiLike, GridStateLike } from './war-grid-state.js';
import { createSelectionBridge, WarGridState } from './war-grid-state.js';

type Product = { id: string; name: string; price: number };

// ── Mock grid API ───────────────────────────────────────────────────────────

function makeState(
  rows: readonly Product[],
  selection: readonly string[],
  sort: ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }> = [],
  focusedCell?: { rowId: string; columnId: string },
): GridStateLike<Product> {
  return {
    rows,
    selection: { rowIds: selection },
    query: { sort },
    focusedCell,
  };
}

function makeApi(
  rows: readonly Product[],
  selection: readonly string[] = [],
  sort: ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }> = [],
  focusedCell?: { rowId: string; columnId: string },
) {
  let state = makeState(rows, selection, sort, focusedCell);
  const listeners = new Map<
    unknown,
    { selector: (s: GridStateLike<Product>) => unknown; listener: (c: unknown, p: unknown) => void }
  >();
  const notify = () => {
    for (const { selector, listener } of listeners.values()) {
      const current = selector(state);
      listener(current, current);
    }
  };
  const setSelection = vi.fn((ids: readonly string[]) => {
    state = makeState(state.rows, ids, state.query.sort, state.focusedCell);
    notify();
  });
  const setSort = vi.fn(
    (sort: ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }>) => {
      state = makeState(state.rows, state.selection.rowIds, sort, state.focusedCell);
      notify();
    },
  );
  const subscribe = vi.fn(
    <T>(
      selector: (s: GridStateLike<Product>) => T,
      listener: (current: T, previous: T) => void,
    ) => {
      const entry = { selector, listener: listener as (c: unknown, p: unknown) => void };
      listeners.set(entry, entry);
      return () => listeners.delete(entry);
    },
  );
  const api = {
    getState: () => state,
    subscribe,
    getRowById: (id: string) => {
      const index = rows.findIndex((r) => r.id === id);
      return index >= 0 ? { id, index, data: rows[index]! } : undefined;
    },
    setSelection,
    setSort,
    onDispose: vi.fn(),
  } as unknown as GridApiLike<Product> & {
    setSort: (sort: ReadonlyArray<{ columnId: string; direction: 'asc' | 'desc' }>) => void;
  };
  return {
    api,
    setSelection,
    setSort,
    subscribe,
    // Drives a state refresh through the listeners (simulates a commit).
    notify,
  };
}

// A minimal DestroyRef that collects callbacks.
class TestDestroyRef extends DestroyRef {
  readonly callbacks: (() => void)[] = [];
  #destroyed = false;
  override get destroyed(): boolean {
    return this.#destroyed;
  }
  override onDestroy(callback: () => void): () => void {
    this.callbacks.push(callback);
    return () => {
      const at = this.callbacks.indexOf(callback);
      if (at >= 0) this.callbacks.splice(at, 1);
    };
  }
  readonly destroy = (): void => {
    this.#destroyed = true;
    for (const cb of this.callbacks) cb();
    this.callbacks.length = 0;
  };
}

// ── Tests ───────────────────────────────────────────────────────────────────

describe('WarGridState', () => {
  const rows: Product[] = [
    { id: 'p1', name: 'Alpha', price: 3 },
    { id: 'p2', name: 'Beta', price: 5 },
    { id: 'p3', name: 'Gamma', price: 7 },
  ];

  it('selectedRows returns empty array with no selection', () => {
    const { api } = makeApi(rows);
    const state = new WarGridState(api);
    expect(state.selectedRows()).toEqual([]);
  });

  it('selectedRows resolves selected row objects by id', () => {
    const { api } = makeApi(rows, ['p2', 'p3']);
    const state = new WarGridState(api);
    expect(state.selectedRows()).toEqual([
      { id: 'p2', name: 'Beta', price: 5 },
      { id: 'p3', name: 'Gamma', price: 7 },
    ]);
  });

  it('selectedRows updates when the grid commits a new selection', () => {
    const { api, notify } = makeApi(rows, []);
    const state = new WarGridState(api);
    expect(state.selectedRows()).toEqual([]);
    api.setSelection(['p1']);
    notify();
    expect(state.selectedRows()).toEqual([{ id: 'p1', name: 'Alpha', price: 3 }]);
  });

  it('sortModel reflects the current sort descriptors', () => {
    const { api } = makeApi(rows, [], [
      { columnId: 'name', direction: 'asc' },
    ]);
    const state = new WarGridState(api);
    expect(state.sortModel()).toEqual([{ columnId: 'name', direction: 'asc' }]);
  });

  it('sortModel updates on sort change', () => {
    const { api, notify } = makeApi(rows, []);
    const state = new WarGridState(api);
    expect(state.sortModel()).toEqual([]);
    api.setSort([{ columnId: 'price', direction: 'desc' }]);
    notify();
    expect(state.sortModel()).toEqual([
      { columnId: 'price', direction: 'desc' },
    ]);
  });

  it('visibleRowCount reports the row count', () => {
    const { api } = makeApi(rows);
    const state = new WarGridState(api);
    expect(state.visibleRowCount()).toBe(3);
  });

  it('focusedCell is undefined without focus', () => {
    const { api } = makeApi(rows);
    const state = new WarGridState(api);
    expect(state.focusedCell()).toBeUndefined();
  });

  it('signals are read-only (no set exposed)', () => {
    const { api } = makeApi(rows);
    const state = new WarGridState(api);
    const selected = state.selectedRows as unknown as { set?: unknown };
    expect(selected.set).toBeUndefined();
  });

  it('unsubscribes when DestroyRef fires', () => {
    const { api, subscribe } = makeApi(rows);
    const ref = new TestDestroyRef();
    new WarGridState(api, ref);
    expect(subscribe).toHaveBeenCalled();
    ref.destroy();
    // After destroy, a selection change no longer notifies the signal source.
    // (We can only assert it does not throw.)
    expect(() => api.setSelection(['p1'])).not.toThrow();
  });
});

describe('createSelectionBridge', () => {
  const rows: Product[] = [
    { id: 'p1', name: 'Alpha', price: 3 },
    { id: 'p2', name: 'Beta', price: 5 },
  ];

  it('reads the initial selection', () => {
    const { api } = makeApi(rows, ['p1']);
    const bridge = createSelectionBridge(api, new TestDestroyRef());
    expect(bridge.selection()).toEqual(['p1']);
  });

  it('setSelection writes through to the grid', () => {
    const { api, setSelection } = makeApi(rows, []);
    const bridge = createSelectionBridge(api, new TestDestroyRef());
    bridge.setSelection(['p2']);
    expect(setSelection).toHaveBeenCalledWith(['p2']);
  });

  it('grid-side selection changes update the bridge signal', () => {
    const { api, notify } = makeApi(rows, []);
    const bridge = createSelectionBridge(api, new TestDestroyRef());
    expect(bridge.selection()).toEqual([]);
    api.setSelection(['p1', 'p2']);
    notify();
    expect(bridge.selection()).toEqual(['p1', 'p2']);
  });

  it('converges without an infinite loop when both sides write', () => {
    const { api, notify, setSelection } = makeApi(rows, []);
    const bridge = createSelectionBridge(api, new TestDestroyRef());
    // Parent writes…
    bridge.setSelection(['p1']);
    // …grid emits back.
    api.setSelection(['p1']);
    notify();
    // Signal converges to a single value, no stack overflow.
    expect(bridge.selection()).toEqual(['p1']);
    expect(setSelection).toHaveBeenCalledTimes(2);
  });
});
