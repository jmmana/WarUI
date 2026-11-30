import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  AsyncSource,
  LruCache,
  type CachedPage,
  type FetchContext,
} from './index.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const settle = async () => {
  await vi.advanceTimersByTimeAsync(0);
};

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('A02-F09 async function source', () => {
  test('aborts the previous signal before a new request and discards stale results', async () => {
    const contexts: FetchContext[] = [];
    const pending: ReturnType<typeof deferred<string[]>>[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: (ctx) => {
        contexts.push(ctx);
        const d = deferred<string[]>();
        pending.push(d);
        return d.promise;
      },
    });
    source.input('a');
    source.input('ab');
    expect(contexts[0]?.signal.aborted).toBe(true);
    expect(contexts[1]?.signal.aborted).toBe(false);
    pending[1]?.resolve(['second']);
    await settle();
    pending[0]?.resolve(['first']);
    await settle();
    expect(source.results).toEqual(['second']);
  });

  test('loading spans requestStart to the latest requestEnd', async () => {
    const events: string[] = [];
    const d = deferred<string[]>();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => d.promise,
      onRequestStart: ({ query }) => events.push(`start:${query}`),
      onRequestEnd: ({ query, ok }) => events.push(`end:${query}:${ok}`),
    });
    source.input('x');
    expect(source.loading).toBe(true);
    d.resolve(['x1']);
    await settle();
    expect(source.loading).toBe(false);
    expect(events).toEqual(['start:x', 'end:x:true']);
  });

  test('abort rejections are not errors', async () => {
    const onRequestError = vi.fn();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      onRequestError,
      dataSource: ({ signal, query }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
          if (query === 'b') resolve(['b']);
        }),
    });
    source.input('a');
    source.input('b');
    await settle();
    expect(onRequestError).not.toHaveBeenCalled();
    expect(source.results).toEqual(['b']);
  });

  test('a source that ignores the signal still cannot overwrite newer results', async () => {
    const pending: ReturnType<typeof deferred<string[]>>[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => {
        const d = deferred<string[]>();
        pending.push(d);
        return d.promise;
      },
    });
    source.input('a');
    source.input('b');
    pending[1]?.resolve(['b']);
    await settle();
    pending[0]?.reject(new Error('late'));
    await settle();
    expect(source.state).toBe('ready');
    expect(source.results).toEqual(['b']);
  });

  test('synchronous return values are wrapped; a throw becomes an error', async () => {
    const sync = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => ['x'],
    });
    sync.input('q');
    await settle();
    expect(sync.results).toEqual(['x']);
    const throwing = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => {
        throw new Error('sync');
      },
    });
    throwing.input('q');
    await settle();
    expect(throwing.state).toBe('error');
  });

  test('a non-array result is an error, not a crash', async () => {
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: (() => Promise.resolve({ nope: true })) as never,
    });
    source.input('q');
    await settle();
    expect(source.state).toBe('error');
    expect(source.error).toBeInstanceOf(TypeError);
  });
});

