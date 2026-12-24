import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createStandInCypress } from './data-view-cypress-stand-in.js';
import { createDataViewCommands } from './data-view-cypress.js';

function make(): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    searchable: true,
    selectionMode: 'checkbox',
    data: [
      { id: 1, name: 'Fig', price: 3 },
      { id: 2, name: 'Pear', price: 1 },
    ],
  });
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view Cypress commands, against a stand-in for cy', () => {
  it('waits, sorts, filters, selects and queries', async () => {
    const element = make();
    const runner = createStandInCypress(document);
    createDataViewCommands(runner);
    expect(await runner.run('dataViewRow', 1)).toContain('Fig');
    await runner.run('dataViewSortBy', 'price', 'asc');
    expect(element.getSort()).toEqual([{ field: 'price', direction: 'asc' }]);
    await runner.run('dataViewSelectRows', [2]);
    expect(element.selectedKeys).toEqual([2]);
    await runner.run('dataViewFilter', 'fig');
    expect(element.searchText).toBe('fig');
    expect(await runner.run('dataViewRowByName', 'Fig')).toContain('Fig');
    await expect(runner.run('dataViewRow', 2)).rejects.toThrow('wdv-row-2');
  });
});
