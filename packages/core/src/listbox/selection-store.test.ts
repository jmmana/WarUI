import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DisposedError,
  SelectionStore,
  decodeSelectionParam,
  encodeSelectionParam,
  type PersistAdapter,
  type StoreChange,
  type StoreConfig,
} from './index.js';

function make(config: StoreConfig<string> = {}) {
  const changes: StoreChange<string>[] = [];
  const store = new SelectionStore<string>({
    onChange: (c) => changes.push(c),
    ...config,
  });
  return { store, changes };
}

describe('core transitions and invariants', () => {
  it('selects, deselects, clears and reports source metadata', () => {
    const { store, changes } = make();
    store.dispatch({ type: 'select', value: 'a', source: 'user' });
    store.dispatch({ type: 'select', value: 'a' });
    store.dispatch({ type: 'select', value: 'b' });
    store.dispatch({ type: 'deselect', value: 'a' });
    expect(store.state.value).toEqual(['b']);
    expect(changes.map((c) => c.source)).toEqual(['user', 'api', 'api']);
    expect(changes[0]).toMatchObject({ added: ['a'], removed: [] });
  });

  it('silent changes update state and subscribers but not onChange', () => {
    const { store, changes } = make();
    const seen = vi.fn();
    store.subscribe(seen);
    store.dispatch({ type: 'select', value: 'a', silent: true });
    expect(store.state.value).toEqual(['a']);
    expect(seen).toHaveBeenCalledTimes(1);
    expect(changes).toEqual([]);
  });

  it('enforces max, disabled values, disabled and read-only state', () => {
    const { store } = make({
      maxSelected: 1,
      isValueDisabled: (v) => v === 'x',
    });
    store.dispatch({ type: 'select', value: 'x' });
    expect(store.state.value).toEqual([]);
    store.dispatch({ type: 'select', value: 'a' });
    store.dispatch({ type: 'select', value: 'b' });
    expect(store.state.value).toEqual(['a']);
    store.dispatch({ type: 'setReadOnly', readOnly: true });
    store.dispatch({ type: 'clear' });
    expect(store.state.value).toEqual(['a']);
    store.dispatch({ type: 'setValue', value: [], source: 'restore' });
    expect(store.state.value).toEqual([]);
    store.dispatch({ type: 'setDisabled', disabled: true });
    store.dispatch({ type: 'select', value: 'z', source: 'restore' });
    expect(store.state.value).toEqual([]);
  });

  it('extensions compose in order but cannot bypass invariants', () => {
    const { store } = make({ maxSelected: 2 });
    const order: string[] = [];
    store.extend((_s, _e, next) => {
      order.push('one');
      return { ...next, query: `${next.query}1` };
    });
    store.extend((_s, _e, next) => {
      order.push('two');
      return { ...next, query: `${next.query}2`, value: ['a', 'b', 'c'] };
    });
    store.dispatch({ type: 'setQuery', query: 'q' });
    expect(order).toEqual(['one', 'two']);
    expect(store.state.query).toBe('q12');
    expect(store.state.value).toEqual([]);
  });

  it('is deterministic for the same event sequence', () => {
    const run = () => {
      const { store } = make();
      for (let i = 0; i < 3; i++) store.dispatch({ type: 'toggle' });
      store.dispatch({ type: 'select', value: 'x' });
      return JSON.stringify(store.state);
    };
    expect(run()).toBe(run());
  });
});

describe('subscriptions', () => {
  it('selectors fire only on slice changes', () => {
    const { store } = make();
    const onSize = vi.fn();
    store.select((s) => s.value.length, onSize);
    store.dispatch({ type: 'setQuery', query: 'x' });
    store.dispatch({ type: 'select', value: 'a' });
    expect(onSize).toHaveBeenCalledTimes(1);
    expect(onSize).toHaveBeenCalledWith(1, 0);
  });

  it('a throwing listener does not stop the others and unsubscribing is immediate', () => {
    const { store } = make();
    const second = vi.fn();
    let off: () => void = () => undefined;
    const first = vi.fn(() => off());
    store.subscribe(() => {
      throw new Error('x');
    });
    off = store.subscribe(first);
    store.subscribe(second);
    store.dispatch({ type: 'open' });
    store.dispatch({ type: 'close' });
    expect(second).toHaveBeenCalledTimes(2);
    expect(first).toHaveBeenCalledTimes(1);
  });
});

