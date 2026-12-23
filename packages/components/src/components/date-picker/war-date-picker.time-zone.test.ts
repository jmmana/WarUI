import { afterEach, describe, expect, it } from 'vitest';
import {
  createPicker,
  getAll,
  getColumn,
  getEvents,
  getLabels,
  handleChoose,
  handleType,
} from './__fixtures__/time-test-support.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const berlin = {
  mode: 'datetime',
  timeZone: 'Europe/Berlin',
  minuteStep: 30,
} as const;
const isDisabled = (option: HTMLElement) =>
  option.getAttribute('aria-disabled') === 'true' ||
  (option as HTMLButtonElement).disabled;
const getStatus = (el: Awaited<ReturnType<typeof createPicker>>) =>
  getAll(el, '[part=time] [role=status]')[0]!.textContent.trim();

describe('DATE-A07-F24 DST gaps, overlaps and time zones', () => {
  it('moves a skipped time forward, says so and sends the instant', async () => {
    const el = await createPicker({ ...berlin, value: '2027-03-28T01:30' });
    const seen = getEvents(el, 'time-adjusted', 'time-change');
    await handleType(el, '2027-03-28 02:30');
    expect(el.value).toBe('2027-03-28T03:30');
    expect(seen).toEqual([
      ['time-adjusted', { from: '2027-03-28T02:30', to: '2027-03-28T03:30' }],
      ['time-change', { value: '03:30', instant: '2027-03-28T01:30:00.000Z' }],
    ]);
    expect(getStatus(el)).toContain('03:30');
  });
  it('moves it backward when asked', async () => {
    const el = await createPicker({
      ...berlin,
      dstGapPolicy: 'backward',
      value: '2027-03-28T03:30',
    });
    await handleChoose(el, 'Hours', '02');
    expect(el.value).toBe('2027-03-28T01:30');
  });
  it.each([
    ['forward', '2027-03-28T03:30:00.250'],
    ['backward', '2027-03-28T01:30:00.250'],
  ] as const)('keeps the milliseconds moving %s', async (policy, expected) => {
    const el = await createPicker({
      ...berlin,
      dstGapPolicy: policy,
      showMilliseconds: true,
      millisecondStep: 50,
      value: '2027-03-28T00:00:00.000',
    });
    await handleType(el, '2027-03-28 02:30:00.250');
    expect(el.value).toBe(expected);
  });
  it('disables skipped times with the disable policy', async () => {
    const el = await createPicker({
      ...berlin,
      dstGapPolicy: 'disable',
      value: '2027-03-28T01:30',
    });
    const hours = getColumn(el, 'Hours');
    expect(isDisabled(hours[2]!)).toBe(true);
    expect(isDisabled(hours[3]!)).toBe(false);
  });
  it('moves half an hour in a zone with a half hour shift', async () => {
    const el = await createPicker({
      ...berlin,
      timeZone: 'Australia/Lord_Howe',
      minuteStep: 15,
      value: '2026-10-04T01:00',
    });
    await handleType(el, '2026-10-04 02:15');
    expect(el.value).toBe('2026-10-04T02:45');
  });
  it('asks which of a repeated time, with both offsets in words', async () => {
    const el = await createPicker({
      ...berlin,
      dstOverlapPolicy: 'ask',
      value: '2026-10-25T02:30',
    });
    const seen = getEvents(el, 'time-change');
    const offsets = getAll(el, '[part=offset]');
    expect(getLabels(offsets)).toEqual([
      'Central European Summer Time, UTC+02:00',
      'Central European Standard Time, UTC+01:00',
    ]);
    offsets[1]!.click();
    await el.updateComplete;
    expect(seen).toEqual([
      ['time-change', { value: '02:30', instant: '2026-10-25T01:30:00.000Z' }],
    ]);
    expect(getAll(el, '[part=offset]')[1]!.getAttribute('aria-pressed')).toBe(
      'true',
    );
  });
  it('shows no offsets for a time that happens once', async () => {
    const el = await createPicker({
      ...berlin,
      dstOverlapPolicy: 'ask',
      value: '2026-10-25T05:30',
    });
    expect(getAll(el, '[part=offset]')).toHaveLength(0);
  });
});

describe('DATE-A07-F23 localized labels, order and language', () => {
  it('takes label overrides at once', async () => {
    const el = await createPicker({ value: '10:00' });
    el.columnLabels = { hour: 'Hora', minute: 'Minuto' };
    await el.updateComplete;
    expect(getColumn(el, 'Hora').length).toBe(24);
    expect(getColumn(el, 'Minuto').length).toBe(60);
  });
  it('puts AM and PM first where the language does', async () => {
    const el = await createPicker({ lang: 'ko-KR', hourCycle: 'h12' });
    const lists = getAll(el, '[role=listbox]');
    expect(lists[0]!.getAttribute('aria-label')).toBe(el.text('DayPeriod'));
  });
  it('gives the popup the language of the picker', async () => {
    const el = await createPicker({ lang: 'ar-EG' });
    expect(el.shadowRoot!.querySelector('dialog')!.lang).toBe('ar-EG');
  });
});
