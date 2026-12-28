import { afterEach, describe, expect, it, vi } from 'vitest';
// The component alone: nothing else registers the aligned scroll.
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

afterEach(() => document.body.replaceChildren());

async function mount(): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  element.setAttribute('selection-mode', 'multiple');
  element.keyField = 'id';
  element.data = Array.from({ length: 20 }, (_, id) => ({ id }));
  document.body.append(element);
  await vi.waitFor(() =>
    expect(element.shadowRoot!.querySelector('[data-war-row]')).not.toBeNull(),
  );
  await element.whenSettled();
  return element;
}

const getFocusedKey = (element: WarDataView) =>
  element.shadowRoot!.activeElement?.getAttribute('data-key');

describe('war-data-view moves the real focus of a plain list', () => {
  it('with focusIndex', async () => {
    const element = await mount();
    await element.focusIndex(7);
    expect(getFocusedKey(element)).toBe('7');
  });

  it('with scrollToIndex and focus', async () => {
    const element = await mount();
    await element.scrollToIndex(3, { focus: true });
    expect(getFocusedKey(element)).toBe('3');
  });
});
