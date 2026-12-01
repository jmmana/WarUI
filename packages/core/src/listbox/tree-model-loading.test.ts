import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Subscribable } from './async-source.js';
import {
  TreeLoadTimeoutError,
  TreeModel,
  type TreeCancelReason,
  type TreeConfig,
  type TreeNode,
} from './tree-model.js';

interface Item {
  name: string;
  kids?: Item[];
  lazy?: boolean;
}

type Observer<V> = Parameters<Subscribable<V>['subscribe']>[0];

const lazyItem = (name: string): Item => ({ name, lazy: true });
const leaf = (name: string): Item => ({ name });

function build(
  loadChildren: NonNullable<TreeConfig<Item>['loadChildren']>,
  extra: Partial<TreeConfig<Item>> = {},
  roots: Item[] = [lazyItem('root')],
): TreeModel<Item> {
  return new TreeModel<Item>(roots, {
    children: 'kids',
    label: 'name',
    hasLazyChildren: (item) => item.lazy === true,
    loadChildren,
    ...extra,
  });
}

const root = (model: TreeModel<Item>): TreeNode<Item> =>
  model.find('0') as TreeNode<Item>;
const labels = (model: TreeModel<Item>): string[] =>
  root(model).children.map((c) => c.label);
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

function deferred<V>() {
  let resolve!: (value: V) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<V>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** A manually driven stream simulator. */
class Stream implements Subscribable<readonly Item[]> {
  observer!: Observer<readonly Item[]>;
  unsubscribed = 0;
  subscribe(observer: Observer<readonly Item[]>) {
    this.observer = observer;
    return {
      unsubscribe: () => {
        this.unsubscribed++;
      },
    };
  }
}

describe('TreeModel streaming loaders (F07)', () => {
  it('appends chunks and stays loading until completion', async () => {
    const source = new Stream();
    const counts: number[] = [];
    const model = build(() => source, {
      onChildrenChunk: (d) => counts.push(d.count),
    });
    const pending = model.load(root(model));
    source.observer.next([leaf('a'), leaf('b')]);
    source.observer.next([leaf('c')]);
    expect(labels(model)).toEqual(['a', 'b', 'c']);
    expect(model.loadState('0').state).toBe('loading');
    expect(root(model).lazy).toBe(true);
    source.observer.complete?.();
    await pending;
    expect(model.loadState('0')).toEqual({ state: 'idle', partial: false });
    expect(root(model).lazy).toBe(false);
    expect(counts).toEqual([2, 3]);
    expect(source.unsubscribed).toBe(1);
  });

  it('replaces the list on each emission in replace mode', async () => {
    const source = new Stream();
    const model = build(() => source, { streamMode: 'replace' });
    const pending = model.load(root(model));
    source.observer.next([leaf('a'), leaf('b')]);
    source.observer.next([leaf('c')]);
    expect(labels(model)).toEqual(['c']);
    source.observer.complete?.();
    await pending;
  });

  it('drops duplicates of earlier chunks by id in append mode', async () => {
    const source = new Stream();
    const added: number[] = [];
    const model = build(() => source, {
      itemKey: (item) => item.name,
      onChildrenChunk: (d) => added.push(d.items.length),
    });
    const pending = model.load(root(model));
    source.observer.next([leaf('a'), leaf('b')]);
    source.observer.next([leaf('b'), leaf('c')]);
    expect(labels(model)).toEqual(['a', 'b', 'c']);
    expect(added).toEqual([2, 1]);
    source.observer.complete?.();
    await pending;
  });

  it('keeps partial children on a mid-stream error and can be retried', async () => {
    const source = new Stream();
    const failures: { partial: boolean; reason: string }[] = [];
    const model = build(() => source, {
      onLoadError: (d) => failures.push({ partial: d.partial, reason: d.reason }),
    });
    const pending = model.load(root(model));
    source.observer.next([leaf('a')]);
    source.observer.error?.(new Error('boom'));
    await pending;
    const state = model.loadState('0');
    expect(state.state).toBe('error');
    expect(state.partial).toBe(true);
    expect(state.reason).toBe('loader');
    expect(labels(model)).toEqual(['a']);
    expect(failures).toEqual([{ partial: true, reason: 'loader' }]);

    const retry = model.load(root(model));
    source.observer.next([leaf('z')]);
    source.observer.complete?.();
    await retry;
    expect(labels(model)).toEqual(['z']);
    expect(model.loadState('0').state).toBe('idle');
  });

  it('unsubscribes from the source when the node is collapsed', () => {
    const source = new Stream();
    const reasons: TreeCancelReason[] = [];
    const model = build(() => source, {
      onLoadCancelled: (d) => reasons.push(d.reason),
    });
    model.expand('0');
    source.observer.next([leaf('a')]);
    model.collapse('0');
    expect(source.unsubscribed).toBe(1);
    expect(reasons).toEqual(['collapse']);
    expect(model.loadState('0').state).toBe('idle');
    // A late emission changes nothing.
    source.observer.next([leaf('late')]);
    expect(labels(model)).toEqual(['a']);
  });

  it('accepts a source that emits synchronously and returns a function', async () => {
    let stopped = 0;
    const model = build(() => ({
      subscribe(observer) {
        observer.next([leaf('a'), leaf('b')]);
        observer.complete?.();
        return () => {
          stopped++;
        };
      },
    }));
    await model.load(root(model));
    expect(labels(model)).toEqual(['a', 'b']);
    expect(model.loadState('0').state).toBe('idle');
    expect(root(model).lazy).toBe(false);
    expect(stopped).toBe(1);
  });
});

describe('TreeModel cancellation (F08)', () => {
  it('aborts on collapse, returns to idle and ignores the late result', async () => {
    const d = deferred<Item[]>();
    let signal!: AbortSignal;
    const reasons: TreeCancelReason[] = [];
    const model = build(
      (_item, s) => {
        signal = s;
        return d.promise;
      },
      { onLoadCancelled: (e) => reasons.push(e.reason) },
    );
    model.expand('0');
    expect(model.loadState('0').state).toBe('loading');
    model.collapse('0');
    expect(signal.aborted).toBe(true);
    expect(model.loadState('0').state).toBe('idle');
    expect(reasons).toEqual(['collapse']);
    d.resolve([leaf('late')]);
    await flush();
    expect(root(model).children).toHaveLength(0);
    expect(root(model).lazy).toBe(true);
    expect(model.loadState('0').state).toBe('idle');
  });

  it('keeps loading and caches the result when cancelOnCollapse is false', async () => {
    const d = deferred<Item[]>();
    let signal!: AbortSignal;
    const model = build(
      (_item, s) => {
        signal = s;
        return d.promise;
      },
      { cancelOnCollapse: false },
    );
    model.expand('0');
    model.collapse('0');
    expect(signal.aborted).toBe(false);
    expect(model.loadState('0').state).toBe('loading');
    d.resolve([leaf('x')]);
    await flush();
    expect(labels(model)).toEqual(['x']);
    expect(root(model).lazy).toBe(false);
  });

  it('cancelLoad aborts with reason api', () => {
    let signal!: AbortSignal;
    const reasons: TreeCancelReason[] = [];
    const model = build(
      (_item, s) => {
        signal = s;
        return new Promise<Item[]>(() => undefined);
      },
      { onLoadCancelled: (e) => reasons.push(e.reason) },
    );
    model.expand('0');
    expect(model.cancelLoad('0')).toBe(true);
    expect(model.cancelLoad('0')).toBe(false);
    expect(signal.aborted).toBe(true);
    expect(reasons).toEqual(['api']);
    expect(model.loadState('0')).toEqual({ state: 'idle', partial: false });
  });

  it('dispose aborts every pending load and blocks new ones', () => {
    const signals: AbortSignal[] = [];
    const reasons: TreeCancelReason[] = [];
    const model = build(
      (_item, s) => {
        signals.push(s);
        return new Promise<Item[]>(() => undefined);
      },
      { onLoadCancelled: (e) => reasons.push(e.reason) },
      [lazyItem('a'), lazyItem('b')],
    );
    model.expand('0');
    model.expand('1');
    model.dispose();
    expect(signals.every((s) => s.aborted)).toBe(true);
    expect(reasons).toEqual(['destroy', 'destroy']);
    model.expand('0');
    expect(signals).toHaveLength(2);
  });

  it('cancels loads of removed nodes with reason remove', () => {
    let signal!: AbortSignal;
    const reasons: TreeCancelReason[] = [];
    const model = build(
      (_item, s) => {
        signal = s;
        return new Promise<Item[]>(() => undefined);
      },
      { onLoadCancelled: (e) => reasons.push(e.reason) },
    );
    model.expand('0');
    model.setItems([lazyItem('other')]);
    expect(signal.aborted).toBe(true);
    expect(reasons).toEqual(['remove']);
  });

  it('does not treat an AbortError rejection as an error', async () => {
    const model = build(() =>
      Promise.reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
    );
    const failures: unknown[] = [];
    const guarded = build(
      () =>
        Promise.reject(
          Object.assign(new Error('aborted'), { name: 'AbortError' }),
        ),
      { onLoadError: (e) => failures.push(e) },
    );
    await model.load(root(model));
    await guarded.load(root(guarded));
    expect(model.loadState('0').state).toBe('idle');
    expect(guarded.loadState('0').state).toBe('idle');
    expect(failures).toHaveLength(0);
  });

  it('starts a fresh load when re-expanded right after cancellation', async () => {
    const first = deferred<Item[]>();
    const second = deferred<Item[]>();
    const queue = [first, second];
    const model = build(() => (queue.shift() as typeof first).promise);
    model.expand('0');
    model.collapse('0');
    model.expand('0');
    first.resolve([leaf('old')]);
    second.resolve([leaf('new')]);
    await flush();
    expect(labels(model)).toEqual(['new']);
    expect(model.loadState('0').state).toBe('idle');
  });
});

describe('TreeModel loader timeout (F09)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const hang = (): Promise<Item[]> => new Promise<Item[]>(() => undefined);

  it('aborts once at the timeout with a timeout error', async () => {
    let aborts = 0;
    const reasons: string[] = [];
    const model = build(
      (_item, s) => {
        s.addEventListener('abort', () => aborts++);
        return hang();
      },
      { loadTimeout: 3000, onLoadError: (e) => reasons.push(e.reason) },
    );
    void model.load(root(model));
    await vi.advanceTimersByTimeAsync(2999);
    expect(model.loadState('0').state).toBe('loading');
    await vi.advanceTimersByTimeAsync(1);
    const state = model.loadState('0');
    expect(state.state).toBe('error');
    expect(state.reason).toBe('timeout');
    expect(state.error).toBeInstanceOf(TreeLoadTimeoutError);
    expect(aborts).toBe(1);
    expect(reasons).toEqual(['timeout']);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(aborts).toBe(1);
    // Retry starts a new load.
    void model.load(root(model));
    expect(model.loadState('0').state).toBe('loading');
  });

  it('waits indefinitely when the timeout is off', async () => {
    const model = build(() => hang());
    void model.load(root(model));
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(model.loadState('0').state).toBe('loading');
  });

  it('lets the per-node callback override the global value', async () => {
    const model = build(() => hang(), {
      loadTimeout: 1000,
      nodeLoadTimeout: () => 5000,
    });
    void model.load(root(model));
    await vi.advanceTimersByTimeAsync(1000);
    expect(model.loadState('0').state).toBe('loading');
    await vi.advanceTimersByTimeAsync(4000);
    expect(model.loadState('0').reason).toBe('timeout');

    const off = build(() => hang(), {
      loadTimeout: 1000,
      nodeLoadTimeout: () => 0,
    });
    void off.load(root(off));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(off.loadState('0').state).toBe('loading');
  });

  it('lets the first event to settle win: result before timeout', async () => {
    const d = deferred<Item[]>();
    let signal!: AbortSignal;
    const model = build(
      (_item, s) => {
        signal = s;
        return d.promise;
      },
      { loadTimeout: 1000 },
    );
    const pending = model.load(root(model));
    d.resolve([leaf('ok')]);
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(1000);
    await pending;
    expect(signal.aborted).toBe(false);
    expect(model.loadState('0').state).toBe('idle');
    expect(labels(model)).toEqual(['ok']);
  });

  it('lets the first event to settle win: timeout before result', async () => {
    const d = deferred<Item[]>();
    const model = build(() => d.promise, { loadTimeout: 1000 });
    void model.load(root(model));
    await vi.advanceTimersByTimeAsync(1000);
    d.resolve([leaf('late')]);
    await vi.advanceTimersByTimeAsync(0);
    expect(model.loadState('0').reason).toBe('timeout');
    expect(root(model).children).toHaveLength(0);
  });

  it('applies the timeout to the whole stream and unsubscribes', async () => {
    const source = new Stream();
    const model = build(() => source, { loadTimeout: 1000 });
    void model.load(root(model));
    source.observer.next([leaf('a')]);
    await vi.advanceTimersByTimeAsync(800);
    source.observer.next([leaf('b')]);
    await vi.advanceTimersByTimeAsync(200);
    const state = model.loadState('0');
    expect(state.reason).toBe('timeout');
    expect(state.partial).toBe(true);
    expect(labels(model)).toEqual(['a', 'b']);
    expect(source.unsubscribed).toBe(1);
  });

  it('restarts the timer on each emission in idle mode', async () => {
    const source = new Stream();
    const model = build(() => source, {
      loadTimeout: 1000,
      loadTimeoutMode: 'idle',
    });
    void model.load(root(model));
    source.observer.next([leaf('a')]);
    await vi.advanceTimersByTimeAsync(800);
    source.observer.next([leaf('b')]);
    await vi.advanceTimersByTimeAsync(800);
    source.observer.next([leaf('c')]);
    expect(model.loadState('0').state).toBe('loading');
    await vi.advanceTimersByTimeAsync(1000);
    expect(model.loadState('0').reason).toBe('timeout');
    expect(labels(model)).toEqual(['a', 'b', 'c']);
  });
});