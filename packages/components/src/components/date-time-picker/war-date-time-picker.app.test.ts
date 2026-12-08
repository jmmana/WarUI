import { afterEach, describe, expect, test } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(attrs: string): Promise<WarDateTimePicker> {
  document.body.innerHTML = `<war-date-time-picker ${attrs}></war-date-time-picker>`;
  const el = document.querySelector(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  await el.updateComplete;
  return el;
}
const q = <T extends Element>(el: WarDateTimePicker, s: string) =>
  el.shadowRoot!.querySelector<T>(s)!;

async function typeAndLeave(el: WarDateTimePicker, text: string) {
  const input = q<HTMLInputElement>(el, 'input');
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new FocusEvent('blur'));
  await el.updateComplete;
}

describe('war-date-time-picker in an app', () => {
  test('shows the label and associates it with the input', async () => {
    const el = await mount('label="Due date"');
    const label = q<HTMLLabelElement>(el, 'label[part=label]');
    expect(label.textContent?.trim()).toBe('Due date');
    expect(label.htmlFor).toBe(q<HTMLInputElement>(el, 'input').id);
  });

  test('accepts the reader locale order and reports the calendar day', async () => {
    const el = await mount(
      'mode="date" lang="en-US" time-zone="America/Bogota"',
    );
    const days: unknown[] = [];
    el.addEventListener('war-value-change', (e) =>
      days.push((e as CustomEvent<{ date: string }>).detail.date),
    );
    await typeAndLeave(el, '12/15/2026');
    expect(days).toEqual(['2026-12-15']);
  });

  test('never ignores text it cannot parse', async () => {
    const el = await mount('mode="date" lang="en-US"');
    const invalid: unknown[] = [];
    el.addEventListener('war-invalid', (e) =>
      invalid.push((e as CustomEvent).detail),
    );
    await typeAndLeave(el, '15/12/2026');
    expect(invalid).toHaveLength(1);
    expect(q(el, 'input').getAttribute('aria-invalid')).toBe('true');
    expect(q<HTMLInputElement>(el, 'input').value).toBe('15/12/2026');
  });
});
