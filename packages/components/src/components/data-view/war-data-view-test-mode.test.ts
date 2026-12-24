import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewFormatHelpers } from './types.js';

function make(extra: Record<string, unknown> = {}): WarDataView {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: [{ id: 1, name: 'One', due: '2026-03-01T23:30:00Z', price: 1234.5 }],
    ...extra,
  });
  document.body.append(element);
  return element;
}

const root = (element: WarDataView) => element.shadowRoot!;

afterEach(() => {
  document.body.replaceChildren();
});

describe('data-view test mode and settled signal', () => {
  it('writes nothing on a list that does not ask for it', async () => {
    const element = make();
    await expect(element.whenSettled()).resolves.toEqual({ error: false });
    expect(root(element).querySelectorAll('[data-war-row]')).toHaveLength(1);
    expect(element.hasAttribute('data-wdv-settled')).toBe(false);
    expect(root(element).textContent).not.toContain('animation: none');
  });

  it('turns transitions off and formats the same way everywhere', async () => {
    const itemTemplate = (_item: unknown, _index: number, context: { format: WarDataViewFormatHelpers }) =>
      `${context.format.date('2026-03-01T23:30:00Z')} ${context.format.number(1234.5)}`;
    const element = make({ testMode: true, itemTemplate });
    await vi.waitFor(() => expect(element.getAttribute('data-wdv-settled')).toBe('true'), { timeout: 5000 });
    expect(root(element).querySelector('style:not([data-feature])')?.textContent).toBeDefined();
    expect(root(element).textContent).toContain('transition: none !important');
    expect(root(element).textContent).toContain('3/1/2026 1,234.5');
    element.testMode = false;
    await vi.waitFor(() => expect(root(element).textContent).not.toContain('animation: none'));
    await vi.waitFor(() => expect(element.hasAttribute('data-wdv-settled')).toBe(false));
  });

  it('is not settled while a load is pending and reports its failure', async () => {
    let fail: (error: Error) => void = () => {};
    const seen: boolean[] = [];
    const element = make({
      testMode: true,
      data: () => new Promise((_resolve, reject) => (fail = reject)),
      onSettled: (detail: { error: boolean }) => seen.push(detail.error),
    });
    await vi.waitFor(() => expect(element.loadState).toBe('loading'));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(element.getAttribute('data-wdv-settled')).not.toBe('true');
    expect(seen).toEqual([]);
    fail(new Error('no'));
    await vi.waitFor(() => expect(element.getAttribute('data-wdv-settled')).toBe('true'), { timeout: 5000 });
    expect(element.hasAttribute('data-wdv-settled-error')).toBe(true);
    expect(seen.at(-1)).toBe(true);
  });
});
