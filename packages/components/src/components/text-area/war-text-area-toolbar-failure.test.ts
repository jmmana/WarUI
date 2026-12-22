import { describe, expect, it } from 'vitest';
import { WarTextArea } from './war-text-area.js';

describe('war-text-area without the toolbar chunk', () => {
  it('keeps showing slotted toolbar content', async () => {
    WarTextArea.features.toolbar.load = () => Promise.reject(new Error('offline'));
    const element = new WarTextArea();
    element.innerHTML = '<button slot="header">Mine</button>';
    document.body.append(element);
    await element.updateComplete;
    await element.updateComplete;
    const slot = element.shadowRoot!.querySelector('slot[name="header"]')!;
    expect(slot.parentElement!.hidden).toBe(false);
    element.remove();
  });
});
