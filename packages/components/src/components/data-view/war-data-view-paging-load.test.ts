import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

const items = (count: number) =>
  Array.from({ length: count }, (_, id) => ({ id, name: `Item ${id}` }));

function mount(props: Record<string, unknown>): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, ...props });
  document.body.append(element);
  return element;
}

const rows = (element: WarDataView) => element.shadowRoot!.querySelectorAll('[data-war-row]');

afterEach(() => document.body.replaceChildren());

describe('paging with the component entry only', () => {
  it('draws one page with its pager and moves to another', async () => {
    const element = mount({ data: items(10), paging: { mode: 'pager', pageSize: 3 } });
    await vi.waitFor(() => expect(rows(element)).toHaveLength(3), { timeout: 5000 });
    element.goToPagerPage(2);
    await vi.waitFor(() => expect(rows(element)[0]!.textContent).toContain('Item 3'));
    expect(element.getPageInfo()).toMatchObject({ page: 2, pageCount: 4 });
  });

  it('draws the load more button with the first batch and appends the next', async () => {
    const load = ({ offset = 0 }: { offset?: number }) =>
      Promise.resolve({ items: items(9).slice(offset, offset + 3), total: 9 });
    const element = mount({ paging: { mode: 'loadMore', batchSize: 3, load } });
    await vi.waitFor(() => expect(rows(element)).toHaveLength(3), { timeout: 5000 });
    element.loadMore();
    await vi.waitFor(() => expect(rows(element)).toHaveLength(6));
  });
});
