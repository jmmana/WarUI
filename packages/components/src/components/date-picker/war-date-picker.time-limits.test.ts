import { afterEach, describe, expect, it } from 'vitest';
import {
  getAll,
  getColumn,
  handleType,
  handlePress,
  getEvents,
  createPicker,
} from './__fixtures__/time-test-support.js';
import { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DATE-A07-F13 daily window', () => {
  it('disables outside it, allows overnight and reports the reason', async () => {
    const el = await createPicker({
      minTime: '08:00',
      maxTime: '18:00',
      minuteStep: 15,
      value: '18:00',
    });
    const hour = (text: string) =>
      getColumn(el, 'Hours').find((b) => b.textContent.trim() === text)!;
    expect(hour('07').disabled).toBe(true);
    expect(hour('19').disabled).toBe(true);
    expect(getColumn(el, 'Minutes').filter((b) => !b.disabled)).toHaveLength(1);
    const seen = getEvents(el, 'invalid');
    await handleType(el, '19:00');
    expect(seen).toEqual([['invalid', { reason: 'maxTime' }]]);
    expect(el.checkValidity()).toBe(false);
    Object.assign(el, { minTime: '22:00', maxTime: '06:00' });
    await el.updateComplete;
    expect(hour('23').disabled).toBe(false);
    expect(hour('12').disabled).toBe(true);
  });
});

describe('DATE-A07-F15 disabled slots', () => {
  it('rolls up hours, skips typed and throwing callbacks', async () => {
    const el = await createPicker({
      mode: 'datetime',
      value: '2024-03-15T11:00',
      minuteStep: 30,
      disabledTimes: [{ from: '12:00', to: '13:00' }],
      isTimeDisabled: (value) => value === '2024-03-15T15:00',
      disabledReason: 'Booked',
    });
    const hour = (text: string) =>
      getColumn(el, 'Hours').find((b) =>
        b.textContent.trim().startsWith(text),
      )!;
    expect(hour('12').disabled).toBe(true);
    expect(hour('12').textContent).toContain('Booked');
    expect(hour('15').disabled).toBe(false);
    const seen = getEvents(el, 'invalid');
    await handleType(el, '2024-03-15T15:00');
    expect(seen).toEqual([['invalid', { reason: 'disabled' }]]);
    el.hideDisabled = true;
    await el.updateComplete;
    expect(getColumn(el, 'Hours')).toHaveLength(23);
    el.isTimeDisabled = () => {
      throw new Error('boom');
    };
    await el.updateComplete;
    expect(getColumn(el, 'Hours')).toHaveLength(23);
  });
});

describe('DATE-A07-F16 Now', () => {
  it('rounds, fires first, crosses midnight and disables', async () => {
    const at = (h: number, m: number) => () => new Date(2024, 2, 15, h, m);
    const el = await createPicker({
      mode: 'datetime',
      showNowButton: true,
      minuteStep: 5,
      getNow: at(10, 3),
    });
    const seen = getEvents(el, 'now-click', 'change');
    const now = () => getAll(el, '[part=now]')[0]!;
    now().click();
    await el.updateComplete;
    expect(el.value).toBe('2024-03-15T10:05');
    expect(seen.map(([name]) => name)).toEqual(['now-click', 'change']);
    el.getNow = at(23, 59);
    await el.updateComplete;
    now().click();
    expect(el.value).toBe('2024-03-16T00:00');
    Object.assign(el, { getNow: at(10, 3), maxTime: '09:00' });
    await el.updateComplete;
    expect(now().disabled).toBe(true);
    Object.assign(el, {
      mode: 'time',
      maxTime: '',
      value: '',
      getNow: at(23, 59),
    });
    await el.updateComplete;
    now().click();
    expect(el.value).toBe('23:55');
  });
});

describe('DATE-A07-F17 time on a new day', () => {
  const run = async (timeRetention: WarDatePicker['timeRetention']) => {
    const el = await createPicker({
      mode: 'datetime',
      value: '2024-03-15T16:00',
      timeRetention,
      defaultTime: '09:00',
      isTimeDisabled: (value) =>
        value.startsWith('2024-03-16') && value.slice(11) > '14:00',
    });
    const seen = getEvents(el, 'time-adjusted');
    el.setDate('2024-03-16');
    await el.updateComplete;
    return { el, seen };
  };
  it('keeps, resets, clamps or clears', async () => {
    const kept = await run('keep');
    expect(kept.el.value).toBe('2024-03-16T16:00');
    expect(kept.el.checkValidity()).toBe(false);
    expect((await run('reset')).el.value).toBe('2024-03-16T09:00');
    const clamped = await run('clamp');
    expect(clamped.el.value).toBe('2024-03-16T14:00');
    expect(clamped.seen).toEqual([
      ['time-adjusted', { from: '2024-03-16T16:00', to: '2024-03-16T14:00' }],
    ]);
    expect(
      getAll(clamped.el, '[part=time] [role=status]')[0]!.textContent,
    ).toContain('14:00');
    expect((await run('clear')).el.value).toBe('2024-03-16');
  });
});

describe('DATE-A07-F22 keyboard', () => {
  it('moves, types ahead, skips disabled and keeps one Tab stop per column', async () => {
    const el = await createPicker({
      value: '10:00',
      minuteStep: 5,
      disabledTimes: [{ from: '11:00', to: '12:00' }],
    });
    expect(getColumn(el, 'Hours').filter((b) => b.tabIndex === 0)).toHaveLength(
      1,
    );
    let focused = getColumn(el, 'Hours')[10]!;
    focused.focus();
    await handlePress(el, focused, 'ArrowDown');
    expect(el.value).toBe('12:00');
    focused = el.shadowRoot!.activeElement as HTMLButtonElement;
    await handlePress(el, focused, 'ArrowRight');
    focused = el.shadowRoot!.activeElement as HTMLButtonElement;
    await handlePress(el, focused, '4');
    focused = el.shadowRoot!.activeElement as HTMLButtonElement;
    await handlePress(el, focused, '5');
    expect(el.value).toBe('12:45');
  });
});

describe('time code loading', () => {
  it('never shows a calendar in time mode', async () => {
    const el = new WarDatePicker();
    el.mode = 'time';
    document.body.append(el);
    el.open = true;
    await el.updateComplete;
    expect(getAll(el, '[part=grid]')).toHaveLength(0);
  });
});
