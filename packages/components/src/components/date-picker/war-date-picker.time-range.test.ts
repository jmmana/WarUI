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

async function open(props: Partial<WarDatePicker>) {
  const el = await create(props);
  el.open = true;
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelector('[role=tablist]')).not.toBeNull(),
  );
  return el;
}

const find = (el: WarDatePicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;

/** An entry of a column, 0 the hours and 1 the minutes. */
const getEntry = (el: WarDatePicker, column: number, label: string) =>
  [
    ...el
      .shadowRoot!.querySelectorAll('.column')
      [column]!.querySelectorAll<HTMLButtonElement>('button'),
  ].find((button) => button.textContent.trim() === label)!;

async function handleClick(el: WarDatePicker, target: HTMLElement) {
  target.click();
  await el.updateComplete;
}

const handleEvents = (el: WarDatePicker, name: string) => {
  const seen: unknown[] = [];
  el.addEventListener(name, (event) =>
    seen.push((event as CustomEvent).detail),
  );
  return seen;
};

const getDayButton = (el: WarDatePicker, day: string) =>
  find(el, `[data-date="${day}"]`);

describe('war-date-picker time range of one day', () => {
  it('shows both ends and reads the value in every shape', async () => {
    const el = await create({
      value: { start: '09:00', end: '17:30' } as unknown as string,
    });
    expect(el.value).toBe('09:00/17:30');
    expect([el.rangeStart, el.rangeEnd]).toEqual(['09:00', '17:30']);
    expect(find(el, 'input')).toHaveProperty('value', '09:00 – 17:30');
    el.rangeEnd = '18:00';
    await el.updateComplete;
    expect(el.value).toBe('09:00/18:00');
  });

  it('labels the ends, and says the length politely', async () => {
    const el = await open({ value: '09:00/17:30' });
    const tabs = el.shadowRoot!.querySelectorAll('[role=tab]');
    expect(tabs[0]!.textContent).toContain('Start time');
    expect(tabs[1]!.textContent).toContain('End time');
    const panel = find(el, '[role=tabpanel]');
    expect(panel.getAttribute('aria-labelledby')).toBe('endpoint-start');
    const length = find(el, '[part=duration]');
    expect(length.getAttribute('aria-live')).toBe('polite');
    expect(length.textContent.trim()).toBe('Duration: 8h 30m');
  });

  it('switches the end being edited, by click and by arrow key', async () => {
    const el = await open({ value: '09:00/17:30' });
    const seen = handleEvents(el, 'war-endpoint-change');
    await handleClick(el, find(el, '#endpoint-end'));
    expect(el.activeEndpoint).toBe('end');
    expect(find(el, '[role=tabpanel]').getAttribute('aria-labelledby')).toBe(
      'endpoint-end',
    );
    find(el, '#endpoint-end').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft' }),
    );
    expect(seen).toEqual([{ endpoint: 'end' }, { endpoint: 'start' }]);
  });

  it('disables ends too soon or too late for the start', async () => {
    const el = await open({
      value: '09:00/10:00',
      activeEndpoint: 'end',
      minDuration: 30,
      maxDuration: 120,
    });
    expect(getEntry(el, 0, '08').disabled).toBe(true);
    expect(getEntry(el, 0, '12').disabled).toBe(true);
    await handleClick(el, getEntry(el, 0, '09'));
    expect(getEntry(el, 1, '15').disabled).toBe(true);
    expect(getEntry(el, 1, '30').disabled).toBe(false);
    expect(el.value).toBe('09:00/09:30');
  });

  it('reads an earlier end as the next day when overnight', async () => {
    const el = await open({
      value: '22:00/23:00',
      activeEndpoint: 'end',
      allowOvernight: true,
    });
    const seen = handleEvents(el, 'war-range-change');
    await handleClick(el, getEntry(el, 0, '06'));
    expect(seen).toEqual([{ start: '22:00', end: '06:00', duration: 480 }]);
    expect(el.checkValidity()).toBe(true);
  });

  it.each([
    ['shift', '11:00/11:30'],
    ['clear', '11:00/'],
    ['swap', '10:00/11:00'],
  ] as const)('moves a start past the end: %s', async (policy, value) => {
    const el = await open({
      value: '09:00/10:00',
      minDuration: 30,
      rangeConflict: policy,
    });
    await handleClick(el, getEntry(el, 0, '11'));
    expect(el.value).toBe(value);
  });

  it('clears an end no time can hold, and says why', async () => {
    const el = await open({ value: '09:00/23:00', minDuration: 600 });
    await handleClick(el, getEntry(el, 0, '20'));
    expect(el.value).toBe('20:00/');
    expect(find(el, '[role=status]').textContent).toContain('cleared');
  });

  it('accepts disabled slots inside unless contiguity is asked', async () => {
    const disabledTimes = [{ from: '12:00', to: '13:00' }];
    const el = await create({ value: '09:00/17:00', disabledTimes });
    expect(el.checkValidity()).toBe(true);
    el.contiguousOnly = true;
    el.value = '09:00/18:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
  });

  it('round-trips an open range, with one format in the event', async () => {
    const el = await open({ value: '09:00/' });
    const input = find(el, 'input') as HTMLInputElement;
    expect(input.value).toBe('09:00 – …');
    input.dispatchEvent(new Event('change'));
    expect(el.value).toBe('09:00/');
    expect([el.rangeStart, el.rangeEnd]).toEqual(['09:00', '']);
    const seen = handleEvents(el, 'war-change');
    await handleClick(el, find(el, '#endpoint-end'));
    await handleClick(el, getEntry(el, 0, '11'));
    expect(seen).toEqual([{ value: '09:00/11:00' }]);
  });

  it('reads a typed range', async () => {
    const el = await create({});
    const input = find(el, 'input') as HTMLInputElement;
    input.value = '08:15 - 09:45';
    input.dispatchEvent(new Event('change'));
    expect(el.value).toBe('08:15/09:45');
  });
});

