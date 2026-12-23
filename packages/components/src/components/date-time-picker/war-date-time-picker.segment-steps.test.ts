import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DATE-A15-F15 segment limits and large step', () => {
  const create31 = async (segmentOverflow: string) => {
    const el = document.createElement('war-date-time-picker');
    Object.assign(el, {
      mode: 'date',
      lang: 'en-GB',
      inputMode: 'segments',
      format: 'dd/MM/yyyy',
      value: '2025-01-31',
      segmentOverflow,
      segmentLargeStep: { year: 10 },
    });
    document.body.append(el);
    await el.updateComplete;
    await vi.waitFor(() =>
      expect(el.shadowRoot!.querySelectorAll('[role=spinbutton]').length).toBe(
        3,
      ),
    );
    return el;
  };
  const press = async (el: WarDateTimePicker, at: number, shiftKey = false) => {
    const segment =
      el.shadowRoot!.querySelectorAll<HTMLElement>('[role=spinbutton]')[at]!;
    segment.focus();
    segment.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        shiftKey,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await el.updateComplete;
  };
  const getText = (el: WarDateTimePicker) =>
    [...el.shadowRoot!.querySelectorAll('[role=spinbutton]')]
      .map((s) => s.textContent!.trim())
      .join('/');
  it.each([
    ['wrap', '01/01/2025'],
    ['carry', '01/02/2025'],
    ['clamp', '31/01/2025'],
  ])('%s on the day', async (overflow, expected) => {
    const el = await create31(overflow);
    await press(el, 0);
    expect(getText(el)).toBe(expected);
    await press(el, 2, true);
    expect(getText(el).slice(-4)).toBe('2035');
  });
});
