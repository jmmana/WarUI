import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import type { WarDataListRequest } from './types.js';

const create = () => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  document.body.append(list);
  return list;
};
const rows = (list: WarDataList) =>
  [
    ...list.shadowRoot!.querySelectorAll<HTMLElement>('[role="listitem"]'),
  ].map((row) => row.textContent?.trim());
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const data = (size: number) =>
  Array.from({ length: size }, (_, id) => ({ id, name: `Row ${id}` }));
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('WarDataList DATA-A01 batch 2', () => {
  it('DATA-A01-F13 client mode loads once and sorts and filters locally', async () => {
    const list = create();
    const requests: WarDataListRequest[] = [];
    list.mode = 'client';
    list.dataProvider = (request) => {
      requests.push(request);
      return { items: data(5), total: 5 };
    };
    await settle(list);
    list.sort = { field: 'name', direction: 'desc' };
    await settle(list);
    expect(rows(list)[0]).toBe('Row 4');
    list.filter = 'row 2';
    await settle(list);
    expect(rows(list)).toEqual(['Row 2']);
    expect(requests).toHaveLength(1);
    expect(requests[0]!.sort).toBeUndefined();
  });
  it('DATA-A01-F13 server mode never sorts or filters locally and requests every change', async () => {
    const list = create();
    const requests: WarDataListRequest[] = [];
    list.mode = 'server';
    list.dataProvider = (request) => {
      requests.push(request);
      return { items: data(3), total: 3 };
    };
    await settle(list);
    list.sort = { field: 'name', direction: 'desc' };
    list.filter = 'nothing matches';
    await settle(list);
    expect(rows(list)).toEqual(['Row 0', 'Row 1', 'Row 2']);
    expect(requests).toHaveLength(2);
    expect(requests[1]!.filter).toBe('nothing matches');
  });
  it('DATA-A01-F13 auto mode decides from the first total and emits modeChange', async () => {
    const list = create();
    const modes: string[] = [];
    list.addEventListener('modeChange', (event) =>
      modes.push((event as CustomEvent<{ mode: string }>).detail.mode),
    );
    list.mode = 'auto';
    list.autoThreshold = 10;
    list.count = 5;
    const requests: WarDataListRequest[] = [];
    list.dataProvider = (request) => {
      requests.push(request);
      const all = data(8);
      return {
        items: all.slice(request.start, request.start + request.count),
        total: all.length,
      };
    };
    await settle(list);
    expect(list.activeMode).toBe('client');
    expect(modes).toEqual(['client']);
    expect(requests).toHaveLength(2);
    expect(rows(list)).toHaveLength(8);
  });
  it('DATA-A01-F13 auto mode with unknown total defaults to server and a switch preserves sort and filter', async () => {
    const list = create();
    list.mode = 'auto';
    list.dataProvider = () => ({ items: data(3) });
    list.sort = { field: 'name', direction: 'asc' };
    list.filter = 'row';
    await settle(list);
    expect(list.activeMode).toBe('server');
    const requests: WarDataListRequest[] = [];
    list.dataProvider = (request) => {
      requests.push(request);
      return { items: data(3), total: 3 };
    };
    list.mode = 'client';
    await settle(list);
    expect(list.activeMode).toBe('client');
    expect(list.sort).toEqual({ field: 'name', direction: 'asc' });
    expect(list.filter).toBe('row');
    expect(rows(list)).toHaveLength(3);
  });
  it('DATA-A01-F13 switching modes aborts the request in flight', async () => {
    const list = create();
    let signal: AbortSignal | undefined;
    list.mode = 'server';
    list.dataProvider = (request) => {
      signal ??= request.signal;
      return new Promise(() => undefined);
    };
    await settle(list);
    list.mode = 'client';
    await settle(list);
    expect(signal!.aborted).toBe(true);
  });

  const feed = (list: WarDataList, total: number, requests: WarDataListRequest[]) => {
    list.loadMode = 'button';
    list.count = 5;
    list.dataProvider = (request) => {
      requests.push(request);
      const all = data(total);
      const items = all.slice(request.start, request.start + request.count);
      return { items, total, hasMore: request.start + items.length < total };
    };
  };
  it('DATA-A01-F14 appends pages, deduplicates concurrent loads and ends the list', async () => {
    const list = create();
    const requests: WarDataListRequest[] = [];
    feed(list, 12, requests);
    await settle(list);
    expect(rows(list)).toHaveLength(5);
    list.loadMore();
    list.loadMore();
    await settle(list);
    expect(requests).toHaveLength(2);
    expect(requests[1]!.start).toBe(5);
    expect(rows(list)).toHaveLength(10);
    list.loadMore();
    await settle(list);
    expect(rows(list)).toHaveLength(12);
    expect(list.hasMore).toBe(false);
    expect(list.shadowRoot!.textContent).toContain('End of list');
    list.loadMore();
    await settle(list);
    expect(requests).toHaveLength(3);
  });
  it('DATA-A01-F14 a failed page keeps loaded items and retries from the footer', async () => {
    const list = create();
    const requests: WarDataListRequest[] = [];
    feed(list, 10, requests);
    const provider = list.dataProvider as (r: WarDataListRequest) => unknown;
    let fail = true;
    list.dataProvider = (request) => {
      if (request.start > 0 && fail) throw new Error('page failed');
      return provider(request) as never;
    };
    await settle(list);
    list.loadMore();
    await settle(list);
    expect(rows(list)).toHaveLength(5);
    const retry = list.shadowRoot!.querySelector<HTMLButtonElement>('[role="alert"] button')!;
    fail = false;
    retry.click();
    await settle(list);
    expect(rows(list)).toHaveLength(10);
  });
  it('DATA-A01-F14 stops on an empty page, skips duplicate keys and announces loaded items', async () => {
    const list = create();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    let page = 0;
    list.loadMode = 'button';
    list.dataProvider = () => {
      page += 1;
      return page === 1
        ? { items: data(3) }
        : page === 2
          ? { items: [{ id: 2, name: 'dup' }, { id: 3, name: 'Row 3' }] }
          : { items: [] };
    };
    await settle(list);
    list.loadMore();
    await settle(list);
    expect(rows(list)).toHaveLength(4);
    expect(list.shadowRoot!.querySelector('[aria-live]')!.textContent).toBe('1 more items loaded');
    list.loadMore();
    await settle(list);
    expect(list.hasMore).toBe(false);
  });
  it('DATA-A01-F14 sort changes reset loaded pages and scroll mode loads near the end', async () => {
    const list = create();
    const requests: WarDataListRequest[] = [];
    feed(list, 20, requests);
    list.loadMode = 'scroll';
    await settle(list);
    list.loadMore();
    await settle(list);
    expect(rows(list)).toHaveLength(10);
    list.sort = { field: 'name', direction: 'asc' };
    await settle(list);
    expect(rows(list)).toHaveLength(5);
    const box = list.shadowRoot!.querySelector<HTMLElement>('[role="list"]')!;
    Object.defineProperties(box, {
      scrollHeight: { value: 500 },
      clientHeight: { value: 100 },
      scrollTop: { value: 395 },
    });
    box.dispatchEvent(new Event('scroll'));
    await settle(list);
    expect(rows(list)).toHaveLength(10);
  });
});
