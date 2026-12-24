import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

const items = (from: number, count: number) =>
  Array.from({ length: count }, (_, at) => ({ id: from + at, name: `Item ${from + at}` }));

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, ...props });
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const rows = (element: WarDataView) => element.shadowRoot!.querySelectorAll('[data-war-row]');
const drawn = (element: WarDataView, count: number) =>
  vi.waitFor(() => expect(rows(element)).toHaveLength(count), { timeout: 5000 });

afterEach(() => document.body.replaceChildren());

describe('paging under the names of the issue', () => {
  it('calls onLoadMore with the detail of the event', async () => {
    const onLoadMore = vi.fn();
    const load = () => Promise.resolve({ items: items(0, 5), total: 20 });
    await mount({ paging: { mode: 'loadMore', batchSize: 5, load, onLoadMore } });
    await vi.waitFor(() => expect(onLoadMore).toHaveBeenCalledWith({ loaded: 5, shown: 5, total: 20 }), { timeout: 5000 });
  });

  it('reports failed pages to onLoadError, counting them, and refresh() loads the page again', async () => {
    let isDown = true;
    const load = vi.fn(() => (isDown ? Promise.reject(new Error('down')) : Promise.resolve({ items: items(0, 5), total: 5 })));
    const onLoadError = vi.fn<(detail: { attempt: number }) => void>();
    const element = await mount({ paging: { pageSize: 5, load, onLoadError } });
    await vi.waitFor(() => expect(onLoadError).toHaveBeenCalledTimes(1), { timeout: 5000 });
    await element.refresh();
    await vi.waitFor(() => expect(onLoadError).toHaveBeenCalledTimes(2));
    expect(onLoadError.mock.calls.map(([detail]) => detail.attempt)).toEqual([1, 2]);
    isDown = false;
    await element.refresh();
    await drawn(element, 5);
    const calls = load.mock.calls.length;
    await element.refresh();
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(calls + 1));
  });

  it('calls onScrollToItemFailed for a key it cannot find', async () => {
    const onScrollToItemFailed = vi.fn();
    const element = await mount({ data: items(0, 3), paging: { pageSize: 5, onScrollToItemFailed } });
    await drawn(element, 3);
    await expect(element.scrollToItemKey(99)).rejects.toThrow();
    expect(onScrollToItemFailed).toHaveBeenCalledWith({ key: 99, reason: 'not-found' });
  });

  it('calls onRestore after restoring a position', async () => {
    const onRestore = vi.fn();
    const element = await mount({ data: items(0, 3), scrollRestoration: { onRestore } });
    await drawn(element, 3);
    const state = element.getScrollState()!;
    element.restoreScrollState(state);
    expect(onRestore).toHaveBeenCalledWith({ anchored: true, state });
  });

  it('takes loadingIndicator for loadingTemplate and itemKey for keyField', async () => {
    const element = await mount({ data: items(0, 2) });
    const template = () => 'Wait';
    element.loadingIndicator = template as never;
    expect(element.loadingTemplate).toBe(template);
    element.itemKey = 'name';
    expect(element.keyField).toBe('name');
    expect(element.itemKey).toBe('name');
  });

  it('counts what selectWhere selected when only one key can stay', async () => {
    const element = await mount({ data: items(0, 4), selectionMode: 'single' });
    await drawn(element, 4);
    await vi.waitFor(() => expect(element.selectWhere(() => true)).toBe(1), { timeout: 5000 });
  });

  it('takes the loaders of a dataSource without query, and keeps them over a new paging', async () => {
    const source = {
      mode: 'remote' as const,
      total: 8,
      load({ page, pageSize }: { page: number; pageSize: number }) {
        return Promise.resolve({ items: items((page - 1) * pageSize, pageSize), total: this.total });
      },
    };
    const element = await mount({});
    element.paging = { pageSize: 4 };
    element.dataSource = source;
    await drawn(element, 4);
    expect(element.dataSource).toBeUndefined();
    element.paging = { pageSize: 2 };
    await drawn(element, 2);
    expect(element.paging.load).toBeDefined();
    element.dataSource = undefined;
    await element.updateComplete;
    expect(element.paging).toEqual({ pageSize: 2 });
  });

  it('takes a paged dataSource set on a list already drawn, and reads back a query source', async () => {
    const element = await mount({ data: items(0, 3) });
    await drawn(element, 3);
    element.dataSource = { load: () => Promise.resolve({ items: items(10, 2), total: 2 }) };
    await drawn(element, 2);
    const source = { query: () => Promise.resolve({ items: [], total: 0 }) };
    element.dataSource = source;
    expect(element.dataSource).toBe(source);
    await element.updateComplete;
    expect(element.paging).toBeUndefined();
  });
});
