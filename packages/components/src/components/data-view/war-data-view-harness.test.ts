import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createDataViewHarness } from './data-view-harness.js';

const DATA = [
  { id: 1, name: 'Pear', price: 3 },
  { id: 2, name: 'Apple', price: 2 },
  { id: 3, name: 'Fig', price: 1 },
];

function make(extra: Record<string, unknown> = {}): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, { keyField: 'id', fieldMap: { title: 'name' }, data: DATA, ...extra });
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('data-view test harness', () => {
  it('sorts, filters and selects, waiting by itself', async () => {
    const grid = await createDataViewHarness(make({ searchable: true, selectionMode: 'checkbox' }));
    await grid.sortBy('price', 'asc');
    expect((await grid.getState()).rows).toEqual(['wdv-row-3', 'wdv-row-2', 'wdv-row-1']);
    await grid.selectRow(2);
    expect((await grid.getState()).selectedKeys).toEqual([2]);
    await grid.typeInFilter('fig');
    expect((await grid.getState()).rows).toEqual(['wdv-row-3']);
    expect((await grid.getCell(3)).textContent).toContain('Fig');
    expect((await grid.getRowByName('Fig')).getAttribute('data-testid')).toBe('wdv-row-3');
  });

  it('names the query that found nothing', async () => {
    const grid = await createDataViewHarness(make());
    await expect(grid.getRow(9)).rejects.toThrow('[data-testid="wdv-row-9"]');
    await expect(grid.getRowByName('Kiwi')).rejects.toThrow('Kiwi');
  });

  it('keeps to its own list and prefix', async () => {
    const first = await createDataViewHarness(make({ testIdPrefix: 'left' }));
    const second = await createDataViewHarness(make({ testIdPrefix: 'right', data: [{ id: 7, name: 'Kiwi' }] }));
    expect((await first.getState()).rows).toHaveLength(3);
    expect((await second.getState()).rows).toEqual(['right-row-7']);
  });
});
