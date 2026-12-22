import { describe, expect, it, vi } from 'vitest';
import { WarMonthYearPicker } from './war-month-year-picker.js';

const feature = WarMonthYearPicker.features.editable as { load: () => Promise<object> };
const realLoad = feature.load;

/** An editable picker whose typed-input code arrives only when `finish` runs. */
async function makeWaiting(result: () => Promise<object>) {
  let finish!: () => void;
  const gate = new Promise<void>((resolve) => (finish = resolve));
  feature.load = () => gate.then(result);
  const el = document.createElement('war-month-year-picker');
  el.editable = true;
  document.body.append(el);
  // Not `updateComplete`: it also waits for the code held back here.
  const input = await vi.waitFor(() => {
    const found = el.shadowRoot?.querySelector<HTMLInputElement>('.myp-input');
    if (!found) throw new Error('not rendered yet');
    return found;
  });
  const commit = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    input.dispatchEvent(new Event('blur'));
  };
  return { el, commit, finish };
}

describe('WarMonthYearPicker typed input before its code loads', () => {
  it('marks the text invalid when the code cannot load', async () => {
    const { el, commit, finish } = await makeWaiting(() => Promise.reject(new Error('offline')));
    const invalid = vi.fn();
    el.addEventListener('war-invalid-input', invalid);
    commit('03/2025');
    finish();
    await vi.waitFor(() => expect(invalid).toHaveBeenCalledTimes(1));
    expect(el.getValue()).toBeNull();
    el.remove();
  });

  it('applies the typed text once the code arrives', async () => {
    const { el, commit, finish } = await makeWaiting(realLoad);
    const changes = vi.fn();
    el.addEventListener('war-value-change', changes);
    commit('03/2025');
    expect(el.getValue()).toBeNull();
    finish();
    await vi.waitFor(() => expect(el.getValue()?.key).toBe('2025-03'));
    expect(changes).toHaveBeenCalledTimes(1);
    el.remove();
  });
});
