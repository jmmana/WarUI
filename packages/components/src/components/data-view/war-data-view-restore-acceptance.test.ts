import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createDataBus } from './statebus.js';

type Props = Record<string, unknown>;

const rows = () => [
  { id: 1, name: 'b', team: 'x' },
  { id: 2, name: 'c', team: 'y' },
  { id: 3, name: 'a', team: 'x' },
];

async function mount(props: Props = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    selectionMode: 'multiple',
    stateOptions: {},
    rowColumns: [{ field: 'id' }, { field: 'name' }, { field: 'team' }],
    data: rows(),
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBeGreaterThan(0), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const wait = async (element: WarDataView, ms = 20) => {
  await new Promise((resolve) => setTimeout(resolve, ms));
  await element.updateComplete;
};

const sortByName = [{ field: 'name', direction: 'asc' as const }];

const listen = (element: WarDataView, name: string): unknown[] => {
  const seen: unknown[] = [];
  element.addEventListener(`war-${name}`, (event) => seen.push((event as CustomEvent).detail));
  return seen;
};

interface Saved {
  sort?: unknown;
  filters: { search: string };
}

/** An adapter whose load answers when the test says so. */
function createSlowStore(stored: unknown) {
  let answer!: () => void;
  const saves: { state: Saved; done: () => void }[] = [];
  return {
    saves,
    answer: () => answer(),
    load: () => new Promise((resolve) => (answer = () => resolve(stored))),
    save: (_key: string, state: unknown) =>
      new Promise<void>((done) => saves.push({ state: (state as { state: Saved }).state, done })),
    remove: () => undefined,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

describe('DATA-A12-F09 URL sync', () => {
  it('writes readable parameters, keeps the others and reads them back', async () => {
    history.replaceState(null, '', '/list?keep=1#/route');
    const stateOptions = { urlSync: { format: 'params', paramPrefix: 'g_' }, persistence: { storage: 'url' } };
    const element = await mount({ stateOptions });
    element.setSort(sortByName, 'user');
    element.setSearch('a.b, c&d', 'user');
    await wait(element);
    const params = new URLSearchParams(location.search);
    expect([params.get('keep'), params.get('g_sort'), params.get('g_q'), location.hash]).toEqual([
      '1', 'name.asc', 'a.b, c&d', '#/route',
    ]);
    element.remove();
    const copy = await mount({ stateOptions });
    await wait(copy);
    expect([copy.getSort(), copy.searchText]).toEqual([sortByName, 'a.b, c&d']);
  });

  it('goes back to the first view without adding history, and says so', async () => {
    const push = vi.spyOn(history, 'pushState');
    const element = await mount({ stateOptions: { urlSync: { historyMode: 'push' }, persistence: { storage: 'url' } } });
    element.setSort(sortByName, 'user');
    await wait(element);
    element.setSearch('a', 'user');
    await wait(element);
    // Two quick changes are one entry.
    expect(push).toHaveBeenCalledTimes(1);
    history.replaceState(null, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await wait(element, 80);
    expect([element.getSort(), element.searchText]).toEqual([[], '']);
    expect(push).toHaveBeenCalledTimes(1);
    expect(location.search).toBe('');
    expect(element.renderRoot.textContent).toContain('View updated');
    push.mockRestore();
  });
});

describe('DATA-A12-F12 store adapter', () => {
  it('keeps what the user changed while the load was slow, and saves it', async () => {
    const store = createSlowStore({ version: 1, state: { v: 1, sort: [{ field: 'id', direction: 'desc' }], filters: { search: 'b', facets: {} } } });
    const element = await mount({ stateOptions: { persistence: { storage: store, debounceMs: 0 } } });
    element.setSort(sortByName, 'user');
    await wait(element);
    expect(store.saves).toEqual([]);
    store.answer();
    await wait(element);
    expect([element.getSort(), element.searchText]).toEqual([sortByName, 'b']);
    expect(store.saves.at(-1)!.state.sort).toEqual(sortByName);
  });

  it('writes one at a time, the latest state last, and flushes on removal', async () => {
    const store = createSlowStore(null);
    const element = await mount({ stateOptions: { persistence: { storage: store, debounceMs: 0 } } });
    store.answer();
    await wait(element);
    for (const text of ['a', 'b', 'c']) {
      element.setSearch(text, 'user');
      await wait(element);
    }
    expect(store.saves.length).toBe(1);
    store.saves[0]!.done();
    await wait(element);
    expect(store.saves.map((save) => save.state.filters.search)).toEqual(['a', 'c']);
    store.saves[1]!.done();
    element.stateOptions = { persistence: { storage: store, debounceMs: 10_000 } };
    element.setSearch('d', 'user');
    await wait(element);
    element.remove();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(store.saves.at(-1)!.state.filters.search).toBe('d');
  });

  it('gives up on a load that never answers and refuses the state of another key', async () => {
    const errors: { phase: string; message: string }[] = [];
    document.addEventListener('war-persist-error', (event) => errors.push((event as CustomEvent<{ phase: string; message: string }>).detail), { once: false });
    const silent = { load: () => new Promise(() => {}), save: () => {}, remove: () => {} };
    await mount({ stateOptions: { persistence: { storage: silent, loadTimeoutMs: 10 } } });
    const foreign = { load: () => Promise.resolve({ version: 1, key: 'war-data-view-state:other', state: { v: 1, sort: sortByName } }), save: () => {}, remove: () => {} };
    const element = await mount({ stateOptions: { persistence: { storage: foreign, key: 'mine' } } });
    await wait(element, 60);
    expect(errors.map((error) => error.message).join('|')).toMatch(/timed out.*belongs to|belongs to.*timed out/);
    expect(element.getSort()).toEqual([]);
  });
});

describe('DATA-A12-F13 restoration', () => {
  it('reports selected keys that are gone and names the rows after the anchor', async () => {
    const element = await mount();
    const seen = listen(element, 'state-restored') as { missingKeys?: unknown[] }[];
    element.setState({ v: 1, selection: { keys: [2, 9] } } as never);
    expect(seen.at(-1)!.missingKeys).toEqual([9]);
    expect(element.getScrollState()!.followingKeys).toEqual([2, 3]);
  });
});

describe('DATA-A12-F15 deep links', () => {
  it('offers to clear the filter that hides the item, then reveals and announces it', async () => {
    const element = await mount({ rowColumns: [{ field: 'id' }, { field: 'name' }], paging: { pageSize: 2 } });
    const missing = listen(element, 'item-not-found') as { reason?: string; clearFilters?: () => Promise<boolean> }[];
    element.setSearch('b', 'user');
    await wait(element);
    expect(await element.revealItem(3)).toBe(false);
    expect(missing.at(-1)!.reason).toBe('hidden');
    expect(await missing.at(-1)!.clearFilters!()).toBe(true);
    await wait(element);
    const row = element.renderRoot.querySelector<HTMLElement>('[data-war-row][data-key="3"]')!;
    expect(row.style.outline).toContain('3px');
    await vi.waitFor(() => expect(element.renderRoot.textContent).toContain('Item 3, row 3 of 3'));
  });

  it('asks the source for a key it has not loaded', async () => {
    const resolveKey = vi.fn(() => Promise.resolve(null));
    const element = await mount({ paging: { pageSize: 2, resolveKey } });
    expect(await element.revealItem(99)).toBe(false);
    expect(resolveKey).toHaveBeenCalled();
  });
});

describe('DATA-A12 part 4 review', () => {
  type Missing = { reason?: string; clearFilters?: () => Promise<boolean> };

  it('clearing filters keeps the filter of the app and forgets the filters of the bus', async () => {
    const bus = createDataBus();
    const element = await mount({ stateOptions: { bus: { bus } }, filter: (item: { id: number }) => item.id !== 2 });
    const missing = listen(element, 'item-not-found') as Missing[];
    expect(await element.revealItem(2)).toBe(false);
    expect(missing.at(-1)).toEqual({ key: 2, reason: 'hidden' });
    bus.publish('cmd:setFilter', { field: 'name', value: 'b' });
    await wait(element);
    expect(await element.revealItem(3, { clearFilters: true })).toBe(true);
    expect(element.visibleKeys()).toEqual([1, 3]);
    bus.publish('cmd:setFilter', { field: 'name', value: 'b' });
    await wait(element);
    expect(element.visibleKeys()).toEqual([1]);
  });

  it('asks the source for an unloaded key while a search is on, also given as text', async () => {
    const resolveKey = vi.fn(() => Promise.resolve(null));
    const element = await mount({ paging: { pageSize: 2, resolveKey } });
    const missing = listen(element, 'item-not-found') as Missing[];
    element.setSearch('b', 'user');
    await wait(element);
    await element.revealItem(99);
    expect(resolveKey).toHaveBeenCalled();
    expect(missing.at(-1)!.reason).not.toBe('hidden');
    element.setSearch('', 'user');
    await wait(element);
    resolveKey.mockClear();
    expect(await element.revealItem('3')).toBe(true);
    expect(resolveKey).not.toHaveBeenCalled();
  });

  it('leaves the view alone when history moves elsewhere or changes only the hash', async () => {
    const element = await mount({ stateOptions: { persistence: { storage: 'url' }, urlSync: { format: 'params' } } });
    element.setSort(sortByName, 'user');
    await wait(element);
    const address = location.pathname + location.search;
    history.replaceState(null, '', '/other');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await wait(element);
    history.replaceState(null, '', `${address}#part`);
    window.dispatchEvent(new PopStateEvent('popstate'));
    await wait(element);
    expect(element.getSort()).toEqual(sortByName);
    expect(element.renderRoot.textContent).not.toContain('View updated');
  });

  it('says in the parameters that a first sort, search or grouping was removed', async () => {
    const stateOptions = { persistence: { storage: 'url' }, urlSync: { format: 'params' } };
    const start = { stateOptions, searchText: 'b', sortDescriptors: sortByName };
    const element = await mount(start);
    element.setSort([], 'user');
    element.setSearch('', 'user');
    await wait(element);
    element.remove();
    const copy = await mount(start);
    await wait(copy);
    expect([copy.getSort(), copy.searchText]).toEqual([[], '']);
  });

  it('brings an empty facet list and a blank facet value back as they were', async () => {
    const stateOptions = { persistence: { storage: 'url' }, urlSync: { format: 'params' } };
    for (const facets of [{ team: [] }, { team: [''] }]) {
      history.replaceState(null, '', '/');
      const element = await mount({ stateOptions });
      element.setState({ v: 1, filters: { search: '', facets } } as never);
      await wait(element);
      element.remove();
      const copy = await mount({ stateOptions });
      await wait(copy);
      expect(copy.facetState).toEqual(facets);
      copy.remove();
    }
  });

  it('block ends only the loading it began and keeps a busy mark that was there', async () => {
    const storage = createSlowStore(null);
    const element = document.createElement('war-data-view') as WarDataView;
    element.setAttribute('aria-busy', 'true');
    let rowsArrive!: (value: unknown) => void;
    Object.assign(element, {
      keyField: 'id',
      data: new Promise((resolve) => (rowsArrive = resolve)),
      stateOptions: { persistence: { storage, loadingBehavior: 'block' } },
    });
    document.body.append(element);
    await new Promise((resolve) => setTimeout(resolve, 100));
    storage.answer();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(element.getAttribute('aria-busy')).toBe('true');
    expect((element as unknown as { state: string }).state).toBe('loading');
    rowsArrive(rows());
  });

  it('keeps the second highlight for its whole time', async () => {
    const element = await mount({ stateOptions: { deepLink: { highlightMs: 120 } } });
    await element.revealItem(1);
    await new Promise((resolve) => setTimeout(resolve, 80));
    await element.revealItem(1);
    await new Promise((resolve) => setTimeout(resolve, 70));
    expect(element.renderRoot.querySelector('[data-war-highlight]')).not.toBeNull();
  });
});
