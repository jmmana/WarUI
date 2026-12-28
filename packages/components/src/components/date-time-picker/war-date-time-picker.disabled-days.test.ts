import { afterEach, describe, expect, it, test, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const cell = (el: WarDateTimePicker, iso: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(`[data-day="${iso}"]`)!;
const described = (el: WarDateTimePicker, iso: string) =>
  el.shadowRoot!.getElementById(
    cell(el, iso).getAttribute('aria-describedby')!,
  )!.textContent;

const limited = {
  viewDate: Date.UTC(2024, 4, 15, 12),
  min: '2024-05-10',
  disabledDates: ['2024-05-20'],
} as const;

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F08 disabled days', () => {
  test('before min stays a native disabled button, now also aria-disabled', async () => {
    const el = await mount({
      ...limited,
      disabledDates: [...limited.disabledDates],
    });
    const day = cell(el, '2024-05-09');
    expect([day.disabled, day.getAttribute('aria-disabled')]).toEqual([
      true,
      'true',
    ]);
  });

  test('focusable: reachable, described with the reason and never picked', async () => {
    const el = await mount({
      ...limited,
      disabledDates: [...limited.disabledDates],
      disabledFocusPolicy: 'focusable',
    });
    expect(cell(el, '2024-05-09').disabled).toBe(false);
    expect(described(el, '2024-05-09')).toBe('Before the earliest date');
    expect(described(el, '2024-05-20')).toBe('This date is not available.');
    expect(cell(el, '2024-05-20').getAttribute('aria-label')).toBe(
      'Monday, May 20, 2024',
    );
    cell(el, '2024-05-09').click();
    cell(el, '2024-05-20').click();
    await el.updateComplete;
    expect(el.value).toBeFalsy();
  });
});

describe('DATE-A16-F09 initial focus', () => {
  test('with today disabled and nothing selected, the first enabled day takes it', async () => {
    const now = new Date();
    const iso = (day: number) =>
      new Date(Date.UTC(now.getFullYear(), now.getMonth(), day))
        .toISOString()
        .slice(0, 10);
    const today = iso(now.getDate());
    const first = today.endsWith('-01') ? iso(2) : iso(1);
    const el = await mount({ display: 'popup', disabledDates: [today] });
    el.show();
    await vi.waitFor(() =>
      expect(cell(el, first)?.getAttribute('tabindex')).toBe('0'),
    );
  });
});

describe('war-date-time-picker translated limit texts', () => {
  it('reads a sentence, not a key, once translations are on', async () => {
    const element = document.createElement(
      'war-date-time-picker',
    ) as WarDateTimePicker;
    Object.assign(element, {
      mode: 'date',
      display: 'inline',
      messages: {},
      disabledFocusPolicy: 'focusable',
      min: '2024-03-10',
      defaultValue: '2024-03-15',
    });
    const missing: unknown[] = [];
    element.addEventListener('war-missing-translation', (e) => missing.push(e));
    document.body.append(element);
    await element.updateComplete;
    const text = element.shadowRoot!.textContent;
    expect(text).toContain('Before the earliest date');
    expect(text).not.toContain('beforeMin');
    expect(missing).toEqual([]);
  });
});
