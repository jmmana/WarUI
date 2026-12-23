import { afterEach, describe, expect, it } from 'vitest';
import {
  createPicker,
  getAll,
  getColumn,
  getEvents,
  getInput,
  getLabels,
  handleChoose,
  handlePress,
  handleType,
} from './__fixtures__/time-test-support.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const settle = async (el: WarDatePicker) => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
};
const names = (seen: [string, unknown][]) => seen.map(([name]) => name);
const button = (el: WarDatePicker, part: string) =>
  getAll(el, `[part=${part}]`)[0]!;
const day = (el: WarDatePicker, date: string) =>
  getAll(el, `[data-date="${date}"]`)[0]!;

describe('DATE-A07-F04 seconds', () => {
  it('adds 60 entries, keeps hidden seconds until an edit and keeps minutes', async () => {
    const el = await createPicker({ showSeconds: true, value: '03:12:47' });
    expect(getColumn(el, 'Seconds')).toHaveLength(60);
    expect(getInput(el).value).toBe('03:12:47');
    el.showSeconds = false;
    await el.updateComplete;
    expect(el.value).toBe('03:12:47');
    await handleChoose(el, 'Minutes', '13');
    expect(el.value).toBe('03:13');
    el.showMinutes = false;
    await el.updateComplete;
    expect(getColumn(el, 'Minutes')).toHaveLength(0);
    el.showSeconds = true;
    await el.updateComplete;
    expect(getColumn(el, 'Minutes')).toHaveLength(60);
  });
});

describe('DATE-A07-F07 off-step values', () => {
  it('rounds in each direction and stays inside the day', async () => {
    const el = await createPicker({
      minuteStep: 15,
      stepStrict: 'round',
      value: '09:07',
    });
    await settle(el);
    expect(el.value).toBe('09:00');
    el.value = '09:08';
    await settle(el);
    expect(el.value).toBe('09:15');
    el.stepRounding = 'floor';
    el.value = '09:14';
    await settle(el);
    expect(el.value).toBe('09:00');
    el.stepRounding = 'ceil';
    el.value = '23:50';
    await settle(el);
    expect(el.value).toBe('23:45');
  });
  it('keeps the value when off and reports step when rejecting', async () => {
    const el = await createPicker({ minuteStep: 15, value: '09:07' });
    expect(getInput(el).value).toBe('09:07');
    expect(getAll(el, '[aria-label^="Minutes"] [aria-selected=true]')).toEqual(
      [],
    );
    const seen = getEvents(el, 'invalid');
    el.stepStrict = 'reject';
    el.value = '09:08';
    await settle(el);
    expect(el.value).toBe('09:08');
    expect(seen).toEqual([['invalid', { reason: 'step' }]]);
    expect(el.checkValidity()).toBe(false);
  });
});

describe('DATE-A07-F14 date-time bounds', () => {
  it('limits only the boundary days and takes the stricter minimum', async () => {
    const el = await createPicker({
      mode: 'datetime',
      value: '2024-03-15T12:00',
      minDateTime: '2024-03-15T10:30',
      maxDateTime: '2024-03-20T17:00',
    });
    expect(getColumn(el, 'Hours')[9]!.disabled).toBe(true);
    expect(
      day(el, '2024-03-14').closest('[aria-disabled=true]'),
    ).not.toBeNull();
    expect(getAll(el, '#time-bounds')[0]!.textContent).toContain('10:30');
    el.value = '2024-03-16T12:00';
    await el.updateComplete;
    expect(getColumn(el, 'Hours')[0]!.disabled).toBe(false);
    el.value = '2024-03-15T12:00';
    el.minTime = '11:00';
    await el.updateComplete;
    expect(getColumn(el, 'Hours')[10]!.disabled).toBe(true);
    el.value = '2024-03-20T18:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
  });
});

describe('DATE-A07-F18 default time', () => {
  it('applies to a first pick, searches forward and then backward', async () => {
    const el = await createPicker({
      mode: 'datetime',
      defaultTime: '09:00',
      minuteStep: 30,
      disabledTimes: [{ from: '09:00', to: '10:00' }],
    });
    el.value = '';
    await el.updateComplete;
    const pick = async (n: number) => {
      el.value = '';
      await el.updateComplete;
      const cell = getAll(el, '[data-date]').filter(
        (c) => !c.closest('[aria-disabled=true]'),
      )[n]!;
      cell.click();
      await el.updateComplete;
      return el.value.slice(11);
    };
    expect(await pick(10)).toBe('10:00');
    el.disabledTimes = [{ from: '09:00', to: '24:00' }];
    expect(await pick(11)).toBe('08:30');
  });
});

