/** The data source code arrives with `dataSource`; a failed download ends in the error state. */
import { afterEach, expect, it, vi } from 'vitest';
import type { WarPaginationDataSource } from './pagination-data.js';
import { WarPagination } from './war-pagination.js';

async function mount(props: Partial<WarPagination>): Promise<WarPagination> {
  const element = new WarPagination();
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

// First in the file: once the code has loaded it stays loaded for the class.
it('shows the error with a retry when the code cannot be fetched', async () => {
  const feature = WarPagination.features['source'];
  vi.spyOn(feature, 'load').mockRejectedValueOnce(new Error('offline'));
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [], total: 30 }));
  const element = await mount({ dataSource });
  await vi.waitFor(() => expect(element.shadowRoot!.querySelector('[part="error"]')).not.toBeNull());
  expect(element.loading).toBeFalsy();
  element.shadowRoot!.querySelector<HTMLButtonElement>('[part="error"] button')!.click();
  await vi.waitFor(() => expect(element.totalItems).toBe(30));
});

it('asks the data source for the first page', async () => {
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [], total: 50 }));
  const element = await mount({ dataSource });
  await vi.waitFor(() => expect(element.totalItems).toBe(50));
  expect(dataSource).toHaveBeenCalledTimes(1);
});
