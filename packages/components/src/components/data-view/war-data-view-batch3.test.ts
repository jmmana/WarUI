import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A02 layout modes', () => {
  it('DATA-A02-F01 renders the list layout by default and reports item clicks', async () => {
    const element = view();
    const clicks = vi.fn();
    element.onItemClick = clicks;
    element.data = [{ id: 1 }, { id: 2 }];
    await mount(element);
    expect(element.layout).toBe('list');
    expect(element.getAttribute('layout')).toBe('list');
    const rows = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '.items [role="row"]',
    );
    expect(rows).toHaveLength(2);
    rows[1]!.click();
    expect(clicks).toHaveBeenCalledWith({ id: 2 }, 2);
  });
  it('DATA-A02-F01 shows the empty template for an empty list', async () => {
    const element = view();
    element.data = [];
    element.emptyTemplate = () => 'Nothing here' as never;
    await mount(element);
    expect(element.shadowRoot!.textContent).toContain('Nothing here');
  });
});

describe('WarDataView DATA-A02-F02 card grid', () => {
  it('DATA-A02-F02 lays items out in the requested columns with a card template', async () => {
    const element = view();
    element.layout = 'grid';
    element.gridColumns = 4;
    element.equalHeightRows = true;
    element.cardTemplate = ((item: { id: number }) =>
      `card ${item.id}`) as never;
    element.data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    await mount(element);
    expect(element.style.getPropertyValue('--war-data-view-columns')).toBe('4');
    expect(element.hasAttribute('equal-height-rows')).toBe(true);
    expect(element.shadowRoot!.textContent).toContain('card 3');
    element.gridColumns = 2;
    await element.updateComplete;
    expect(element.style.getPropertyValue('--war-data-view-columns')).toBe('2');
    element.layout = 'list';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).not.toContain('card 3');
  });
});

describe('WarDataView DATA-A02-F03 compact and dense modes', () => {
  it('DATA-A02-F03 reduces each item to its configured slots', async () => {
    const element = view();
    element.compactSlots = ['name', 'price'];
    element.denseSlots = ['name'];
    element.itemTemplate = (() => 'full row') as never;
    element.data = [{ id: 1, name: 'Pen', price: 3, note: 'long text' }];
    await mount(element);
    expect(element.shadowRoot!.textContent).toContain('full row');
    element.layout = 'compact';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('Pen · 3');
    expect(element.shadowRoot!.textContent).not.toContain('long text');
    element.layout = 'dense';
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).not.toContain('Pen · 3');
    expect(element.shadowRoot!.textContent).toContain('Pen');
    expect(element.getAttribute('layout')).toBe('dense');
  });
});

describe('WarDataView DATA-A02-F04 table-like row layout', () => {
  it('DATA-A02-F04 renders one aligned cell per column with an optional header', async () => {
    const element = view();
    element.layout = 'table';
    element.rowColumns = [
      { field: 'name', header: 'Product', width: '2fr' },
      { field: 'price', header: 'Price', width: '1fr', align: 'end' },
    ];
    element.data = [{ id: 1, name: 'Pen', price: 3 }];
    await mount(element);
    const root = element.shadowRoot!;
    expect(
      [...root.querySelectorAll('[role="columnheader"]')].map((cell) =>
        cell.textContent?.trim(),
      ),
    ).toEqual(['Product', 'Price']);
    const cells = root.querySelectorAll('.items [role="gridcell"]');
    expect(cells).toHaveLength(2);
    expect(cells[1]!.getAttribute('data-align')).toBe('end');
    expect(element.style.getPropertyValue('--war-data-view-row-template')).toBe(
      '2fr 1fr',
    );
    expect(
      root.querySelector('[role="grid"]')!.getAttribute('aria-colcount'),
    ).toBe('2');
    element.showRowHeader = false;
    await element.updateComplete;
    expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(0);
  });
});
