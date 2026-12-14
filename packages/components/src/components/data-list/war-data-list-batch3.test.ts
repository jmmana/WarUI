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

describe('WarDataList DATA-A01-F19 optimistic updates', () => {
  const comments = () => [
    { id: 1, name: 'one' },
    { id: 2, name: 'two' },
    { id: 3, name: 'three' },
  ];
  const names = (list: WarDataList) =>
    (list.items as { name: string }[]).map((item) => item.name);

  it('applies at once, marks pending and replaces the temp key on success', async () => {
    const list = create();
    list.items = comments();
    await settle(list);
    let finish!: (value: unknown) => void;
    const settled: unknown[] = [];
    list.addEventListener('mutationSettled', (e) =>
      settled.push((e as CustomEvent).detail),
    );
    const done = list.mutate({
      type: 'add',
      key: 'tmp',
      item: { id: 'tmp', name: 'new' },
      commit: () => new Promise((resolve) => (finish = resolve)),
    });
    await settle(list);
    expect(names(list)).toEqual(['one', 'two', 'three', 'new']);
    expect(list.pendingKeys.has('tmp')).toBe(true);
    const row = list.shadowRoot!.querySelectorAll('[role="listitem"]')[3]!;
    expect(row.getAttribute('aria-busy')).toBe('true');
    finish({ id: 4, name: 'new' });
    expect((await done).status).toBe('committed');
    expect(list.pendingKeys.size).toBe(0);
    expect((list.items[3] as { id: number }).id).toBe(4);
    expect(settled).toHaveLength(1);
  });

  it('rolls back add, update and remove to the exact previous state', async () => {
    const list = create();
    list.items = comments();
    list.selectedKeys = [2];
    await settle(list);
    const fail = () => Promise.reject(new Error('no'));
    expect(
      (await list.mutate({ type: 'remove', key: 2, commit: fail })).status,
    ).toBe('rolledBack');
    expect(names(list)).toEqual(['one', 'two', 'three']);
    expect(list.selectedKeys).toEqual([2]);
    await list.mutate({
      type: 'update',
      key: 1,
      item: { id: 1, name: 'x' },
      commit: fail,
    });
    expect(names(list)).toEqual(['one', 'two', 'three']);
    await list.mutate({
      type: 'add',
      key: 9,
      item: { id: 9, name: 'n' },
      index: 0,
      commit: fail,
    });
    expect(names(list)).toEqual(['one', 'two', 'three']);
    await settle(list);
    const status = list.shadowRoot!.querySelector(
      '.sr-only[aria-live="polite"]',
    );
    expect(status?.textContent).toContain('reverted');
  });

  it('rolls back independent keys independently and queues per key', async () => {
    const list = create();
    list.items = comments();
    await settle(list);
    const order: string[] = [];
    const a = list.mutate({
      type: 'remove',
      key: 1,
      commit: () => Promise.reject(new Error('a')),
    });
    const b = list.mutate({
      type: 'remove',
      key: 3,
      commit: () => Promise.resolve(),
    });
    const c = list.mutate({
      type: 'update',
      key: 1,
      item: { id: 1, name: 'two-step' },
      commit: () => {
        order.push('c');
        return undefined;
      },
    });
    const results = await Promise.all([a, b, c]);
    expect(results.map((r) => r.status)).toEqual([
      'rolledBack',
      'committed',
      'committed',
    ]);
    expect(names(list)).toEqual(['two-step', 'two']);
  });
});

describe('WarDataList DATA-A01-F20 state-preserving refresh', () => {
  const tickets = (ids: number[]) => ids.map((id) => ({ id, name: `T${id}` }));

  it('restores selection by key on source swap and reports dropped keys', async () => {
    const list = create();
    list.dataProvider = () => ({ items: tickets([1, 2, 3]) });
    await settle(list);
    list.selectedKeys = [2, 3];
    const details: { restoredKeys: number[]; droppedKeys: number[] }[] = [];
    list.addEventListener('stateRestore', (e) =>
      details.push(
        (e as CustomEvent<{ restoredKeys: number[]; droppedKeys: number[] }>)
          .detail,
      ),
    );
    list.dataProvider = () => ({ items: tickets([3, 4]) });
    await settle(list);
    expect(list.selectedKeys).toEqual([3]);
    expect(details).toHaveLength(1);
    expect(details[0]!.restoredKeys).toEqual([3]);
    expect(details[0]!.droppedKeys).toEqual([2]);
  });

  it('keeps the anchored row at the same offset and honours preserve.scroll', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(
      function (this: HTMLElement) {
        return Number(this.dataset.index ?? 0) * 10;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(10);
    let ids = [1, 2, 3, 4, 5, 6];
    const list = create();
    list.dataProvider = () => ({ items: tickets(ids) });
    await settle(list);
    const view = list.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
    view.scrollTop = 32; // row 4 (index 3) partly visible, offset -2
    ids = [90, 91, ...ids]; // two inserted above
    list.refresh();
    await settle(list);
    expect(view.scrollTop).toBe(52);
    view.scrollTop = 32;
    list.refresh({ preserve: { scroll: false } });
    await settle(list);
    expect(view.scrollTop).toBe(32);
  });

  it('moves focus to the nearest neighbour when the focused item is gone', async () => {
    let ids = [1, 2, 3];
    const list = create();
    list.dataProvider = () => ({ items: tickets(ids) });
    await settle(list);
    const row =
      list.shadowRoot!.querySelectorAll<HTMLElement>('[role="listitem"]')[1]!;
    row.focus();
    ids = [1, 3];
    list.refresh();
    await settle(list);
    expect(list.shadowRoot!.activeElement?.getAttribute('data-index')).toBe(
      '1',
    );
  });

  it('reload clears the cache while refresh may serve it', async () => {
    const provider = vi.fn(() => Promise.resolve({ items: tickets([1]) }));
    const list = create();
    list.cache = { ttl: 100000 };
    list.dataProvider = provider;
    await settle(list);
    list.refresh();
    await settle(list);
    expect(provider).toHaveBeenCalledTimes(1);
    list.reload();
    await settle(list);
    expect(provider).toHaveBeenCalledTimes(2);
  });
});

const wait = async (list: WarDataList) => {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 2));
    await list.updateComplete;
  }
};

