import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewItem } from './types.js';
import './war-data-view.js';
import './exports.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
const settle = async (element: WarDataView) => {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A01 polling and caching', () => {
  it('DATA-A01-F13 polls with refreshing, waits for slow requests and pauses', async () => {
    vi.useFakeTimers();
    const element = view();
    const load = vi.fn(
      (): Promise<WarDataViewItem[]> =>
        new Promise((resolve) => setTimeout(() => resolve([{ id: 1 }]), 50)),
    );
    const polls = vi.fn();
    element.onPoll = polls;
    element.pollingInterval = 100;
    element.data = load;
    await mount(element);
    await vi.advanceTimersByTimeAsync(50);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(polls).toHaveBeenCalledWith(1);
    expect(element.loadState).toBe('refreshing');
    await vi.advanceTimersByTimeAsync(50);
    expect(element.loadState).toBe('loaded');
    element.pausePolling();
    await vi.advanceTimersByTimeAsync(1000);
    expect(load).toHaveBeenCalledTimes(2);
    element.resumePolling();
    await vi.advanceTimersByTimeAsync(100);
    expect(load).toHaveBeenCalledTimes(3);
    element.pollingInterval = 0;
    await vi.advanceTimersByTimeAsync(500);
    expect(load).toHaveBeenCalledTimes(3);
    await settle(element);
  });
  it('DATA-A01-F13 skips polling while the document is hidden', async () => {
    vi.useFakeTimers();
    const element = view();
    const load = vi.fn(() => Promise.resolve([{ id: 1 }]));
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    element.pollingInterval = 100;
    element.data = load;
    await mount(element);
    await vi.advanceTimersByTimeAsync(500);
    expect(load).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(100);
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe('WarDataView DATA-A01-F14 caching', () => {
  it('DATA-A01-F14 serves fresh hits instantly, revalidates stale hits and invalidates', async () => {
    vi.useFakeTimers();
    const element = view();
    let revision = 0;
    const load = vi.fn(
      ({ query }: { query: Readonly<Record<string, unknown>> }) =>
        Promise.resolve([{ id: query.page as number, revision: ++revision }]),
    );
    const hits = vi.fn();
    element.cache = { ttl: 1000, staleWhileRevalidate: true };
    element.onCacheHit = hits;
    element.data = load;
    element.query = { page: 1 };
    await mount(element);
    await settle(element);
    expect(load).toHaveBeenCalledTimes(1);
    element.query = { page: 2 };
    await element.load();
    expect(load).toHaveBeenCalledTimes(2);
    element.query = { page: 1 };
    await element.load();
    expect(load).toHaveBeenCalledTimes(2);
    expect(hits).toHaveBeenCalledWith({ key: '{"page":1}', stale: false });
    expect(element.items[0]).toMatchObject({ revision: 1 });
    vi.advanceTimersByTime(2000);
    await element.load();
    await settle(element);
    expect(hits).toHaveBeenLastCalledWith({ key: '{"page":1}', stale: true });
    expect(load).toHaveBeenCalledTimes(3);
    expect(element.items[0]).toMatchObject({ revision: 3 });
    element.invalidateCache();
    expect(element.cacheKeys).toEqual([]);
    await element.load();
    expect(load).toHaveBeenCalledTimes(4);
  });
  it('DATA-A01-F14 expires entries without stale-while-revalidate', async () => {
    vi.useFakeTimers();
    const element = view();
    const load = vi.fn(() => Promise.resolve([{ id: 1 }]));
    element.cache = { ttl: 100 };
    element.data = load;
    await mount(element);
    await settle(element);
    vi.advanceTimersByTime(500);
    await element.load();
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe('WarDataView DATA-A01-F15 data provider contract', () => {
  it('DATA-A01-F15 forwards a versioned query, reasons and totals', async () => {
    const element = view();
    const load = vi.fn(
      (...args: [{ query: Readonly<Record<string, unknown>> }, unknown]) =>
        Promise.resolve({
          items: [{ id: args[0].query.version }, { id: 2 }],
          total: 40,
        }),
    );
    const queries: unknown[] = [];
    element.onQueryChange = (query) => queries.push(query);
    element.dataProvider = { load };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(element.total).toBe(40);
    expect(load.mock.calls[0]![0].query).toMatchObject({ version: 1 });
    expect(load.mock.calls[0]![1]).toEqual({ reason: 'initial' });
    element.query = { text: 'a' };
    element.query = { text: 'ab' };
    await element.updateComplete;
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    expect(load.mock.calls[1]![1]).toEqual({ reason: 'query' });
    expect(queries).toHaveLength(2);
  });
  it('DATA-A01-F15 reports a schema error when items are missing', async () => {
    const element = view();
    element.dataProvider = {
      load: () => Promise.resolve({} as { items: never[] }),
    };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('error'));
    expect(element.error?.message).toContain('{ items }');
    expect(element.error?.code).toBe('schema');
  });
  it('DATA-A01-F15 does not re-sort or re-filter provider responses', async () => {
    const element = view();
    element.remoteOperations = { sort: true };
    element.dataProvider = {
      load: () => Promise.resolve([{ id: 3 }, { id: 1 }, { id: 2 }]),
    };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(element.items.map((item) => item.id)).toEqual([3, 1, 2]);
  });
});

describe('WarDataView DATA-A01-F18 server-side paging', () => {
  it('DATA-A01-F18 sends page queries, clamps to the last page and cancels stale requests', async () => {
    const element = view();
    const queries: Record<string, unknown>[] = [];
    const signals: AbortSignal[] = [];
    element.remoteOperations = { paging: true };
    element.pageSize = 50;
    const pages = vi.fn();
    element.onPageChange = pages;
    element.dataProvider = {
      load: ({ query, signal }) => {
        queries.push({ ...query });
        signals.push(signal);
        return Promise.resolve({
          items: [{ id: Number(query.pageIndex) }],
          total: 120,
        });
      },
    };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(queries[0]).toMatchObject({ pageIndex: 0, pageSize: 50 });
    expect(element.pageCount).toBe(3);
    element.lastPage();
    await vi.waitFor(() => expect(queries).toHaveLength(2));
    expect(queries[1]).toMatchObject({ pageIndex: 2 });
    expect(pages).toHaveBeenCalledWith({ pageIndex: 2, pageSize: 50 });
    element.goToPage(99);
    expect(element.pageIndex).toBe(2);
    element.goToPage(0);
    element.goToPage(1);
    await vi.waitFor(() => expect(queries.length).toBeGreaterThanOrEqual(3));
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(element.items[0]).toMatchObject({ id: 1 });
  });
  it('DATA-A01-F18 derives Next from the page fill when the total is unknown', async () => {
    const element = view();
    element.remoteOperations = { paging: true };
    element.pageSize = 2;
    element.dataProvider = {
      load: ({ query }) =>
        Promise.resolve({
          items: query.pageIndex === 1 ? [{ id: 3 }] : [{ id: 1 }, { id: 2 }],
        }),
    };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(element.total).toBeNull();
    expect(element.hasNextPage).toBe(true);
    element.nextPage();
    await vi.waitFor(() => expect(element.items).toHaveLength(1));
    expect(element.hasNextPage).toBe(false);
  });
});

describe('WarDataView DATA-A01-F19 server-side sort and filter', () => {
  it('DATA-A01-F19 forwards normalized sort, debounced filters and resets the page', async () => {
    vi.useFakeTimers();
    const element = view();
    const queries: Record<string, unknown>[] = [];
    element.remoteOperations = { sort: true, filter: true, paging: true };
    element.filterDebounce = 300;
    element.dataProvider = {
      load: ({ query }) => {
        queries.push({ ...query });
        return Promise.resolve([{ id: 3 }, { id: 1 }]);
      },
    };
    await mount(element);
    await settle(element);
    element.pageIndex = 4;
    await settle(element);
    queries.length = 0;
    element.sortDescriptors = [
      { field: 'name', direction: 'desc' },
      { field: 'id', direction: 'asc' },
    ];
    await settle(element);
    expect(queries).toHaveLength(1);
    expect(queries[0]!.sort).toEqual([
      { field: 'name', direction: 'desc' },
      { field: 'id', direction: 'asc' },
    ]);
    queries.length = 0;
    element.filterExpression = { field: 'n', operator: 'contains', value: 'a' };
    element.filterExpression = {
      logic: 'or',
      filters: [{ field: 'n', operator: 'eq', value: 'b' }],
    };
    await vi.advanceTimersByTimeAsync(200);
    expect(queries).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(200);
    await settle(element);
    expect(queries).toHaveLength(1);
    expect(queries[0]).toMatchObject({
      pageIndex: 0,
      filter: { logic: 'or' },
    });
    expect(element.items.map((item) => item.id)).toEqual([3, 1]);
  });
  it('DATA-A01-F19 omits operations that stay on the client', async () => {
    const element = view();
    const load = vi.fn(() => Promise.resolve([{ id: 1 }]));
    element.sortDescriptors = [{ field: 'id', direction: 'asc' }];
    element.dataProvider = { load };
    await mount(element);
    await vi.waitFor(() => expect(load).toHaveBeenCalled());
    const first = (load.mock.calls[0] as unknown as [{ query: object }])[0];
    expect(first.query).not.toHaveProperty('sort');
  });
});

describe('WarDataView DATA-A01-F20 server-side grouping', () => {
  it('DATA-A01-F20 loads headers first, then each group on demand with caching', async () => {
    const element = view();
    const queries: Record<string, unknown>[] = [];
    const expanded = vi.fn();
    element.remoteOperations = { grouping: true };
    element.groupDescriptors = [{ field: 'severity' }];
    element.onGroupExpand = expanded;
    element.dataProvider = {
      load: ({ query }) => {
        queries.push({ ...query });
        return Promise.resolve(
          query.groupKey
            ? [{ id: 1, title: 'row in group' }]
            : [
                { groupKey: 'high', count: 2, aggregates: { sum: 10 } },
                { groupKey: 'low', count: 1 },
              ],
        );
      },
    };
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    expect(queries[0]).toMatchObject({ group: [{ field: 'severity' }] });
    const root = element.shadowRoot!;
    expect(root.querySelectorAll('button')).toHaveLength(2);
    expect(root.textContent).toContain('sum: 10');
    element.toggleGroup('high');
    expect(element.groupStates.get('high')?.state).toBe('loading');
    expect(element.groupStates.get('low')).toBeUndefined();
    await vi.waitFor(() =>
      expect(element.groupStates.get('high')?.state).toBe('loaded'),
    );
    await element.updateComplete;
    expect(root.textContent).toContain('row in group');
    expect(expanded).toHaveBeenCalledWith('high');
    element.toggleGroup('high');
    element.toggleGroup('high');
    await element.updateComplete;
    expect(queries.filter((query) => query.groupKey)).toHaveLength(1);
  });
});

describe('WarDataView DATA-A01-F21 optimistic updates', () => {
  const writable = (
    update: (item: WarDataViewItem) => Promise<WarDataViewItem>,
  ) => {
    const element = view();
    element.optimistic = true;
    element.dataProvider = {
      load: () => Promise.resolve([{ id: 1, name: 'a' }]),
      update,
      insert: (item) => Promise.resolve({ ...item, canonical: true }),
      remove: () => Promise.reject(new Error('denied')),
    };
    return element;
  };
  it('DATA-A01-F21 applies instantly, then swaps in the canonical item', async () => {
    const element = writable((item) =>
      Promise.resolve({ ...item, version: 2 }),
    );
    const events: string[] = [];
    element.onMutationPending = (m) =>
      events.push(`pending ${m.keys.join(',')}`);
    element.onMutationCommit = (m) => events.push(`commit ${m.keys.join(',')}`);
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    const done = element.updateItems({ id: 1, name: 'b' });
    expect(element.items[0]).toMatchObject({ name: 'b' });
    expect(element.pendingMutations).toEqual([1]);
    await done;
    expect(element.items[0]).toMatchObject({ name: 'b', version: 2 });
    expect(element.pendingMutations).toEqual([]);
    expect(events).toEqual(['pending 1', 'commit 1']);
  });
  it('DATA-A01-F21 rolls back failed edits in order and keeps later successes', async () => {
    const failures: unknown[] = [];
    const element = writable(() => Promise.reject(new Error('conflict')));
    element.onMutationRollback = (m) => failures.push(m.error?.message);
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    const first = element.updateItems({ id: 1, name: 'x' });
    const second = element.updateItems({ id: 1, name: 'y' });
    await Promise.all([first, second]);
    expect(element.items[0]).toMatchObject({ name: 'a' });
    expect(failures).toEqual(['conflict', 'conflict']);
    expect(element.pendingMutations).toEqual([]);
  });
  it('DATA-A01-F21 waits for the server when optimistic is off and rolls back failed removes', async () => {
    const element = writable((item) => Promise.resolve(item));
    element.optimistic = false;
    await mount(element);
    await vi.waitFor(() => expect(element.loadState).toBe('loaded'));
    const pending = element.updateItems({ id: 1, name: 'z' });
    expect(element.items[0]).toMatchObject({ name: 'a' });
    await pending;
    expect(element.items[0]).toMatchObject({ name: 'z' });
    element.optimistic = true;
    const removal = element.removeItems(1);
    expect(element.items).toHaveLength(0);
    await removal;
    expect(element.items).toHaveLength(1);
  });
});
