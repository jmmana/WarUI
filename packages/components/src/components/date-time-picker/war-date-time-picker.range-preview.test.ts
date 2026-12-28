import { afterEach, describe, expect, test } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';
import { builtin } from './strings.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    selection: 'range',
    viewDate: Date.UTC(2024, 5, 1, 12),
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const cell = (el: WarDateTimePicker, iso: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(`[data-day="${iso}"]`)!;

const said = (el: WarDateTimePicker) =>
  el.shadowRoot!.querySelector('[role=status]')?.textContent.trim() ?? '';

async function pickThenFocus(el: WarDateTimePicker) {
  cell(el, '2024-06-10').click();
  await el.updateComplete;
  cell(el, '2024-06-14').focus();
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F14 the range preview is announced', () => {
  test('with its end and length, and nothing is committed', async () => {
    const el = await mount({ announce: true });
    await pickThenFocus(el);
    expect(said(el)).toMatch(/^Range end preview .*14.*, 5 days selected$/);
    expect(el.rangeValue?.end).toBeFalsy();
  });

  test('is silent without announcements', async () => {
    const el = await mount({});
    await pickThenFocus(el);
    expect(said(el)).not.toContain('preview');
  });
});

describe('DATE-A16-F24 the new strings', () => {
  test('have a Spanish text', () => {
    for (const key of [
      'rangePreviewDays',
      'previousYear',
      'invalidDate',
      'segment.year',
      'violation.required',
      'couldSwap',
    ])
      expect(builtin['es']![key]).not.toBe(builtin['en']![key]);
  });
});
