/** DATE-A15: placement, months, time columns and the isolation of what is shown. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function create(props: Record<string, unknown> = {}) {
  const el = new WarDateTimePicker();
  el.setAttribute('dir', 'rtl');
  Object.assign(el, { mode: 'date', defaultValue: '2024-05-15', ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const all = (el: WarDateTimePicker, query: string) => [...el.renderRoot.querySelectorAll<HTMLElement>(query)];

describe('F05 popup dir and lang', () => {
  it('writes them on the popup while the direction is observed', async () => {
    const el = await create({ observeDirection: true, locale: 'he-IL' });
    el.show();
    await vi.waitFor(() => expect(all(el, '[part=popup]')[0]?.getAttribute('dir')).toBe('rtl'));
    expect(all(el, '[part=popup]')[0]!.getAttribute('lang')).toBe('he-IL');
  });
});

describe('F09 day period', () => {
  it.each([['ko-KR', 'locale', 0], ['he-IL', 'locale', 2], ['ko-KR', undefined, 2]])('%s with columnOrder %s puts it at %s', async (locale, columnOrder, at) => {
    const el = await create({ mode: 'datetime', display: 'inline', locale, hourCycle: 'h12', columnOrder });
    const period = () => all(el, '[role=listbox]').findIndex((column) => column.querySelectorAll('[role=option]').length === 2);
    await vi.waitFor(() => expect(period()).toBe(at));
  });
});

describe('F10 months per row', () => {
  it('lays the panels out in a grid of that many columns', async () => {
    const el = await create({ display: 'inline', numberOfMonths: 3, monthsPerRow: 2 });
    await vi.waitFor(() => expect(all(el, '.months')[0]?.style.gridTemplateColumns).toContain('2'));
  });
});

describe('F16, F17 and F19 isolation', () => {
  it('wraps the shown text only, takes the isolates off to edit and keeps the value clean', async () => {
    const el = await create({ bidiIsolation: 'unicode' });
    const input = el.renderRoot.querySelector('input')!;
    await vi.waitFor(() => expect(input.value.startsWith('\u2068')).toBe(true));
    input.focus();
    expect(input.value).not.toContain('\u2068');
    expect(JSON.stringify(el.value ?? '')).not.toContain('\u2068');
  });

  it('copies without the marks', async () => {
    const el = await create();
    const input = el.renderRoot.querySelector('input')!;
    input.value = '\u200f15/05';
    input.setSelectionRange(0, input.value.length);
    const data = new DataTransfer();
    input.dispatchEvent(new ClipboardEvent('copy', { clipboardData: data, bubbles: true, cancelable: true }));
    expect(data.getData('text/plain')).toBe('15/05');
  });

  it('isolates the title and says its language when the labels use another', async () => {
    const el = await create({ display: 'inline', locale: 'en-US', uiLocale: 'ar' });
    await vi.waitFor(() => expect(all(el, '[part=title]')[0]?.getAttribute('lang')).toBe('en-US'));
  });
});
