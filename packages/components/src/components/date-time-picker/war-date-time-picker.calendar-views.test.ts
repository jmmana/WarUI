import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  calendar: string,
  year = 2025,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.calendar = calendar;
  el.locale = 'en';
  el.value = new Date(Date.UTC(year, 2, 25));
  document.body.append(el);
  el.show();
  await el.updateComplete;
  return el;
}

const labels = (el: WarDateTimePicker): string[] =>
  [...el.shadowRoot!.querySelectorAll<HTMLElement>('[role=gridcell]')].map(
    (c) => c.textContent!.trim(),
  );

afterEach(() => document.body.replaceChildren());

describe('non-Gregorian month and year views', () => {
  it('lists Persian months in the month view', async () => {
    const el = await create('persian');
    (el as unknown as { view: string }).view = 'month';
    await el.updateComplete;
    const names = labels(el);
    expect(names).toHaveLength(12);
    expect(names[0]).toMatch(/Farvardin/);
  });
  it('lists Hebrew months of a leap year', async () => {
    const el = await create('hebrew', 2024);
    (el as unknown as { view: string }).view = 'month';
    await el.updateComplete;
    expect(labels(el)).toHaveLength(13);
  });
  it('shows Persian years in the year view', async () => {
    const el = await create('persian');
    (el as unknown as { view: string }).view = 'year';
    await el.updateComplete;
    expect(labels(el).some((l) => l.includes('1404'))).toBe(true);
    expect(labels(el).some((l) => l.includes('2025'))).toBe(false);
  });
});

describe('skipped days in zoned mode', () => {
  it('disables 2011-12-30 in Pacific/Apia', async () => {
    const el = new WarDateTimePicker();
    el.devWarnings = false;
    el.valueMode = 'zoned';
    el.timeZone = 'Pacific/Apia';
    el.value = new Date(Date.UTC(2011, 11, 20));
    document.body.append(el);
    el.show();
    await el.updateComplete;
    const cell = (iso: string) =>
      el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;
    expect(cell('2011-12-30').matches('[aria-disabled=true],[disabled]')).toBe(
      true,
    );
    expect(cell('2011-12-29').matches('[aria-disabled=true],[disabled]')).toBe(
      false,
    );
  });
});