describe('DATE-A07-F21 apply and cancel', () => {
  const create = () => createPicker({ value: '08:00', commitMode: 'confirm' });
  it('changes nothing until Apply and then once', async () => {
    const el = await create();
    const seen = getEvents(el, 'change', 'apply');
    await handleChoose(el, 'Hours', '10');
    await handleChoose(el, 'Minutes', '20');
    expect([el.value, seen.length]).toEqual(['08:00', 0]);
    button(el, 'apply').click();
    await el.updateComplete;
    expect(el.value).toBe('10:20');
    expect(names(seen)).toEqual(['apply', 'change']);
    expect(el.open).toBe(false);
  });
  it('drops the draft on Cancel, Escape and closing, unless told to apply', async () => {
    const el = await create();
    await handleChoose(el, 'Hours', '10');
    button(el, 'cancel').click();
    await el.updateComplete;
    expect([el.value, el.open]).toEqual(['08:00', false]);
    await el.show();
    await handleChoose(el, 'Hours', '10');
    el.hide();
    await settle(el);
    expect(el.value).toBe('08:00');
    el.outsideClick = 'apply';
    await el.show();
    await handleChoose(el, 'Hours', '11');
    el.hide();
    await settle(el);
    expect(el.value).toBe('11:00');
  });
  it('applies with Enter and has no buttons when immediate', async () => {
    const el = await create();
    const hour = getColumn(el, 'Hours')[9]!;
    hour.click();
    await el.updateComplete;
    await handlePress(el, hour, 'Enter');
    expect(el.value).toBe('09:00');
    el.commitMode = 'immediate';
    await el.show();
    expect(getAll(el, '[part=apply]')).toHaveLength(0);
  });
});

describe('DATE-A07-F25 programmatic time', () => {
  it('sets only the time, in order, and can be silent', async () => {
    const el = await createPicker({
      mode: 'datetime',
      value: '2024-03-15T10:00',
      maxTime: '18:00',
    });
    const seen = getEvents(el, 'invalid', 'time-change', 'change');
    await el.setTime('14:45');
    expect(el.value).toBe('2024-03-15T14:45');
    expect(names(seen)).toEqual(['time-change', 'change']);
    seen.length = 0;
    await el.setTime('99:00');
    expect(seen).toEqual([['invalid', { reason: 'parse' }]]);
    seen.length = 0;
    await el.setTime('19:00');
    expect(names(seen)).toEqual(['invalid', 'time-change', 'change']);
    seen.length = 0;
    await el.setTime('09:15', { silent: true });
    expect([el.value, seen.length]).toEqual(['2024-03-15T09:15', 0]);
    expect(el.getTime()).toEqual({
      hours: 9,
      minutes: 15,
      seconds: 0,
      milliseconds: 0,
    });
    el.value = '';
    expect(el.getTime()).toBeNull();
  });
  it('focuses a column of the open popup only', async () => {
    const el = await createPicker({ value: '10:30' });
    el.focusColumn('minutes');
    expect(el.shadowRoot!.activeElement?.textContent?.trim()).toBe('30');
    el.hide();
    el.focusColumn('hours');
    expect(el.shadowRoot!.activeElement?.textContent?.trim()).not.toBe('10');
  });
});

describe('DATE-A07-F08 display format', () => {
  it('follows the locale, the cycle and then timeFormat', async () => {
    const el = await createPicker({
      hourCycle: undefined,
      lang: 'en-US',
      value: '18:05',
    });
    expect(getInput(el).value).toBe('6:05 PM');
    el.lang = 'de-DE';
    el.requestUpdate();
    await el.updateComplete;
    expect(getInput(el).value).toBe('18:05');
    el.timeFormat = "HH'h'mm";
    await el.updateComplete;
    expect(getInput(el).value).toBe('18h05');
    await handleType(el, '7:30');
    expect(el.value).toBe('07:30');
    expect(getLabels(getColumn(el, 'Hours'))).toHaveLength(24);
  });
});
