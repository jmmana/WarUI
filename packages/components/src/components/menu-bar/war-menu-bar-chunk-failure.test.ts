import { describe, expect, it } from 'vitest';
import { WarMenuBar } from './war-menu-bar.js';

describe('war-menu-bar without the menus chunk', () => {
  it('draws the items and moves along them with the keyboard', async () => {
    WarMenuBar.features.menus.load = () => Promise.reject(new Error('offline'));
    const element = new WarMenuBar();
    element.items = [
      { id: 'file', label: 'File', children: [{ id: 'open', label: 'Open' }] },
      { id: 'help', label: 'Help' },
    ];
    document.body.append(element);
    await element.updateComplete;
    const [file, help] = element.shadowRoot!.querySelectorAll<HTMLElement>('[data-top]');
    file!.focus();
    file!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    expect(element.shadowRoot!.activeElement).toBe(help);
    element.remove();
  });
});
