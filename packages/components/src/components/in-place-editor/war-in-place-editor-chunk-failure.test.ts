import { describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';

describe('war-in-place-editor without the editor chunk', () => {
  it('keeps showing the value', async () => {
    WarInPlaceEditor.features!.editor!.load = () => Promise.reject(new Error('offline'));
    const element = document.createElement('war-in-place-editor');
    element.value = 'Ada';
    element.editing = true;
    document.body.append(element);
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('[part~="display"]')?.textContent).toContain('Ada');
    element.remove();
  });
});
