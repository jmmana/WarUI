import { describe, expect, it } from 'vitest';
import { WarTextArea } from './war-text-area.js';

describe('war-text-area without the pattern chunk', () => {
  it('keeps the textarea with the text of an inline box', async () => {
    WarTextArea.features!.pattern!.load = () => Promise.reject(new Error('offline'));
    const element = document.createElement('war-text-area');
    element.pattern = 'inline';
    element.value = 'Draft';
    document.body.append(element);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector<HTMLElement>('[part~="field-row"]')?.hidden).toBe(false);
    expect(element.shadowRoot!.querySelector('textarea')?.value).toBe('Draft');
    element.remove();
  });
});
