import { describe, expect, it } from 'vitest';
import { WarMegaMenu } from './war-mega-menu.js';

describe('war-mega-menu without the panel chunk', () => {
  it('keeps showing the slotted panel content', async () => {
    WarMegaMenu.features.panel.load = () => Promise.reject(new Error('offline'));
    const element = new WarMegaMenu();
    element.items = [{ id: 'shop', label: 'Shop', sections: [{ links: [{ label: 'All', href: '#all' }] }] }];
    element.innerHTML = '<a slot="panel-shop" href="#sale">Sale</a>';
    document.body.append(element);
    await element.updateComplete;
    element.open('shop');
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('slot[name="panel-shop"]')).not.toBeNull();
    element.remove();
  });
});
