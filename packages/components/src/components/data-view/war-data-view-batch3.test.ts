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
