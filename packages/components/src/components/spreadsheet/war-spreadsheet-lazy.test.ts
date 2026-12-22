import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-spreadsheet.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-spreadsheet before its interaction code arrives', () => {
  it('takes values set before the definition and keeps an early key', async () => {
    document.body.innerHTML =
      '<war-spreadsheet hide-toolbar hide-formula-bar hide-tabs></war-spreadsheet>';
    const element = document.body.querySelector('war-spreadsheet')!;
    element.value = { sheets: [{ name: 'S', cells: { A1: 1, A2: 2 } }] };
    await element.updateComplete;
    const grid = element.shadowRoot!.querySelector('[role=grid]')!;
    expect(grid.getAttribute('aria-activedescendant')).toBe('c-0-0');
    const down = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      cancelable: true,
    });
    grid.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    await vi.waitFor(() =>
      expect(grid.getAttribute('aria-activedescendant')).toBe('c-1-0'),
    );
  });

  it('holds the place of the bars until they are drawn', async () => {
    document.body.innerHTML = '<war-spreadsheet></war-spreadsheet>';
    const element = document.body.querySelector('war-spreadsheet')!;
    await element.updateComplete;
    await vi.waitFor(() =>
      expect(
        element.shadowRoot!.querySelector('[role=toolbar]'),
      ).not.toBeNull(),
    );
    expect(await element.addSheet()).toBe(true);
  });
});