describe('WarDataList DATA-A01-F15 windowed range loading', () => {
  const makeProvider = (calls: number[]) => (r: WarDataListRequest) => {
    calls.push(r.start / r.count);
    return {
      items: Array.from({ length: r.count }, (_, i) => ({
        id: r.start + i,
        name: `Row ${r.start + i}`,
      })),
      total: 1000,
    };
  };
  const setup = async (over: { buffer?: number; cache?: number } = {}) => {
    const calls: number[] = [];
    const list = create();
    list.virtualize = true;
    list.pageSize = 10;
    list.viewportCount = 10;
    list.rangeBuffer = over.buffer ?? 0;
    list.pageCacheSize = over.cache ?? 3;
    list.dataProvider = makeProvider(calls);
    await wait(list);
    return { list, calls };
  };
  const rowEls = (list: WarDataList) => [
    ...list.shadowRoot!.querySelectorAll<HTMLElement>('[role="listitem"]'),
  ];

  it('loads only the pages covering the window plus buffer', async () => {
    const { list, calls } = await setup({ buffer: 10 });
    expect(list.total).toBe(1000);
    // visible 0-9 with buffer 10 covers pages 0 and 1 (ceil((10+2*10)/10)=3 max)
    expect(new Set(calls)).toEqual(new Set([0, 1]));
    expect(rowEls(list)).toHaveLength(10);
    expect(rowEls(list)[0]!.textContent).toContain('Row 0');
  });

  it('shows placeholders at once after a far jump and fills them in', async () => {
    const { list, calls } = await setup();
    calls.length = 0;
    list.jumpTo(500);
    await list.updateComplete;
    let first = rowEls(list)[0]!;
    expect(first.getAttribute('aria-busy')).toBe('true');
    expect(first.getAttribute('tabindex')).toBe('-1');
    expect(first.getAttribute('aria-posinset')).toBe('501');
    await wait(list);
    await wait(list);
    first = rowEls(list)[0]!;
    expect(first.getAttribute('aria-busy')).toBe('false');
    expect(first.textContent).toContain('Row 500');
    expect(calls).toEqual([50]);
  });

  it('aborts requests for ranges scrolled past and bounds the cache', async () => {
    const aborted: number[] = [];
    const list = create();
    list.virtualize = true;
    list.pageSize = 10;
    list.viewportCount = 10;
    list.rangeBuffer = 0;
    list.pageCacheSize = 2;
    list.scrollDebounce = 0;
    list.dataProvider = (r) => {
      r.signal.addEventListener('abort', () => aborted.push(r.start / 10));
      return r.start === 0
        ? {
            items: Array.from({ length: 10 }, (_, id) => ({ id })),
            total: 1000,
          }
        : new Promise(() => undefined);
    };
    await wait(list);
    list.jumpTo(100);
    await new Promise((resolve) => setTimeout(resolve, 5));
    list.jumpTo(200);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(aborted).toContain(10);
    const loader = (
      list as unknown as { rangeLoader: { cachedPages: number[] } }
    ).rangeLoader;
    expect(loader.cachedPages.length).toBeLessThanOrEqual(2);
  });

  it('evicts least recently used pages and refetches revisited ones', async () => {
    const { list, calls } = await setup({ cache: 2 });
    for (const target of [100, 200, 300]) {
      list.jumpTo(target);
      await wait(list);
      await wait(list);
    }
    calls.length = 0;
    list.jumpTo(0);
    await wait(list);
    await wait(list);
    expect(calls).toEqual([0]);
  });
});
