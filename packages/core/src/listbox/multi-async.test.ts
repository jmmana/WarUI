import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsyncSource, MultiValueResolver, RequestLog } from './index.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

interface User {
  id: number;
  name: string;
}

describe('MultiValueResolver', () => {
  function make(
    fetch: (keys: readonly number[]) => Promise<User[]>,
    known: User[] = [],
    batchSize?: number,
  ) {
    const onChange = vi.fn();
    const fetchSpy = vi.fn((keys: readonly number[]) => fetch(keys));
    const resolver = new MultiValueResolver<User, number>({
      known: (k) => known.find((u) => u.id === k),
      fetch: fetchSpy,
      keyOf: (u) => u.id,
      onChange,
      ...(batchSize ? { batchSize } : {}),
    });
    return { resolver, fetchSpy, onChange };
  }

  it('uses loaded options first and fetches only the rest, once', async () => {
    const { resolver, fetchSpy } = make(
      (keys) => Promise.resolve(keys.map((id) => ({ id, name: `U${id}` }))),
      [{ id: 1, name: 'One' }],
    );
    const first = resolver.resolve([1, 2]);
    expect(first.map((c) => c.status)).toEqual(['resolved', 'loading']);
    resolver.resolve([1, 2]);
    await tick();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith([2], expect.any(AbortSignal));
    expect(resolver.resolve([1, 2]).map((c) => c.status)).toEqual([
      'resolved',
      'resolved',
    ]);
  });

  it('marks keys the server does not return as unresolved', async () => {
    const { resolver } = make(() => Promise.resolve([]));
    resolver.resolve([9]);
    await tick();
    expect(resolver.resolve([9])[0]?.status).toBe('unresolved');
  });

  it('marks failures and retries them', async () => {
    let fail = true;
    const { resolver } = make((keys) =>
      fail
        ? Promise.reject(new Error('x'))
        : Promise.resolve(keys.map((id) => ({ id, name: 'ok' }))),
    );
    resolver.resolve([5]);
    await tick();
    expect(resolver.resolve([5])[0]).toMatchObject({ status: 'failed' });
    fail = false;
    resolver.retry();
    await tick();
    expect(resolver.resolve([5])[0]).toMatchObject({
      status: 'resolved',
      item: { name: 'ok' },
    });
  });

  it('batches requests', async () => {
    const { resolver, fetchSpy } = make(
      (keys) => Promise.resolve(keys.map((id) => ({ id, name: '' }))),
      [],
      2,
    );
    resolver.resolve([1, 2, 3, 4, 5]);
    await tick();
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it('reset drops results of an older generation', async () => {
    const { resolver } = make(() => Promise.resolve([{ id: 1, name: 'a' }]));
    resolver.resolve([1]);
    resolver.reset();
    await tick();
    expect(resolver.resolve([1])[0]?.status).toBe('loading');
  });
});

describe('AsyncSource params and page dedupe', () => {
  it('refetches when params change and keeps one cache per params', async () => {
    const calls: unknown[] = [];
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        calls.push(c.params);
        return [`r-${JSON.stringify(c.params)}`];
      },
      debounceMs: 0,
      cache: true,
      params: { team: 1 },
    });
    s.input('a');
    await tick();
    s.setParams({ team: 2 });
    await tick();
    expect(s.results).toEqual(['r-{"team":2}']);
    s.setParams({ team: 1 });
    expect(calls).toEqual([{ team: 1 }, { team: 2 }]);
    expect(s.results).toEqual(['r-{"team":1}']);
    s.setParams({ team: 1 });
    expect(calls).toHaveLength(2);
  });

  it('does not repeat items across pages', async () => {
    const pages = [
      { items: [{ id: 1 }, { id: 2 }], nextCursor: 'c' },
      { items: [{ id: 2 }, { id: 3 }] },
    ];
    let n = 0;
    const s = new AsyncSource<{ id: number }>({
      dataSource: () => pages[n++] ?? { items: [] },
      debounceMs: 0,
      dedupeKey: (i) => i.id,
    });
    s.input('a');
    await tick();
    s.loadMore();
    await tick();
    expect(s.results.map((i) => i.id)).toEqual([1, 2, 3]);
  });
});

describe('RequestLog', () => {
  it('records events in a bounded buffer', async () => {
    const log = new RequestLog(2, () => 1);
    const s = new AsyncSource<string>({
      dataSource: () => ['x'],
      debounceMs: 0,
      ...log.hooks(),
    });
    s.input('a');
    await tick();
    s.input('b');
    await tick();
    expect(log.log).toHaveLength(2);
    expect(log.log.map((e) => e.type)).toEqual(['start', 'end']);
    log.clear();
    expect(log.log).toEqual([]);
  });
});
