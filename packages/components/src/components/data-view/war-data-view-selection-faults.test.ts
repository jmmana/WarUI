import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(props: Record<string, unknown>): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: Array.from({ length: 6 }, (_, id) => ({ id, name: `Item ${id}` })),
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(rows(element)).toHaveLength(6), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const rows = (element: WarDataView) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>('[data-war-row]'),
];
const press = (row: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
  row.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, ...init }));

afterEach(() => document.body.replaceChildren());

describe('selection faults a user notices', () => {
  it('counts the rows of the dataset, not the keys held, after "select all of them"', async () => {
    const element = await mount({
      selectionMode: 'checkbox',
      selectionOptions: { selectAllScope: 'dataset', totalCount: 12480 },
    });
    element.selectEntireDataset();
    element.deselectKeys([1, 2]);
    await element.updateComplete;
    const line = element.shadowRoot!.querySelector('[part="selection-summary"]')!;
    expect(line.textContent.trim()).toBe(`${(12478).toLocaleString()} selected`);
  });

  it('extends with Shift+ArrowDown while the accessibility keys are on', async () => {
    const element = await mount({ selectionMode: 'multiple', a11y: {} });
    rows(element)[1]!.focus();
    press(rows(element)[1]!, ' ');
    press(rows(element)[1]!, 'ArrowDown', { shiftKey: true });
    expect(element.selectedKeys).toEqual([1, 2]);
  });

  it('keeps the focus in the list when the result becomes empty', async () => {
    const element = await mount({ a11y: {} });
    rows(element)[2]!.focus();
    element.data = [];
    await vi.waitFor(() =>
      expect(element.shadowRoot!.activeElement?.getAttribute('part')).toBe('empty'),
    );
  });
});
