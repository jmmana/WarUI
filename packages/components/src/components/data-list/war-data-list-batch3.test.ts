import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import { WarDataListCache, cacheKey } from './cache.js';
import type { WarDataListRequest } from './types.js';

const create = () => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.loadingDelay = 0;
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const request = (
  over: Partial<WarDataListRequest> = {},
): WarDataListRequest => ({
  start: 0,
  count: 10,
  sort: undefined,
  filter: undefined,
  cursor: undefined,
  signal: new AbortController().signal,
  ...over,
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('WarDataList DATA-A01-F18 cache', () => {
  it('normalizes key order and deduplicates concurrent requests', async () => {
    expect(cacheKey(request({ filter: { a: 1, b: 2 } }))).toBe(
      cacheKey(request({ filter: { b: 2, a: 1 } })),
    );
    const provider = vi.fn(() => Promise.resolve({ items: [1] }));
    const cache = new WarDataListCache({ ttl: 1000 });
    await Promise.all([
      cache.get(provider, request()),
      cache.get(provider, request()),
    ]);
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it('expires after ttl, evicts by LRU and never caches errors', async () => {
    let now = 0;
    const provider = vi.fn((r: WarDataListRequest) =>
      Promise.resolve({ items: [r.start] }),
    );
    const cache = new WarDataListCache({ ttl: 100, maxEntries: 2 }, () => now);
    await cache.get(provider, request());
    now = 50;
    expect((await cache.get(provider, request())).status).toBe('hit');
    now = 200;
    expect((await cache.get(provider, request())).status).toBe('miss');
    await cache.get(provider, request({ start: 1 }));
    await cache.get(provider, request({ start: 2 }));
    expect(cache.size).toBe(2);
    const failing = vi.fn(() => Promise.reject(new Error('x')));
    await expect(cache.get(failing, request({ start: 9 }))).rejects.toThrow(
      'x',
    );
    await expect(cache.get(failing, request({ start: 9 }))).rejects.toThrow(
      'x',
    );
    expect(failing).toHaveBeenCalledTimes(2);
  });

  it('invalidates only matching entries', async () => {
    const provider = () => Promise.resolve({ items: [] });
    const cache = new WarDataListCache({});
    await cache.get(provider, request({ filter: 'a' }));
    await cache.get(provider, request({ filter: 'b' }));
    const removed = cache.invalidate(
      (params) => (params as { filter: unknown }).filter === 'a',
    );
    expect(removed).toBe(1);
    expect(cache.size).toBe(1);
  });

  it('serves stale data and applies fresh data when revalidated', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(0);
    let version = 1;
    const list = create();
    const hits: unknown[] = [];
    list.addEventListener('cacheHit', (e) =>
      hits.push((e as CustomEvent).detail),
    );
    list.cache = { ttl: 10, staleWhileRevalidate: true };
    list.dataProvider = () =>
      Promise.resolve({ items: [{ id: 1, name: `v${version}` }], total: 1 });
    await settle(list);
    list.filter = 'x';
    await settle(list);
    vi.setSystemTime(100);
    version = 2;
    list.filter = undefined;
    await settle(list);
    await settle(list);
    expect(hits.length).toBeGreaterThan(0);
    expect(list.items).toEqual([{ id: 1, name: 'v2' }]);
    expect(list.revalidating).toBe(false);
    expect(list.invalidateCache()).toBeGreaterThan(0);
  });
});
