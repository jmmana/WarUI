import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-date-picker.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function create(props: Partial<WarDatePicker>) {
  const el = document.createElement('war-date-picker');
  Object.assign(el, {
    mode: 'time',
    selectionMode: 'range',
    hourCycle: 'h23',
    lang: 'en',
    ...props,
  });
  document.body.append(el);
  await vi.waitFor(() => expect(el.time).toBeDefined(), { timeout: 10_000 });
  await el.updateComplete;
  return el;
}

describe('contiguousOnly at the granularity of the picker', () => {
  const day = { value: '09:00/17:00', contiguousOnly: true };

  it.each([
    ['disabledTimes', { disabledTimes: [{ from: '12:05', to: '12:10' }] }],
    [
      'isTimeDisabled',
      {
        minuteStep: 5,
        isTimeDisabled: (value: string) => value === '12:05',
      },
    ],
  ])('rejects a gap of five minutes from %s', async (_name, rule) => {
    const el = await create({ ...day, ...rule });
    expect(el.checkValidity()).toBe(false);
    el.value = '09:00/12:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it('looks at each day of two weeks once for one start', async () => {
    const isTimeDisabled = vi.fn(
      (value: string) => value === '2026-05-15T12:05',
    );
    const el = await create({
      mode: 'datetime',
      contiguousOnly: true,
      minuteStep: 5,
      isTimeDisabled,
      value: '2026-05-03T10:00/2026-05-15T12:05',
    });
    el.value = '2026-05-03T10:00/2026-05-17T18:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    isTimeDisabled.mockClear();
    el.value = '2026-05-03T10:00/2026-05-15T11:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    // Once for every slot of the thirteen days, however often it is asked.
    expect(isTimeDisabled.mock.calls.length).toBeLessThan(2 * 13 * 288);
  });
});

describe('war-date-picker range across midnight', () => {
  it('looks at the whole of a later day', async () => {
    const el = await create({
      mode: 'datetime',
      contiguousOnly: true,
      isTimeDisabled: (value: string) => value === '2026-05-04T00:00',
      value: '2026-05-03T10:00/2026-05-04T09:00',
    });
    expect(el.checkValidity()).toBe(false);
  });
});

describe('war-date-picker range and null', () => {
  it('reads null as an empty end', async () => {
    const el = await create({
      value: { start: '09:00', end: null } as unknown as string,
    });
    expect(el.value).toBe('09:00/');
    el.value = null as unknown as string;
    await el.updateComplete;
    expect([el.value, el.rangeStart, el.rangeEnd]).toEqual(['', '', '']);
    el.rangeStart = '10:00';
    el.rangeEnd = null as unknown as string;
    await el.updateComplete;
    expect(el.value).toBe('10:00/');
  });

  it('starts with null', async () => {
    const el = await create({ value: null as unknown as string });
    expect(el.value).toBe('');
  });
});
