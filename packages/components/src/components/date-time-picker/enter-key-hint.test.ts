import { afterEach, describe, expect, it } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => document.body.replaceChildren());

const inner = (el: WarDateTimePicker) =>
  el.shadowRoot!.querySelector('input')!;

describe('enterKeyHint', () => {
  it('reaches the inner input when set after the first render', async () => {
    const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
    document.body.append(el);
    await el.updateComplete;
    expect(inner(el).hasAttribute('enterkeyhint')).toBe(false);
    el.enterKeyHint = 'done';
    await el.updateComplete;
    expect(inner(el).getAttribute('enterkeyhint')).toBe('done');
  });

  it('follows the enterkeyhint attribute', async () => {
    const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
    document.body.append(el);
    await el.updateComplete;
    el.setAttribute('enterkeyhint', 'go');
    await el.updateComplete;
    expect(inner(el).getAttribute('enterkeyhint')).toBe('go');
  });
});
