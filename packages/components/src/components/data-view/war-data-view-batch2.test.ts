import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewItem } from './types.js';
import './war-data-view.js';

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
