import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarColorPicker } from './war-color-picker.js';

afterEach(() => document.body.replaceChildren());

describe('component entry: the eyedropper loads when asked for', () => {
  it('shows the unsupported text without importing the module', async () => {
    const picker = new WarColorPicker();
    Object.assign(picker, {
      displayMode: 'inline',
      panels: ['area', 'eyedropper'],
      eyedropper: true,
      eyedropperFallback: 'message',
      eyedropperUnsupportedText: 'NOPE',
    });
    document.body.append(picker);
    await vi.waitFor(() =>
      expect(picker.shadowRoot!.textContent).toContain('NOPE'),
    );
  });
});
