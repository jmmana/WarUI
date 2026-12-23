import { afterEach, describe, expect, it } from 'vitest';
import {
  getAll,
  getColumn,
  getLabels,
  getInput,
  handleChoose,
  handleType,
  handlePress,
  getEvents,
  createPicker,
} from './__fixtures__/time-test-support.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DATE-A07-F01 time only, 24 hours', () => {
  it('offers 00-23 and 00-59 with no calendar, commits and clears', async () => {
    const el = await createPicker();
    expect(getAll(el, '[part=grid], [part=today]')).toHaveLength(0);
    expect(getColumn(el, 'Hours')).toHaveLength(24);
    expect(getColumn(el, 'Minutes')).toHaveLength(60);
    const seen = getEvents(el, 'change');
    await handleChoose(el, 'Hours', '14');
    await handleChoose(el, 'Minutes', '30');
    expect(getInput(el).value).toBe('14:30');
    expect(el.value).toBe('14:30');
    expect(seen).toHaveLength(2);
    el.clear();
    await el.updateComplete;
    expect(getInput(el).value).toBe('');
    expect(seen.at(-1)).toEqual(['change', { value: '' }]);
  });
});

describe('DATE-A07-F02 date and time', () => {
  it('keeps each part when the other changes and says which changed', async () => {
    const el = await createPicker({
      mode: 'datetime',
      value: '2024-03-15T09:00',
    });
    expect(getAll(el, '[part=grid]').length).toBeGreaterThan(0);
    expect(getAll(el, 'dialog')[0]!.getAttribute('aria-label')).toBe(
      'Choose date and time',
    );
    const seen = getEvents(el, 'date-change', 'time-change', 'change');
    getAll(el, '[data-date="2024-03-12"]')[0]!.click();
    await el.updateComplete;
    expect(el.value).toBe('2024-03-12T09:00');
    expect(seen.map(([name]) => name)).toEqual(['change', 'date-change']);
    seen.length = 0;
    await handleChoose(el, 'Hours', '10');
    expect(el.value).toBe('2024-03-12T10:00');
    expect(seen.map(([name]) => name)).toEqual(['change', 'time-change']);
    el.timePanelPosition = 'bottom';
    await el.updateComplete;
    expect(getAll(el, '.time-slot')[0]!.getAttribute('data-position')).toBe(
      'bottom',
    );
  });
  it('takes today when a time is picked first', async () => {
    const el = await createPicker({
      mode: 'datetime',
      getNow: () => new Date(2024, 2, 20, 8, 0),
    });
    await handleChoose(el, 'Hours', '10');
    expect(el.value).toBe('2024-03-20T10:00');
  });
});

describe('DATE-A07-F03 hour cycles', () => {
  it('lists each cycle and stores 24-hour values', async () => {
    const el = await createPicker({ hourCycle: 'h12', value: '19:45' });
    expect(getLabels(getColumn(el, 'Hours')).slice(0, 3)).toEqual([
      '12',
      '01',
      '02',
    ]);
    expect(getInput(el).value).toBe('7:45 PM');
    await handleChoose(el, 'AM', 'AM');
    expect(el.value).toBe('07:45');
    await handleChoose(el, 'Hours', '12');
    expect(el.value).toBe('00:45');
    await handleChoose(el, 'AM', 'PM');
    expect(el.value).toBe('12:45');
    for (const [cycle, first, last] of [
      ['h11', '00', '11'],
      ['h23', '00', '23'],
      ['h24', '01', '24'],
    ] as const) {
      el.hourCycle = cycle;
      await el.updateComplete;
      expect(getLabels(getColumn(el, 'Hours')).at(0)).toBe(first);
      expect(getLabels(getColumn(el, 'Hours')).at(-1)).toBe(last);
    }
    el.hourCycle = 'h12';
    el.meridiemLabels = { am: 'vorm', pm: 'nachm' };
    await el.updateComplete;
    expect(getLabels(getColumn(el, 'AM'))).toEqual(['vorm', 'nachm']);
  });
  it('blocks a period whose time is disabled', async () => {
    const el = await createPicker({
      hourCycle: 'h12',
      value: '19:45',
      minTime: '12:00',
    });
    expect(getColumn(el, 'AM')[0]!.disabled).toBe(true);
  });
});

describe('DATE-A07-F06 steps', () => {
  it('lists the step, wraps the arrows and refuses an uneven step', async () => {
    const el = await createPicker({
      minuteStep: 15,
      hourStep: 3,
      value: '09:45',
    });
    expect(getLabels(getColumn(el, 'Minutes'))).toEqual([
      '00',
      '15',
      '30',
      '45',
    ]);
    expect(getLabels(getColumn(el, 'Hours'))).toEqual([
      '00',
      '03',
      '06',
      '09',
      '12',
      '15',
      '18',
      '21',
    ]);
    expect(getAll(el, '[aria-label="Minutes, 15"]')).toHaveLength(1);
    const last = getColumn(el, 'Minutes')[3]!;
    last.focus();
    await handlePress(el, last, 'ArrowDown');
    expect(el.value).toBe('09:00');
    el.minuteStep = 7;
    await el.updateComplete;
    expect(getColumn(el, 'Minutes')).toHaveLength(60);
  });
});

describe('DATE-A07-F09 typed time', () => {
  it('reads loose text, refuses 25:00 and keeps it', async () => {
    const el = await createPicker();
    const seen = getEvents(el, 'invalid');
    await handleType(el, '930p');
    expect(el.value).toBe('21:30');
    await handleType(el, '14:5');
    expect(el.value).toBe('14:05');
    await handleType(el, '2024-03-15T08:10');
    expect(el.value).toBe('08:10');
    await handleType(el, '25:00');
    expect(getInput(el).value).toBe('25:00');
    expect(getInput(el).getAttribute('aria-invalid')).toBe('true');
    expect(seen).toEqual([['invalid', { reason: 'parse' }]]);
  });
  it('keeps the period in use, uses parseTime and steps segments', async () => {
    const el = await createPicker({
      hourCycle: 'h12',
      value: '19:45',
      segmentEditing: true,
      minuteStep: 5,
    });
    await handleType(el, '8:00');
    expect(el.value).toBe('20:00');
    getInput(el).setSelectionRange(3, 3);
    await handlePress(el, getInput(el), 'ArrowUp');
    expect(el.value).toBe('20:05');
    getInput(el).setSelectionRange(0, 0);
    await handlePress(el, getInput(el), 'ArrowDown');
    expect(el.value).toBe('19:05');
    el.parseTime = (text) => (text === 'noon' ? '12:00' : undefined);
    await handleType(el, 'noon');
    expect(el.value).toBe('12:00');
    el.editable = false;
    await el.updateComplete;
    expect(getInput(el).readOnly).toBe(true);
  });
});
