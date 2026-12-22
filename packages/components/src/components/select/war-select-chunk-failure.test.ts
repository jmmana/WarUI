import { describe, expect, it } from 'vitest';
import { WarSelect } from './war-select.js';

describe('war-select without the multiple chunk', () => {
  it('keeps the picks of a confirmed selection that has no Apply button', async () => {
    WarSelect.features!.multiple!.load = () => Promise.reject(new Error('offline'));
    const element = document.createElement('war-select');
    element.multiple = true;
    element.confirmSelection = true;
    element.options = ['A', 'B'];
    document.body.append(element);
    element.show();
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLElement>('[part~="option"]')!.click();
    element.hide('outside');
    await element.updateComplete;
    expect(element.value).toEqual(['A']);
    element.remove();
  });
});
