import { afterEach, expect, test, vi } from 'vitest';
// The component entry only, as an app loads it: no `./exports.js` here.
import { WarDataView } from './war-data-view.js';

const { query, facets } = WarDataView.features;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  history.replaceState(null, '', location.pathname);
});

function make(set: (element: WarDataView) => void = () => undefined): WarDataView {
  const element = document.createElement('war-data-view') as unknown as WarDataView;
  element.keyField = 'id';
  element.data = [
    { id: 1, name: 'apple', team: 'a' },
    { id: 2, name: 'banana', team: 'b' },
    { id: 3, name: 'cherry', team: 'a' },
  ];
  set(element);
  document.body.append(element);
  return element;
}
const rows = (element: WarDataView) => element.shadowRoot!.querySelectorAll('[data-war-row]');
const bananas = { field: 'name', operator: 'eq', value: 'banana' } as const;

// The failed and the late load run first: a module that loaded once stays loaded.
test('all rows show when the query code cannot load', async () => {
  vi.spyOn(query, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const element = make((view) => (view.filterExpression = bananas));
  await vi.waitFor(() => expect(rows(element)).toHaveLength(3));
});

test('the first draw waits for the filter, so no filtered row is ever shown', async () => {
  const real = query.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(query, 'load').mockImplementation(() => gate.then(real));
  const element = make((view) => (view.filterExpression = bananas));
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(rows(element)).toHaveLength(0);
  release();
  await element.updateComplete;
  expect(rows(element)).toHaveLength(1);
});

test('an expression, fuzzy search and the URL work with the component entry alone', async () => {
  const filtered = make();
  await filtered.updateComplete;
  expect(filtered.setFilterExpression(bananas)).toEqual([]);
  await vi.waitFor(() => expect(rows(filtered)).toHaveLength(1));
  const fuzzy = make((view) => (view.fuzzy = { enabled: true }));
  fuzzy.setSearch('banan');
  await vi.waitFor(() => expect(rows(fuzzy)).toHaveLength(1));
  history.replaceState(null, '', `?${new URLSearchParams({ 'dv.state': JSON.stringify({ v: 1, sort: [], search: 'cherry', scope: '', facets: {} }) })}`);
  const restored = make((view) => (view.urlSync = {}));
  await vi.waitFor(() => expect(restored.getQueryState().search).toBe('cherry'));
});

test('facets draw their panel and filter on the first draw', async () => {
  const element = make((view) => (view.facets = [{ field: 'team', type: 'checkbox' }]));
  await element.updateComplete;
  expect(element.shadowRoot!.querySelector('[part="facets"]')).not.toBeNull();
  element.setFacetValue('team', ['b']);
  await element.updateComplete;
  expect(rows(element)).toHaveLength(1);
  expect(facets).toBeDefined();
});

test('a preset can be saved with no storage of the app', async () => {
  const element = make();
  await element.updateComplete;
  expect(await element.savePreset('Mine')).not.toBeNull();
  localStorage.clear();
});

test('a plain list downloads no query code', async () => {
  const load = vi.spyOn(query, 'load');
  const element = make();
  await element.updateComplete;
  element.setSearch('apple');
  await element.updateComplete;
  expect(load).not.toHaveBeenCalled();
});
