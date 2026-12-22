import { describe, expect, it } from 'vitest';
import './war-text-area.js';
import type { WarTextArea } from './war-text-area.js';

describe('war-text-area reflected defaults', () => {
  it('keeps the code pattern defaults after a later render', async () => {
    const element = document.createElement('war-text-area') as WarTextArea;
    element.pattern = 'code';
    document.body.append(element);
    await element.updateComplete;
    element.value = 'a';
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('textarea')!.getAttribute('wrap')).toBe('off');
    expect(element.shadowRoot!.querySelector('[part="tab-hint"]')).not.toBeNull();
    element.remove();
  });
});
