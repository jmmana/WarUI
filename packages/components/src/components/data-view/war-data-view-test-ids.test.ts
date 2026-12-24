import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function make(extra: Record<string, unknown> = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: [
      { id: 3, name: 'Three' },
      { id: 'a b-c', name: 'Spaced' },
    ],
    ...extra,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.shadowRoot!.querySelectorAll('[data-war-row]').length).toBeGreaterThan(0), { timeout: 5000 });
  return element;
}

const ids = (element: WarDataView): string[] =>
  [...element.shadowRoot!.querySelectorAll('[data-testid]')].map((node) => node.getAttribute('data-testid')!).sort();

const until = (element: WarDataView, expected: string): Promise<void> =>
  vi.waitFor(() => expect(ids(element)).toContain(expected), { timeout: 5000 });

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view test IDs', () => {
  it('writes none until testIds is on', async () => {
    const element = await make();
    expect(ids(element)).toEqual([]);
  });

  // The inventory of the scheme: a change here is a breaking change.
  it('writes the documented inventory', async () => {
    const element = await make({ testIds: 'on', searchable: true, selectionMode: 'checkbox' });
    await until(element, 'wdv-search-input');
    await until(element, 'wdv-select-3');
    expect(ids(element)).toMatchInlineSnapshot(`
      [
        "wdv-cell-3-content",
        "wdv-cell-3-select",
        "wdv-cell-a~20b~2dc-content",
        "wdv-cell-a~20b~2dc-select",
        "wdv-items",
        "wdv-row-3",
        "wdv-row-a~20b~2dc",
        "wdv-search-input",
        "wdv-select-3",
        "wdv-select-a~20b~2dc",
      ]
    `);

  });

  it('follows the prefix and removes every attribute when turned off', async () => {
    const element = await make({ testIds: 'on' });
    await until(element, 'wdv-row-3');
    element.testIdPrefix = 'orders';
    await until(element, 'orders-row-3');
    expect(ids(element).every((id) => id.startsWith('orders-'))).toBe(true);
    element.testIds = 'off';
    await vi.waitFor(() => expect(ids(element)).toEqual([]));
  });

  it('keeps the ID of an item when the order changes', async () => {
    const element = await make({ testIds: 'on' });
    await until(element, 'wdv-row-3');
    element.data = [
      { id: 'a b-c', name: 'Spaced' },
      { id: 3, name: 'Three' },
    ];
    await vi.waitFor(() => {
      const row = element.shadowRoot!.querySelector('[data-testid="wdv-row-3"]');
      expect(row?.getAttribute('data-key')).toBe('3');
    });
    expect(ids(element)).toContain('wdv-row-a~20b~2dc');
  });

  it('leaves a data-testid written by a template', async () => {
    const element = await make();
    const row = element.shadowRoot!.querySelector('[data-war-row]')!;
    row.setAttribute('data-testid', 'mine');
    element.testIds = 'on';
    await until(element, 'wdv-row-a~20b~2dc');
    expect(row.getAttribute('data-testid')).toBe('mine');
    element.testIds = 'off';
    await vi.waitFor(() => expect(ids(element)).toEqual(['mine']));
  });

  it('names the cells of a table after their columns', async () => {
    const element = await make({ testIds: 'on', layout: 'table', rowColumns: [{ field: 'name' }] });
    await until(element, 'wdv-cell-3-name');
    expect(ids(element)).toContain('wdv-header-name');
  });
});
