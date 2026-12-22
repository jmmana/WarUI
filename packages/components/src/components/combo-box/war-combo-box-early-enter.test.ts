import { expect, test, vi } from 'vitest';

// Only the class is imported, so the tags module arrives with the lazy chunk.
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

test('Enter before the tags chunk loads waits for it instead of throwing', async () => {
  const el = document.createElement('war-combo-box');
  const ctor = el.constructor as typeof WarComboBox;
  const feature = ctor.features['multiple'];
  const load = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  Object.assign(feature, { load: () => gate.then(load) });
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.error);
  window.addEventListener('error', onError);
  try {
    Object.assign(el, { multiple: true, options: ['Lisbon'] });
    // The tags module adds through this method: record when it reaches it.
    const added = vi.fn(() => false);
    Object.assign(el, { applyAddTag: added });
    document.body.append(el);
    // updateComplete would wait for the held chunk.
    await expect.poll(() => el.shadowRoot!.querySelector('input')).toBeTruthy();
    const input = el.shadowRoot!.querySelector('input')!;
    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      input.dispatchEvent(event);
      return event;
    };
    input.value = 'Porto';
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true }),
    );
    press('o');
    expect(press('Enter').defaultPrevented).toBe(true);
    expect(added).not.toHaveBeenCalled();
    expect(errors).toEqual([]);
    release();
    await expect.poll(() => added.mock.calls).toEqual([['Porto']]);
  } finally {
    window.removeEventListener('error', onError);
    Object.assign(feature, { load });
    el.remove();
  }
});
