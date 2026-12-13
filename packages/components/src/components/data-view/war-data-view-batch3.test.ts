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
