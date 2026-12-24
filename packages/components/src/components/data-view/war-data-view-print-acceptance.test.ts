import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createPrintTable } from './printtable.js';

async function mount(): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    virtual: true,
    selectionMode: 'multiple',
    groupBy: 'aisle',
    rowColumns: [{ field: 'id' }, { field: 'name', header: 'Name' }, { field: 'aisle', hidden: true }],
    data: Array.from({ length: 300 }, (_, id) => ({ id, name: `<b>${id}</b>`, aisle: `A${id % 3}` })),
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(300), { timeout: 5000 });
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('DATA-A12-F10 print as a table', () => {
  it('holds every row in scope, a caption, one head and a body per group, as text', async () => {
    const element = await mount();
    const table = createPrintTable(element as never, document, { title: 'Pick list', pageBreakOnGroup: true });
    expect(table.caption!.textContent).toBe('Pick list');
    expect([...table.tHead!.querySelectorAll('th')].map((cell) => cell.textContent)).toEqual(['id', 'Name']);
    expect(table.tBodies.length).toBe(3);
    expect(table.querySelectorAll('tbody.break').length).toBe(3);
    expect(table.querySelectorAll('td').length).toBe(600);
    expect(table.querySelector('b, button, input')).toBeNull();
    element.selectedKeys = [4];
    expect(createPrintTable(element as never, document, { scope: 'selection' }).querySelectorAll('td').length).toBe(2);
  });
});
