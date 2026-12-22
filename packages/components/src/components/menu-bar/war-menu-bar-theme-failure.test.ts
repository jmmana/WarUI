import { describe, expect, it } from 'vitest';
import { WarMenuBar } from './war-menu-bar.js';

describe('war-menu-bar without the theming chunk', () => {
  it('stays usable and the theme getters answer empty', async () => {
    WarMenuBar.features.theming.load = () =>
      Promise.reject(new Error('offline'));
    const element = new WarMenuBar();
    element.items = [{ id: 'help', label: 'Help' }];
    element.brand = ['#1', 'b5e20'].join('');
    element.palette = 'ocean';
    document.body.append(element);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[data-top]')).not.toBeNull();
    expect(element.brandReport).toBeUndefined();
    expect(element.paletteReport).toBeUndefined();
    expect(element.brandTokensCss).toBe('');
    element.remove();
  });
});
