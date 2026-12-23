/** The data source code arrives with `dataSource`; a failed download ends in the error state. */
import { afterEach, expect, it, vi } from 'vitest';
import type { WarPaginationDataSource } from './pagination-data.js';
import * as sourceModule from './features/source.js';
import { WarPagination } from './war-pagination.js';

const original = WarPagination.features['source'];

/** A fresh, not yet loaded source feature whose download the test settles. */
function stubLoad() {
  let release!: () => void;
  const code = new Promise<typeof sourceModule>((done) => (release = () => done(sourceModule)));
  WarPagination.features['source'] = { ...original, load: () => code };
  return release;
}

function attach(props: Partial<WarPagination>): WarPagination {
  const element = Object.assign(new WarPagination(), props);
  document.body.append(element);
  return element;
}

/** `error` is protected; the tests read and seed it. */
const state = (element: WarPagination) => element as unknown as { error: unknown };

const tick = () => new Promise((done) => setTimeout(done));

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
  WarPagination.features['source'] = original;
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

it('is loading with no error while the code is on its way', async () => {
  const release = stubLoad();
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [], total: 50 }));
  const element = attach({ dataSource });
  state(element).error = new Error('old');
  await tick();
  expect(element.loading).toBe(true);
  expect(state(element).error).toBeUndefined();
  expect(dataSource).not.toHaveBeenCalled();
  release();
  await vi.waitFor(() => expect(element.loading).toBe(false));
});

it('calls the source once, for the last page asked for while the code loads', async () => {
  const release = stubLoad();
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [], total: 90 }));
  const element = attach({ dataSource, totalItems: 90 });
  await tick();
  element.goTo(2);
  element.goTo(3);
  release();
  await vi.waitFor(() => expect(element.loading).toBe(false));
  await tick();
  expect(dataSource).toHaveBeenCalledTimes(1);
  expect(dataSource).toHaveBeenCalledWith(expect.objectContaining({ page: 3 }));
});

it('reverts the page when the code cannot be fetched and the policy says so', async () => {
  WarPagination.features['source'] = { ...original, load: () => Promise.reject(new Error('offline')) };
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [] }));
  const element = attach({ dataSource, totalItems: 90, errorPolicy: 'revert' });
  await vi.waitFor(() => expect(state(element).error).toBeDefined());
  element.goTo(2);
  await vi.waitFor(() => expect(element.page).toBe(1));
  expect(element.loading).toBe(false);
  expect(state(element).error).toBeDefined();
});

it('still loads the page when disconnected while the code loads', async () => {
  const release = stubLoad();
  const dataSource = vi.fn<WarPaginationDataSource>(() => Promise.resolve({ items: [], total: 50 }));
  const element = attach({ dataSource });
  await tick();
  element.remove();
  release();
  await tick();
  document.body.append(element);
  await vi.waitFor(() => expect(element.totalItems).toBe(50));
  expect(element.loading).toBe(false);
  expect(dataSource).toHaveBeenCalledTimes(1);
});
