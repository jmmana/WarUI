// Event order, sources and listener removal (DATA-A14-F06).
import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import type { WarDataViewEventMap } from './types-events.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

async function settle(view: WarDataView): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await view.updateComplete;
    await new Promise((done) => setTimeout(done, 20));
  }
}

async function mount(props: Record<string, unknown> = {}): Promise<WarDataView> {
  const view = document.createElement('war-data-view') as WarDataView;
  Object.assign(view, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: [{ id: 1, name: 'Fig' }, { id: 2, name: 'Pear' }],
  }, props);
  document.body.append(view);
  await settle(view);
  return view;
}

/** Records the named events in the order they arrive. */
function record(view: WarDataView, names: (keyof WarDataViewEventMap)[]) {
  const seen: [string, unknown][] = [];
  for (const name of names)
    view.addEventListener(name, (event) =>
      seen.push([name, (event as CustomEvent).detail]),
    );
  return seen;
}

const click = (view: WarDataView, key: number) =>
  view.shadowRoot!.querySelector<HTMLElement>(`[data-war-row][data-key="${key}"]`)!.click();

describe('data-view events', () => {
  it('reports the selection before the click of a row', async () => {
    const view = await mount({ selectionMode: 'multiple' });
    const seen = record(view, ['war-item-click', 'war-selection-change']);
    click(view, 2);
    await settle(view);
    expect(seen.map(([name]) => name)).toEqual(['war-selection-change', 'war-item-click']);
    expect(seen[0]![1]).toMatchObject({ keys: [2], added: [2], removed: [], source: 'pointer' });
    expect(seen[1]![1]).toMatchObject({ key: 2, item: { name: 'Pear' } });
  });

  it('says api for a change made by the application', async () => {
    const view = await mount();
    const seen = record(view, ['war-sort-change', 'war-search-change', 'war-layout-change']);
    view.setSort({ field: 'name', direction: 'desc' });
    view.setSearch('Fig');
    view.setLayout('grid');
    await settle(view);
    expect(seen.map(([name, detail]) => [name, (detail as { source: string }).source])).toEqual([
      ['war-sort-change', 'api'],
      ['war-search-change', 'api'],
      ['war-layout-change', 'api'],
    ]);
  });

  it('says user for a change made in the list', async () => {
    const view = await mount({ searchable: true, searchDebounceMs: 0 });
    const seen = record(view, ['war-search-change']);
    const input = view.shadowRoot!.querySelector<HTMLInputElement>('[part="search-input"]')!;
    input.value = 'Pe';
    input.dispatchEvent(new Event('input'));
    await settle(view);
    expect(seen[0]![1]).toMatchObject({ query: 'Pe', source: 'user' });
  });

  it('calls a removed listener no more', async () => {
    const view = await mount();
    let calls = 0;
    const listener = () => (calls += 1);
    view.addEventListener('war-item-click', listener);
    click(view, 1);
    view.removeEventListener('war-item-click', listener);
    click(view, 1);
    expect(calls).toBe(1);
  });
});