describe('war-date-picker date-time range', () => {
  const props: Partial<WarDatePicker> = {
    mode: 'datetime',
    defaultStartTime: '10:00',
    defaultEndTime: '18:00',
  };

  it('sets both ends with their own times from two days', async () => {
    const el = await open({ ...props, min: '2026-05-01', max: '2026-05-31' });
    el.value = '2026-05-03T10:00/';
    await el.updateComplete;
    el.value = '';
    await el.updateComplete;
    const seen = handleEvents(el, 'war-endpoint-change');
    await handleClick(el, getDayButton(el, '2026-05-03'));
    expect(el.value).toBe('2026-05-03T10:00/');
    await handleClick(el, getDayButton(el, '2026-05-07'));
    expect(el.value).toBe('2026-05-03T10:00/2026-05-07T18:00');
    expect(seen).toEqual([{ endpoint: 'end' }]);
  });

  it('keeps the end times of the same day after the start', async () => {
    const el = await open({
      ...props,
      value: '2026-05-03T10:00/2026-05-03T18:00',
      activeEndpoint: 'end',
    });
    expect(getEntry(el, 0, '09').disabled).toBe(true);
    expect(getEntry(el, 0, '11').disabled).toBe(false);
  });

  it('gives a later slot to an end default the start forbids', async () => {
    const el = await open({
      ...props,
      value: '2026-05-03T19:00/',
      activeEndpoint: 'end',
      min: '2026-05-01',
      max: '2026-05-31',
    });
    await handleClick(el, getDayButton(el, '2026-05-03'));
    expect(el.value).toBe('2026-05-03T19:00/2026-05-03T19:00');
  });

  it('rejects a range across a disabled day when contiguous', async () => {
    const el = await create({
      ...props,
      disabledDates: ['2026-05-05'],
      contiguousOnly: true,
      value: '2026-05-03T10:00/2026-05-07T18:00',
    });
    expect(el.checkValidity()).toBe(false);
    el.contiguousOnly = false;
    el.value = '2026-05-03T10:00/2026-05-08T18:00';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it.each([
    ['swap', '2026-05-07T18:00/2026-05-09T10:00'],
    ['clear', '2026-05-09T10:00/'],
  ] as const)('starts after the end: %s', async (rangeConflict, value) => {
    const el = await open({
      ...props,
      rangeConflict,
      value: '2026-05-07T18:00/2026-05-07T20:00',
    });
    el.value = '2026-05-07T10:00/2026-05-07T18:00';
    await el.updateComplete;
    await handleClick(el, getDayButton(el, '2026-05-09'));
    expect(el.value).toBe(value);
  });

  it('takes an earlier end of the same day as the next one', async () => {
    const el = await open({
      ...props,
      allowOvernight: true,
      activeEndpoint: 'end',
      value: '2026-05-03T22:00/2026-05-03T23:00',
      min: '2026-05-01',
      max: '2026-05-31',
    });
    await handleClick(el, getEntry(el, 0, '06'));
    expect(el.value).toBe('2026-05-03T22:00/2026-05-04T06:00');
  });

  it('reports real elapsed time across a DST change', async () => {
    const el = await open({
      ...props,
      timeZone: 'Europe/Madrid',
      value: '2026-03-28T12:00/2026-03-29T12:00',
    });
    expect(find(el, '[part=duration]').textContent).toContain('23h');
  });
});