describe('batch', () => {
  it('emits once with the combined diff and flattens nesting', () => {
    const { store, changes } = make();
    const seen = vi.fn();
    store.subscribe(seen);
    store.batch(() => {
      store.dispatch({ type: 'select', value: 'a' });
      store.batch(() => store.dispatch({ type: 'select', value: 'b' }));
      store.dispatch({ type: 'setQuery', query: 'q' });
    });
    expect(seen).toHaveBeenCalledTimes(1);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ added: ['a', 'b'], removed: [] });
  });

  it('rolls back value, query and open state when the function throws', () => {
    const { store, changes } = make({ initial: { value: ['keep'] } });
    expect(() =>
      store.batch(() => {
        store.dispatch({ type: 'select', value: 'x' });
        store.dispatch({ type: 'setQuery', query: 'q' });
        store.dispatch({ type: 'open' });
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(store.state).toMatchObject({
      value: ['keep'],
      query: '',
      open: false,
    });
    expect(changes).toEqual([]);
  });
});

describe('undo and redo', () => {
  it('restores exact previous values and drops the oldest past the limit', () => {
    const { store } = make({ historyLimit: 2 });
    for (const v of ['a', 'b', 'c'])
      store.dispatch({ type: 'select', value: v });
    expect(store.undo()).toBe(true);
    expect(store.state.value).toEqual(['a', 'b']);
    expect(store.undo()).toBe(true);
    expect(store.undo()).toBe(false);
    expect(store.state.value).toEqual(['a']);
    expect(store.redo()).toBe(true);
    expect(store.state.value).toEqual(['a', 'b']);
    store.dispatch({ type: 'select', value: 'z' });
    expect(store.canRedo()).toBe(false);
  });
});

describe('snapshot and restore', () => {
  it('round-trips through JSON', () => {
    const { store } = make();
    store.dispatch({ type: 'select', value: 'a' });
    store.dispatch({ type: 'setQuery', query: 'q' });
    const snap = JSON.parse(JSON.stringify(store.snapshot())) as unknown;
    expect(snap).toEqual({
      schemaVersion: 1,
      value: ['a'],
      query: 'q',
      open: false,
    });
    const other = make().store;
    expect(other.restore(snap)).toEqual({ ok: true });
    expect(other.state).toMatchObject({ value: ['a'], query: 'q' });
  });

  it('rejects invalid snapshots without changing state', () => {
    const { store } = make({ initial: { value: ['keep'] } });
    const result = store.restore({
      schemaVersion: 'x',
      value: 'no',
      query: 1,
      open: 'yes',
    });
    expect(result.ok).toBe(false);
    expect(result.ok ? [] : result.errors).toHaveLength(4);
    expect(store.restore(null).ok).toBe(false);
    expect(store.state.value).toEqual(['keep']);
  });

  it('reports source restore and runs migrations', () => {
    const { store, changes } = make({
      migrations: {
        0: (old) => ({ ...(old as object), schemaVersion: 1, open: false }),
      },
    });
    expect(
      store.restore({ schemaVersion: 0, value: ['m'], query: '' }),
    ).toEqual({ ok: true });
    expect(changes[0]?.source).toBe('restore');
  });
});

describe('persistence', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function adapter() {
    const data = new Map<string, string>();
    const a: PersistAdapter = {
      get: (k) => Promise.resolve(data.get(k)),
      set: (k, v) => {
        data.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => {
        data.delete(k);
        return Promise.resolve();
      },
    };
    return { a, data };
  }

  it('throttles writes and loads them back', async () => {
    const { a, data } = adapter();
    const set = vi.spyOn(a, 'set');
    const { store } = make({
      persist: { adapter: a, key: 'k', throttleMs: 100 },
    });
    store.dispatch({ type: 'select', value: 'a' });
    store.dispatch({ type: 'select', value: 'b' });
    expect(set).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(100);
    expect(set).toHaveBeenCalledTimes(1);
    const fresh = make({ persist: { adapter: a, key: 'k' } }).store;
    expect(await fresh.load()).toBe(true);
    expect(fresh.state.value).toEqual(['a', 'b']);
    expect(data.has('k')).toBe(true);
  });

  it('never breaks interaction on storage errors', async () => {
    const onPersistError = vi.fn();
    const failing: PersistAdapter = {
      get: () => Promise.reject(new Error('sec')),
      set: () => Promise.reject(new Error('quota')),
      remove: () => Promise.resolve(),
    };
    const { store } = make({
      persist: { adapter: failing, key: 'k' },
      onPersistError,
    });
    store.dispatch({ type: 'select', value: 'a' });
    await vi.advanceTimersByTimeAsync(10);
    expect(store.state.value).toEqual(['a']);
    expect(await store.load()).toBe(false);
    expect(onPersistError).toHaveBeenCalledTimes(2);
  });

  it('flushes on destroy and rejects later calls', async () => {
    const { a, data } = adapter();
    const { store } = make({
      persist: { adapter: a, key: 'k', throttleMs: 5000, flushOnDestroy: true },
    });
    store.dispatch({ type: 'select', value: 'z' });
    await store.destroy();
    expect(data.get('k')).toContain('"z"');
    expect(() => store.dispatch({ type: 'open' })).toThrow(DisposedError);
    expect(() => store.subscribe(() => undefined)).toThrow(DisposedError);
    await store.destroy();
  });
});

describe('inspector', () => {
  it('records transitions without context by default', () => {
    const entries: unknown[] = [];
    const { store } = make({ inspector: (e) => entries.push(e), now: () => 7 });
    store.dispatch({ type: 'select', value: 'secret' });
    expect(entries).toEqual([
      { at: 7, event: 'select', source: 'api', changed: true },
    ]);
    const withCtx: unknown[] = [];
    const other = make({
      inspector: (e) => withCtx.push(e),
      includeContext: true,
    }).store;
    other.dispatch({ type: 'open' });
    expect(withCtx[0]).toHaveProperty('from');
  });
});

describe('shared views', () => {
  it('shares value and query, isolates open state, survives disconnects', () => {
    const { store } = make();
    const a = store.connect();
    const b = store.connect();
    const seenB = vi.fn();
    b.subscribe(seenB);
    a.dispatch({ type: 'open' });
    a.dispatch({ type: 'select', value: 'x' });
    expect(a.state.open).toBe(true);
    expect(b.state.open).toBe(false);
    expect(b.state.value).toEqual(['x']);
    expect(seenB).toHaveBeenCalledTimes(1);
    a.disconnect();
    expect(() => a.dispatch({ type: 'open' })).toThrow(DisposedError);
    b.dispatch({ type: 'select', value: 'y' });
    expect(store.state.value).toEqual(['x', 'y']);
  });
});

describe('URL param helpers', () => {
  it('encodes reserved characters and round-trips', () => {
    const qs = encodeSelectionParam(['a,b', 'c&d', 'é']);
    expect(qs).toBe('sel=a%2Cb,c%26d,%C3%A9');
    expect(decodeSelectionParam(`?x=1&${qs}`).values).toEqual([
      'a,b',
      'c&d',
      'é',
    ]);
  });

  it('reports unknown values instead of throwing', () => {
    expect(decodeSelectionParam('?sel=a,zz', ['a', 'b'])).toEqual({
      values: ['a'],
      unknown: ['zz'],
    });
    expect(decodeSelectionParam('?other=1')).toEqual({
      values: [],
      unknown: [],
    });
    expect(decodeSelectionParam('?sel=%E0%A4%A')).toEqual({
      values: ['%E0%A4%A'],
      unknown: [],
    });
  });
});