describe('A02-F10 debounce and minimum length', () => {
  test('typing quickly with debounceMs=250 makes exactly one call', async () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({ debounceMs: 250, dataSource });
    for (const text of ['a', 'ab', 'abc', 'abcd']) {
      source.input(text);
      await vi.advanceTimersByTimeAsync(50);
    }
    expect(dataSource).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(250);
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(dataSource).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'abcd' }),
    );
  });

  test('debounceMs=0 calls on every input', () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({ debounceMs: 0, dataSource });
    source.input('a');
    source.input('ab');
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('queries below minLength make no calls and expose the message', () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({
      debounceMs: 0,
      minLength: 3,
      minLengthMessage: 'Type 3 characters',
      dataSource,
    });
    source.input('ab');
    source.input('  a  ');
    expect(dataSource).not.toHaveBeenCalled();
    expect(source.state).toBe('short');
    expect(source.message).toBe('Type 3 characters');
    source.input('abc');
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(source.message).toBe('');
  });

  test('deleting below minLength aborts the in-flight request', () => {
    let signal!: AbortSignal;
    const source = new AsyncSource<string>({
      debounceMs: 0,
      minLength: 2,
      dataSource: (ctx) => {
        signal = ctx.signal;
        return new Promise(() => {});
      },
    });
    source.input('ab');
    source.input('a');
    expect(signal.aborted).toBe(true);
    expect(source.loading).toBe(false);
  });

  test('IME composition does not fetch until it ends', async () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({ debounceMs: 100, dataSource });
    source.input('に', true);
    await vi.advanceTimersByTimeAsync(500);
    expect(dataSource).not.toHaveBeenCalled();
    source.input('日本', false);
    await vi.advanceTimersByTimeAsync(100);
    expect(dataSource).toHaveBeenCalledTimes(1);
  });

  test('a pending debounce is dropped when composition starts again', async () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({ debounceMs: 100, dataSource });
    source.input('a');
    source.input('ab', true);
    await vi.advanceTimersByTimeAsync(200);
    expect(dataSource).not.toHaveBeenCalled();
  });

  test('fetchOnFocus fetches the current query immediately', () => {
    const dataSource = vi.fn(() => ['x']);
    const off = new AsyncSource<string>({ dataSource });
    off.focus();
    expect(dataSource).not.toHaveBeenCalled();
    const on = new AsyncSource<string>({ fetchOnFocus: true, dataSource });
    on.focus();
    expect(dataSource).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'focus' }),
    );
  });

  test('cancel aborts and clears the pending debounce', async () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({ debounceMs: 100, dataSource });
    source.input('a');
    source.cancel();
    await vi.advanceTimersByTimeAsync(200);
    expect(dataSource).not.toHaveBeenCalled();
    expect(source.state).toBe('idle');
  });
});

describe('A02-F11 loading, empty, error and retry', () => {
  test('exposes the data-state values', async () => {
    const answers: string[][] = [['a'], []];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => Promise.resolve(answers.shift() ?? []),
    });
    expect(source.state).toBe('idle');
    source.input('q');
    expect(source.state).toBe('loading');
    await settle();
    expect(source.state).toBe('ready');
    source.input('zz');
    await settle();
    expect(source.state).toBe('empty');
  });

  test('requestError carries the error and the query; non-Error rejections are kept as-is', async () => {
    const errors: unknown[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      onRequestError: (d) => errors.push(d),
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
      dataSource: () => Promise.reject('plain string'),
    });
    source.input(' q ');
    await settle();
    expect(errors).toEqual([{ query: 'q', error: 'plain string' }]);
    expect(source.state).toBe('error');
    expect(source.error).toBe('plain string');
  });

  test('retry repeats the last query and bypasses the cache', async () => {
    let calls = 0;
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache: true,
      dataSource: () => {
        calls++;
        return calls === 1
          ? Promise.reject(new Error('x'))
          : Promise.resolve(['ok']);
      },
    });
    source.input('q');
    await settle();
    expect(source.state).toBe('error');
    source.retry();
    await settle();
    expect(source.results).toEqual(['ok']);
    source.retry();
    await settle();
    expect(calls).toBe(3);
  });

  test('earlier results stay visible when a later request fails', async () => {
    const answers = [
      () => Promise.resolve(['kept']),
      () => Promise.reject(new Error('x')),
    ];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => answers.shift()!(),
    });
    source.input('a');
    await settle();
    source.input('ab');
    await settle();
    expect(source.state).toBe('error');
    expect(source.results).toEqual(['kept']);
  });

  test('rapid retries only surface the last result', async () => {
    const pending: ReturnType<typeof deferred<string[]>>[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => {
        const d = deferred<string[]>();
        pending.push(d);
        return d.promise;
      },
    });
    source.input('q');
    source.retry();
    source.retry();
    pending[2]?.resolve(['last']);
    pending[0]?.resolve(['first']);
    await settle();
    expect(source.results).toEqual(['last']);
  });

  test('notifies subscribers on every state change', async () => {
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => ['x'],
    });
    const listener = vi.fn();
    const off = source.subscribe(listener);
    source.input('q');
    await settle();
    off();
    source.input('qq');
    await settle();
    expect(listener.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});

