import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AsyncSource, LruCache, type FetchContext } from './index.js';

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
      dataSource: (() => Promise.resolve({ items: [] })) as never,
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
    const store = new LruCache<readonly string[]>({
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
    const store = new LruCache<readonly string[]>();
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
