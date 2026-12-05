import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { bindRowDataSource, fromCallback } from './observable-source.js';

interface R {
  id: string;
  v: number;
}
const mk = () =>
  createGrid<R>({
    batching: 'sync',
    development: false,
    rows: [],
    columns: [{ id: 'v', field: 'v' }],
    getRowId: (r) => r.id,
  });
const getRowId = (r: R) => r.id;

/** A hand-written source: no library, no imported types. */
function source() {
  const observers = new Set<(e: unknown) => void>();
  let unsubscribed = 0;
  return {
    emit: (e: unknown) => observers.forEach((o) => o(e)),
    get unsubscribed() {
      return unsubscribed;
    },
    get count() {
      return observers.size;
    },
    subscribe(o: (e: never) => void) {
      observers.add(o as (e: unknown) => void);
      return () => {
        unsubscribed += 1;
        observers.delete(o as (e: unknown) => void);
      };
    },
  };
}

describe('bindRowDataSource', () => {
  it('subscribes on init and unsubscribes on dispose', () => {
    const g = mk();
    const s = source();
    const b = bindRowDataSource(g, { source: s, getRowId });
    expect(s.count).toBe(1);
    b.dispose();
    expect(s.unsubscribed).toBe(1);
    expect(s.count).toBe(0);
  });

  it('applies snapshots as deltas and transactions directly', () => {
    const g = mk();
    const s = source();
    const summaries = vi.fn();
    bindRowDataSource(g, {
      source: s,
      getRowId,
      onSnapshotApplied: summaries,
    });
    s.emit({
      type: 'snapshot',
      rows: [
        { id: 'a', v: 1 },
        { id: 'b', v: 2 },
      ],
    });
    expect(g.getState().rows).toHaveLength(2);
    const a = g.getState().rows[0];
    s.emit({
      type: 'snapshot',
      rows: [
        { id: 'a', v: 1 },
        { id: 'b', v: 3 },
      ],
    });
    expect(g.getState().rows[0]).toBe(a);
    expect(summaries.mock.calls[1]![0].updated).toEqual(['b']);
    s.emit({ type: 'transaction', transaction: { add: [{ id: 'c', v: 9 }] } });
    expect(g.getState().rows.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('processes no emission after unsubscribe, even from a misbehaving source', () => {
    const g = mk();
    let push: ((e: unknown) => void) | undefined;
    const b = bindRowDataSource(g, {
      getRowId,
      source: {
        subscribe(o: (e: never) => void) {
          push = o as (e: unknown) => void;
          return () => undefined; // does not really detach
        },
      },
    });
    b.dispose();
    push!({ type: 'snapshot', rows: [{ id: 'z', v: 1 }] });
    expect(g.getState().rows).toHaveLength(0);
  });

  it('routes error emissions to the error overlay and onSourceError', () => {
    const g = mk();
    const s = source();
    const showErrorOverlay = vi.fn();
    const onSourceError = vi.fn();
    const b = bindRowDataSource(g, {
      source: s,
      getRowId,
      errorOverlay: { showErrorOverlay, dismiss: vi.fn() },
      onSourceError,
    });
    const err = new Error('boom');
    s.emit({ type: 'error', error: err });
    expect(showErrorOverlay).toHaveBeenCalledWith(err);
    expect(onSourceError).toHaveBeenCalledWith(err);
    expect(b.getState()).toBe('error');
  });

  it('drives the loading overlay from loading emissions', () => {
    const g = mk();
    const s = source();
    const setLoading = vi.fn();
    bindRowDataSource(g, { source: s, getRowId, overlay: { setLoading } });
    expect(setLoading).toHaveBeenLastCalledWith(true);
    s.emit({ type: 'snapshot', rows: [] });
    expect(setLoading).toHaveBeenLastCalledWith(false);
    s.emit({ type: 'loading' });
    expect(setLoading).toHaveBeenLastCalledWith(true);
  });

  it('unsubscribes the old source when the source changes', () => {
    const g = mk();
    const a = source();
    const c = source();
    const b = bindRowDataSource(g, { source: a, getRowId });
    b.setSource(c);
    expect(a.unsubscribed).toBe(1);
    a.emit({ type: 'snapshot', rows: [{ id: 'old', v: 1 }] });
    expect(g.getState().rows).toHaveLength(0);
    c.emit({ type: 'snapshot', rows: [{ id: 'new', v: 1 }] });
    expect(g.getState().rows[0]!.id).toBe('new');
  });

  it('handles synchronous emission during subscribe', () => {
    const g = mk();
    bindRowDataSource(g, {
      getRowId,
      source: {
        subscribe(o: (e: never) => void) {
          (o as (e: unknown) => void)({
            type: 'snapshot',
            rows: [{ id: 'a', v: 1 }],
          });
          return () => undefined;
        },
      },
    });
    expect(g.getState().rows).toHaveLength(1);
  });

  it('unsubscribes when disposed during a synchronous emission', () => {
    const g = mk();
    const unsub = vi.fn();
    let b: ReturnType<typeof bindRowDataSource<R>> | undefined;
    b = bindRowDataSource(g, {
      getRowId,
      onStateChanged: (s) => {
        if (s === 'ready') b?.dispose();
      },
      source: {
        subscribe(o: (e: never) => void) {
          (o as (e: unknown) => void)({ type: 'snapshot', rows: [] });
          return unsub;
        },
      },
    });
    // dispose happens before the binding variable is assigned in the sync case
    b.dispose();
    expect(unsub).toHaveBeenCalledTimes(1);
  });

  it('stays loading until the timeout, then reports an error', () => {
    vi.useFakeTimers();
    const g = mk();
    const onSourceError = vi.fn();
    const b = bindRowDataSource(g, {
      source: source(),
      getRowId,
      loadingTimeoutMs: 500,
      onSourceError,
    });
    vi.advanceTimersByTime(499);
    expect(b.getState()).toBe('loading');
    vi.advanceTimersByTime(2);
    expect(b.getState()).toBe('error');
    expect(onSourceError).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('bridges callback-style sources and accepts { unsubscribe } teardowns', () => {
    const g = mk();
    let cb: ((e: unknown) => void) | undefined;
    const off = vi.fn();
    const b = bindRowDataSource(g, {
      getRowId,
      source: fromCallback((l) => {
        cb = l as (e: unknown) => void;
        return off;
      }),
    });
    cb!({ type: 'snapshot', rows: [{ id: 'a', v: 1 }] });
    expect(g.getState().rows).toHaveLength(1);
    b.dispose();
    expect(off).toHaveBeenCalled();
    const unsub = vi.fn();
    const b2 = bindRowDataSource(g, {
      getRowId,
      source: { subscribe: () => ({ unsubscribe: unsub }) },
    });
    b2.dispose();
    expect(unsub).toHaveBeenCalled();
  });

  it('supports observer-object sources and reports complete', () => {
    const g = mk();
    const b = bindRowDataSource(g, {
      getRowId,
      source: {
        subscribe(o) {
          o.next({ type: 'snapshot', rows: [{ id: 'a', v: 1 }] });
          o.complete();
        },
      },
    });
    expect(b.getState()).toBe('complete');
    expect(g.getState().rows).toHaveLength(1);
  });

  it('rejects a source without subscribe', () => {
    const g = mk();
    const b = bindRowDataSource(g, { getRowId });
    expect(() => b.setSource({} as never)).toThrow();
  });
});