describe('A02-F12 async result caching', () => {
  const make = (
    cache: ConstructorParameters<typeof AsyncSource<string>>[0]['cache'],
    extra = {},
  ) => {
    const dataSource = vi.fn((ctx: FetchContext) =>
      Promise.resolve([ctx.query]),
    );
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache,
      dataSource,
      ...extra,
    });
    return { source, dataSource };
  };

  test('default keys are trimmed and case-normalized', async () => {
    const { source, dataSource } = make(true);
    source.input('Paris');
    await settle();
    source.input('  paris ');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(source.results).toEqual(['Paris']);
  });

  test('caching is off unless enabled', async () => {
    const { source, dataSource } = make(undefined);
    source.input('a');
    await settle();
    source.input('a');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('a custom cacheKey overrides the default and can include external filters', async () => {
    let filter = 'x';
    const { source, dataSource } = make(true, {
      cacheKey: (q: string) => `${filter}|${q}`,
    });
    source.input('a');
    await settle();
    filter = 'y';
    source.input('a');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('evicts the least recently used entry beyond maxEntries', async () => {
    const { source, dataSource } = make({ maxEntries: 2 });
    for (const q of ['a', 'b']) {
      source.input(q);
      await settle();
    }
    source.input('a');
    await settle();
    source.input('c');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(3);
    source.input('a');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(3);
    source.input('b');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(4);
  });

  test('failed responses are never cached', async () => {
    let fail = true;
    const dataSource = vi.fn(() =>
      fail ? Promise.reject(new Error('x')) : Promise.resolve(['ok']),
    );
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache: true,
      dataSource,
    });
    source.input('a');
    await settle();
    fail = false;
    source.input('a');
    await settle();
    expect(source.results).toEqual(['ok']);
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('ttlMs expires entries', async () => {
    let now = 0;
    const store = new LruCache<CachedPage<string>>({
      ttlMs: 100,
      now: () => now,
    });
    const { source, dataSource } = make({ store });
    source.input('a');
    await settle();
    now = 99;
    source.input('a');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(1);
    now = 101;
    source.input('a');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('an injected store is shared across instances and clearCache empties it', async () => {
    const store = new LruCache<CachedPage<string>>();
    const a = make({ store });
    const b = make({ store });
    a.source.input('q');
    await settle();
    b.source.input('q');
    await settle();
    expect(a.dataSource).toHaveBeenCalledTimes(1);
    expect(b.dataSource).not.toHaveBeenCalled();
    expect(b.source.results).toEqual(['q']);
    a.source.clearCache();
    expect(store.size).toBe(0);
  });

  test('LruCache basics: delete, overwrite and recency', () => {
    const cache = new LruCache<number>({ maxEntries: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.set('c', 3);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(1);
    cache.set('a', 9);
    expect(cache.get('a')).toBe(9);
    cache.delete('a');
    expect(cache.get('a')).toBeUndefined();
  });
});

describe('A02-F13 subscribable sources', () => {
  function subject<V>() {
    const observers = new Set<{
      next: (v: V) => void;
      error?: (e: unknown) => void;
      complete?: () => void;
    }>();
    const unsubscribed = vi.fn();
    return {
      observers,
      unsubscribed,
      source: {
        subscribe(observer: {
          next: (v: V) => void;
          error?: (e: unknown) => void;
          complete?: () => void;
        }) {
          observers.add(observer);
          return {
            unsubscribe: () => {
              observers.delete(observer);
              unsubscribed();
            },
          };
        },
      },
      emit: (v: V) => observers.forEach((o) => o.next(v)),
    };
  }

  test('accepts any object with subscribe and renders only the latest emission', async () => {
    const s = subject<string[]>();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => s.source,
    });
    source.input('q');
    await settle();
    s.emit(['a']);
    s.emit(['b', 'c']);
    expect(source.results).toEqual(['b', 'c']);
    expect(source.partialLoading).toBe(true);
  });

  test('completion ends partial loading and fires sourceComplete', async () => {
    const s = subject<string[]>();
    const onSourceComplete = vi.fn();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => s.source,
      onSourceComplete,
    });
    source.input('q');
    await settle();
    s.emit(['a']);
    [...s.observers].forEach((o) => o.complete?.());
    expect(source.partialLoading).toBe(false);
    expect(onSourceComplete).toHaveBeenCalledTimes(1);
  });

  test('unsubscribes when the query changes, the source is replaced and on dispose', async () => {
    const s = subject<string[]>();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => s.source,
    });
    source.input('a');
    await settle();
    source.input('ab');
    await settle();
    expect(s.unsubscribed).toHaveBeenCalledTimes(1);
    source.setDataSource(() => ['static']);
    await settle();
    expect(s.unsubscribed).toHaveBeenCalledTimes(2);
    expect(source.results).toEqual(['static']);
    const t = subject<string[]>();
    const other = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => t.source,
    });
    other.input('q');
    await settle();
    other.dispose();
    expect(t.unsubscribed).toHaveBeenCalledTimes(1);
  });

  test('errors surface as an error state and release the subscription', async () => {
    const s = subject<string[]>();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => s.source,
    });
    source.input('q');
    await settle();
    [...s.observers].forEach((o) => o.error?.(new Error('x')));
    expect(source.state).toBe('error');
    expect(s.unsubscribed).toHaveBeenCalledTimes(1);
  });

  test('a source that emits synchronously is still released and a bare observable object works as data', async () => {
    const unsubscribed = vi.fn();
    const sync = {
      subscribe(o: { next: (v: string[]) => void }) {
        o.next(['sync']);
        return { unsubscribe: unsubscribed };
      },
    };
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: sync,
    });
    source.input('q');
    await settle();
    expect(source.results).toEqual(['sync']);
    source.cancel();
    expect(unsubscribed).toHaveBeenCalled();
  });

  test('a teardown function returned by subscribe is supported', async () => {
    const teardown = vi.fn();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => ({ subscribe: () => teardown }),
    });
    source.input('q');
    await settle();
    source.cancel();
    expect(teardown).toHaveBeenCalledTimes(1);
  });
});

