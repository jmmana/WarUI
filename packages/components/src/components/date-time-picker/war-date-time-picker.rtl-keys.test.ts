/** DATE-A15-F11 to F13: what the horizontal arrows mean in a right-to-left picker. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function create(props: Record<string, unknown> = {}) {
  const el = new WarDateTimePicker();
  el.setAttribute('dir', 'rtl');
  Object.assign(el, { mode: 'date', display: 'inline', defaultValue: '2024-05-15', ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const day = (el: WarDateTimePicker, value: string) => el.renderRoot.querySelector<HTMLElement>(`[data-day="${value}"]`)!;
const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
const active = (el: WarDateTimePicker) => (el.renderRoot as ShadowRoot).activeElement?.getAttribute('data-day');

describe('F11 and F12 keyboardMode', () => {
  it.each([
    [undefined, '2024-05-16'],
    ['logical', '2024-05-14'],
  ])('keyboardMode %s: ArrowLeft goes to %s', async (keyboardMode, expected) => {
    const el = await create({ keyboardMode });
    day(el, '2024-05-15').focus();
    press(day(el, '2024-05-15'), 'ArrowLeft');
    await vi.waitFor(() => expect(active(el)).toBe(expected));
  });

  it('reads the attribute', async () => {
    const el = await create();
    el.setAttribute('keyboard-mode', 'logical');
    expect(el.keyboardMode).toBe('logical');
  });
});
