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
});