describe('A02-F14 streaming results', () => {
  async function* batches(...groups: string[][]) {
    for (const group of groups) {
      await Promise.resolve();
      yield group;
    }
  }

  test('appends batches, reports cumulative counts and clears partialLoading at the end', async () => {
    const seen: [number, number][] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => batches(['a', 'b'], ['c']),
      onBatchReceived: ({ batch, count }) => seen.push([batch.length, count]),
    });
    source.input('q');
    await settle();
    expect(source.results).toEqual(['a', 'b', 'c']);
    expect(seen).toEqual([
      [2, 2],
      [1, 3],
    ]);
    expect(source.partialLoading).toBe(false);
    expect(source.state).toBe('ready');
  });

  test('partialLoading stays true until the iterator finishes', async () => {
    const gate = deferred<void>();
    async function* slow() {
      yield ['a'];
      await gate.promise;
      yield ['b'];
    }
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => slow(),
    });
    source.input('q');
    await settle();
    expect(source.partialLoading).toBe(true);
    expect(source.results).toEqual(['a']);
    gate.resolve();
    await settle();
    expect(source.partialLoading).toBe(false);
  });

  test('return() is called when the query changes and on dispose', async () => {
    const returned = vi.fn();
    const make = (): AsyncIterable<string[]> => ({
      [Symbol.asyncIterator]: () => ({
        next: () => new Promise(() => {}),
        return: () => {
          returned();
          return Promise.resolve({ done: true as const, value: undefined });
        },
      }),
    });
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => make(),
    });
    source.input('a');
    await settle();
    source.input('ab');
    await settle();
    expect(returned).toHaveBeenCalledTimes(1);
    source.dispose();
    expect(returned).toHaveBeenCalledTimes(2);
  });

  test('replace mode shows only the latest batch', async () => {
    const source = new AsyncSource<string>({
      debounceMs: 0,
      streamMode: 'replace',
      dataSource: () => batches(['a'], ['b']),
    });
    source.input('q');
    await settle();
    expect(source.results).toEqual(['b']);
  });

  test('an iterator that throws becomes an error and an empty stream becomes empty', async () => {
    async function* broken() {
      await Promise.resolve();
      yield ['a'];
      throw new Error('boom');
    }
    const failing = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => broken(),
    });
    failing.input('q');
    await settle();
    expect(failing.state).toBe('error');
    expect(failing.results).toEqual(['a']);
    const empty = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => batches(),
    });
    empty.input('q');
    await settle();
    expect(empty.state).toBe('empty');
  });
});

