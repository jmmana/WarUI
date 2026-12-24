import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(props: Partial<WarDateTimePicker> = {}) {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    mode: 'time',
    selection: 'range',
    showRangeTime: true,
    display: 'inline',
    timeZone: 'UTC',
    defaultStartTime: '09:00',
    defaultEndTime: '17:00',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const times = (el: WarDateTimePicker) => {
  const { start, end } = el.getRangeDateTimes();
  return [start?.slice(11) ?? null, end?.slice(11) ?? null];
};
/** A date range, so that the ends have a day to report. */
const day = (from: string, to = from) => ({ defaultRangeValue: { start: from, end: to } });

afterEach(() => document.body.replaceChildren());

describe('time range ends', () => {
  it('shifts the end to keep the minimum duration', async () => {
    const el = await create({ ...day('2024-03-15'), rangeStartPolicy: 'shift', minDuration: 60 });
    expect(el.setRangeTimeValue('start', '18:00')).toBe(true);
    expect(times(el)).toEqual(['18:00', '19:00']);
  });

  it('empties the end when asked, and when no end fits, and says why', async () => {
    const el = await create({ ...day('2024-03-15'), rangeStartPolicy: 'clear' });
    el.setRangeTimeValue('start', '18:00');
    expect(times(el)).toEqual(['18:00', null]);
    const other = await create({ ...day('2024-03-15'), rangeStartPolicy: 'shift', minDuration: 600 });
    other.setRangeTimeValue('start', '20:00');
    await other.updateComplete;
    expect(times(other)).toEqual(['20:00', null]);
    expect(other.shadowRoot!.textContent).toContain('End time cleared');
  });

  it('reads an earlier end as the next day when overnight is allowed', async () => {
    const el = await create({ ...day('2024-03-15'), allowOvernight: true, showDuration: true });
    expect(el.setRangeTimeValue('end', '02:00')).toBe(true);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=duration]')!.textContent).toBe('17h');
  });

  it('measures real elapsed time over a clock change', async () => {
    const el = await create({
      mode: 'datetime',
      timeZone: 'America/New_York',
      showDuration: true,
      defaultStartTime: '00:00',
      defaultEndTime: '04:00',
      ...day('2024-03-10'),
    });
    expect(el.shadowRoot!.querySelector('[part=duration]')!.textContent).toBe('3h');
  });

  it('refuses a disabled time inside the range for contiguousOnly', async () => {
    const lunch = (time: string) => time === '12:00';
    const el = await create({ ...day('2024-03-15'), contiguousOnly: true, disabledRangeTime: lunch, defaultEndTime: '11:00' });
    expect(el.setRangeTimeValue('end', '13:00')).toBe(false);
    expect(times(el)).toEqual(['09:00', '11:00']);
  });

  it('refuses a disabled day inside the range for contiguousOnly', async () => {
    const el = await create({ mode: 'date', disabledDates: ['2024-03-13'], allowDisabledInRange: true, contiguousOnly: true, defaultValue: '2024-03-01' });
    const pick = async (iso: string) => {
      await el.updateComplete;
      el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!.click();
    };
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-day]')).not.toBeNull());
    await pick('2024-03-12');
    await pick('2024-03-14');
    expect(el.rangeValue?.end === '2024-03-14' && el.rangeValue.start === '2024-03-12').toBe(false);
  });
});
