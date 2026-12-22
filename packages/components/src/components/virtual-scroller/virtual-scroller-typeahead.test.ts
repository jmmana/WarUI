import { afterEach, describe, expect, it } from 'vitest';
import './war-virtual-scroller.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';

afterEach(() => document.body.replaceChildren());

describe('virtual scroller typeahead', () => {
  it('keeps the typed buffer when a search takes longer than the timeout', async () => {
    const list = document.createElement(
      'war-virtual-scroller',
    ) as WarVirtualScroller;
    const names = ['Alpha', 'Zulu', 'Zamboanga'];
    Object.assign(list, {
      items: names,
      height: 200,
      typeahead: true,
      typeaheadTimeout: 20,
      focusModel: 'roving',
      getItemText: (name: string) => {
        // A search slower than the pause that resets the buffer.
        const end = performance.now() + 30;
        while (performance.now() < end);
        return name;
      },
    });
    document.body.appendChild(list);
    await list.updateComplete;
    const viewport = list.shadowRoot!.querySelector('.viewport')!;
    for (const key of ['z', 'a']) {
      viewport.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await new Promise((done) => setTimeout(done, 5));
    }
    expect(list.activeIndex).toBe(2);
  });
});