describe('A02-F15 paging and load-more', () => {
  const pages = (calls: FetchContext[]) => (ctx: FetchContext) => {
    calls.push(ctx);
    const start = ctx.cursor === undefined ? 0 : Number(ctx.cursor);
    const items = Array.from({ length: 2 }, (_, i) => `item${start + i}`);
    return Promise.resolve({
      items,
      nextCursor: start + 2 < 6 ? start + 2 : null,
      total: 6,
    });
  };

  test('passes cursor, offset and pageSize and appends pages', async () => {
    const calls: FetchContext[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      pageSize: 2,
      dataSource: pages(calls),
    });
    source.input('q');
    await settle();
    expect(source.hasMore).toBe(true);
    expect(source.total).toBe(6);
    source.loadMore();
    await settle();
    source.loadMore();
    await settle();
    expect(source.results).toHaveLength(6);
    expect(source.hasMore).toBe(false);
    expect(
      calls.map((c) => [c.cursor, c.offset, c.pageSize, c.reason]),
    ).toEqual([
      [undefined, 0, 2, 'input'],
      [2, 2, 2, 'loadMore'],
      [4, 4, 2, 'loadMore'],
    ]);
  });

  test('concurrent load-more requests are prevented and exhausted lists ignore it', async () => {
    const calls: FetchContext[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: pages(calls),
    });
    source.input('q');
    await settle();
    source.loadMore();
    source.loadMore();
    expect(source.loadingMoreItems).toBe(true);
    await settle();
    expect(calls).toHaveLength(2);
    source.loadMore();
    await settle();
    source.loadMore();
    expect(calls).toHaveLength(3);
  });

  test('a page error keeps the loaded pages, sets pageError and can be retried', async () => {
    let fail = true;
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: (ctx) =>
        ctx.reason === 'loadMore' && fail
          ? Promise.reject(new Error('page'))
          : Promise.resolve({ items: [ctx.reason], nextCursor: 1 }),
    });
    source.input('q');
    await settle();
    source.loadMore();
    await settle();
    expect(source.pageError).toBeInstanceOf(Error);
    expect(source.results).toEqual(['input']);
    expect(source.state).toBe('ready');
    fail = false;
    source.loadMore();
    await settle();
    expect(source.pageError).toBeUndefined();
    expect(source.results).toEqual(['input', 'loadMore']);
  });

  test('a new query discards a late page and resets paging', async () => {
    const late = deferred<{ items: string[]; nextCursor: number }>();
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: (ctx) =>
        ctx.reason === 'loadMore'
          ? late.promise
          : Promise.resolve({ items: [ctx.query], nextCursor: 1 }),
    });
    source.input('a');
    await settle();
    source.loadMore();
    source.input('b');
    await settle();
    late.resolve({ items: ['stale'], nextCursor: 9 });
    await settle();
    expect(source.results).toEqual(['b']);
    expect(source.loadingMoreItems).toBe(false);
  });

  test('plain arrays have no more pages; paging metadata is cached', async () => {
    const dataSource = vi.fn((ctx: FetchContext) =>
      Promise.resolve({ items: [ctx.query], nextCursor: 'n', total: 10 }),
    );
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache: true,
      dataSource,
    });
    source.input('q');
    await settle();
    source.input('q');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(source.hasMore).toBe(true);
    expect(source.total).toBe(10);
    const flat = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => ['x'],
    });
    flat.input('q');
    await settle();
    expect(flat.hasMore).toBe(false);
  });
});
