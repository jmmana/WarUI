import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import {
  durationMinutes,
  insideWindow,
  registerConstraintPreset,
  resolveRelativeTime,
  runTimeValidators,
} from './time-rules.js';

async function create(
  props: Partial<WarDateTimePicker> = {},
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'time',
    valueType: 'plain-time',
    hourCycle: 'h23',
    display: 'inline',
    showInput: true,
    label: 'Time',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const all = (el: WarDateTimePicker, s: string) => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const option = (el: WarDateTimePicker, column: string, text: string) =>
  all(el, `[aria-label="${column}"] [role=option]`).find((b) =>
    b.textContent.trim().startsWith(text),
  );
const disabled = (el: WarDateTimePicker, column: string) =>
  all(el, `[aria-label="${column}"] [role=option]`)
    .filter((b) => b.hasAttribute('disabled'))
    .map((b) => b.textContent.trim());
const clock = (el: WarDateTimePicker) => String(el.getValue()).slice(0, 5);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const warnings = (run: () => Promise<unknown>) => {
  const seen: string[] = [];
  const original = console.warn;
  console.warn = (m: unknown) => seen.push(String(m));
  return run()
    .finally(() => {
      console.warn = original;
    })
    .then(() => seen);
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('time-rules helpers', () => {
  it('reads ISO durations and relative bounds', () => {
    expect(durationMinutes('PT1H30M')).toBe(90);
    expect(durationMinutes('nope')).toBeUndefined();
    const noon = Date.UTC(2024, 0, 1, 12, 0);
    expect(resolveRelativeTime('now+PT30M', noon)).toBe('12:30');
    expect(resolveRelativeTime('now-PT1H', noon)).toBe('11:00');
    expect(resolveRelativeTime('09:00', noon)).toBe('09:00');
  });
  it('overnight windows wrap', () => {
    expect(insideWindow(23 * 60, 22 * 60, 6 * 60, true)).toBe(true);
    expect(insideWindow(12 * 60, 22 * 60, 6 * 60, true)).toBe(false);
  });
  it('validators run in order and can stop at the first', () => {
    const a = () => 'first';
    const b = () => ({
      key: 'second',
      message: (l: string | undefined) => `second ${String(l)}`,
    });
    expect(
      runTimeValidators([a, b], null, 'en', false).map((e) => e.message),
    ).toEqual(['first', 'second en']);
    expect(runTimeValidators([a, b], null, 'en', true)).toHaveLength(1);
  });
});

describe('TIME-A05-F05 disabledHours', () => {
  it('disables hours in 24h and 12h display with 0-23 values', async () => {
    const el = await create({ disabledHours: [3, 12] });
    expect(disabled(el, 'Hours')).toEqual(['03', '12']);
    const twelve = await create({
      hourCycle: 'h12',
      disabledHours: [3, 12],
      defaultValue: '10:00',
    });
    expect(disabled(twelve, 'Hours')).toEqual(['03']);
    option(twelve, 'Period', 'PM')!.click();
    await twelve.updateComplete;
    expect(disabled(twelve, 'Hours')).toContain('12');
  });
  it('typed values in a disabled hour are invalid; out-of-range entries warn', async () => {
    const seen = await warnings(async () => {
      const el = await create({
        disabledHours: [12, 99, -1],
        inputMode: 'freeText',
        showInput: true,
      });
      const input =
        el.shadowRoot!.querySelector<HTMLInputElement>('input[part=input]')!;
      input.value = '12:15';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
      expect(el.getErrors()[0]?.key).toBe('time');
    });
    expect(seen.some((m) => m.includes('disabledHours'))).toBe(true);
  });
});

describe('TIME-A05-F06 disabledMinutes and seconds', () => {
  it('shows a step-valid disabled minute as disabled for every hour', async () => {
    const el = await create({
      minuteStep: 10,
      disabledMinutes: [30],
      defaultValue: '10:00',
    });
    expect(
      all(el, '[aria-label=Minutes] [role=option]').map((o) =>
        o.textContent.trim(),
      ),
    ).toEqual(['00', '10', '20', '30', '40', '50']);
    expect(disabled(el, 'Minutes')).toEqual(['30']);
    option(el, 'Hours', '15')!.click();
    await el.updateComplete;
    expect(disabled(el, 'Minutes')).toEqual(['30']);
  });
  it('disabledSeconds applies when seconds show, and warns when hidden', async () => {
    const shown = await create({
      showSeconds: true,
      secondStep: 15,
      disabledSeconds: [30],
    });
    expect(disabled(shown, 'Seconds')).toEqual(['30']);
    const seen = await warnings(async () => {
      const hidden = await create({ disabledSeconds: [30] });
      expect(all(hidden, '[aria-label=Seconds]')).toHaveLength(0);
    });
    expect(seen.some((m) => m.includes('disabledSeconds'))).toBe(true);
  });
});

describe('TIME-A05-F09 constraint presets', () => {
  it('applies a preset and lets explicit options win field by field', async () => {
    const el = await create({ constraintPreset: 'business' });
    expect(disabled(el, 'Hours').includes('08')).toBe(true);
    expect(disabled(el, 'Hours').includes('12')).toBe(true);
    expect(disabled(el, 'Hours').includes('13')).toBe(false);
    expect(all(el, '[aria-label=Minutes] [role=option]')).toHaveLength(4);
    el.maxTime = '15:00';
    await el.updateComplete;
    expect(disabled(el, 'Hours')).toContain('16');
    expect(disabled(el, 'Hours')).not.toContain('09');
  });
  it('registers app-wide presets and warns on unknown names', async () => {
    registerConstraintPreset('night', { minTime: '20:00', maxTime: '23:00' });
    const el = await create({ constraintPreset: 'night' });
    expect(disabled(el, 'Hours')).toContain('19');
    const seen = await warnings(async () => {
      const bad = await create({ constraintPreset: 'nope' });
      expect(disabled(bad, 'Hours')).toHaveLength(0);
    });
    expect(seen.some((m) => m.includes('nope'))).toBe(true);
  });
});

describe('TIME-A05-F10 overnight', () => {
  it('a value is valid at or after min or at or before max', async () => {
    const el = await create({
      allowOvernight: true,
      minTime: '22:00',
      maxTime: '06:00',
    });
    const off = disabled(el, 'Hours');
    expect(off).toContain('07');
    expect(off).toContain('21');
    expect(off).not.toContain('23');
    expect(off).not.toContain('03');
    el.allowOvernight = false;
    await el.updateComplete;
    expect(el.getConstraintConflicts()).toContain('minTime is after maxTime.');
  });
  it('from-min rotates the hour list', async () => {
    const el = await create({
      allowOvernight: true,
      overnightListOrder: 'from-min',
      minTime: '22:00',
      maxTime: '06:00',
    });
    const hours = all(el, '[aria-label=Hours] [role=option]').map((o) =>
      o.textContent.trim(),
    );
    expect(hours.slice(0, 4)).toEqual(['22', '23', '00', '01']);
  });
  it('disabled ranges with start after end wrap too', async () => {
    const el = await create({
      disabledTimes: [{ start: '23:00', end: '01:00' }],
    });
    expect(disabled(el, 'Hours')).toEqual(['00', '23']);
  });
});

describe('TIME-A05-F13 custom validators', () => {
  it('reports custom errors only after built-ins pass, stopping on request', async () => {
    const noHour = (v: { minute: number; hour: number } | null) =>
      v && v.hour >= 16 && v.hour < 18 && v.minute === 0
        ? 'Not on the hour between 16:00 and 18:00'
        : null;
    const odd = (v: { hour: number } | null) =>
      v && v.hour % 2 === 1 ? { key: 'odd', message: () => 'Odd hour' } : null;
    const el = await create({
      timeValidators: [noHour, odd],
      defaultValue: '17:00',
    });
    expect(el.getErrors().map((e) => e.key)).toEqual(['custom-0', 'odd']);
    el.stopOnFirstError = true;
    expect(el.getErrors()).toHaveLength(1);
    el.maxTime = '12:00';
    expect(el.getErrors()[0]?.key).toBe('max-time');
  });
  it('gives the validators a normalized time or null', async () => {
    const seen: unknown[] = [];
    await create({
      timeValidators: [
        (v) => {
          seen.push(v);
          return null;
        },
      ],
      defaultValue: '09:30',
    });
    const el = await create({
      timeValidators: [
        (v) => {
          seen.push(v);
          return null;
        },
      ],
    });
    el.requestUpdate();
    expect(seen).toContainEqual({
      hour: 9,
      minute: 30,
      second: 0,
      time: '09:30',
    });
  });
});

describe('TIME-A05-F14 async validators', () => {
  it('shows pending, applies only the latest result, and passes an abort signal', async () => {
    const signals: AbortSignal[] = [];
    const el = await create({
      asyncDebounce: 0,
      asyncTimeValidator: (time, signal) => {
        signals.push(signal);
        return new Promise((resolve) =>
          setTimeout(
            () =>
              resolve(
                time.startsWith('10:30') ? 'Slot already booked' : undefined,
              ),
            30,
          ),
        );
      },
    });
    const pending: boolean[] = [];
    el.addEventListener('war-validation-pending', (e) =>
      pending.push((e as CustomEvent<{ pending: boolean }>).detail.pending),
    );
    option(el, 'Hours', '10')!.click();
    await el.updateComplete;
    option(el, 'Minutes', '30')!.click();
    await el.updateComplete;
    expect(el.validationPending).toBe(true);
    expect(el.getAttribute('aria-busy')).toBe('true');
    option(el, 'Minutes', '45')!.click();
    await el.updateComplete;
    expect(signals.some((s) => s.aborted)).toBe(true);
    await wait(80);
    await el.updateComplete;
    expect(el.validationPending).toBe(false);
    expect(el.shadowRoot!.querySelector('[part=error]')).toBeNull();
    expect(pending).toContain(true);
  });
  it('a taken slot is reported; a failure is retryable and non-blocking', async () => {
    let fail = false;
    const el = await create({
      asyncDebounce: 0,
      submitWhilePending: 'allow',
      defaultValue: '10:30',
      asyncTimeValidator: (time) =>
        fail
          ? Promise.reject(new Error('net'))
          : Promise.resolve(
              time.startsWith('10:30') ? 'Slot already booked' : undefined,
            ),
    });
    await wait(20);
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=error]')?.textContent.trim(),
    ).toBe('Slot already booked');
    fail = true;
    option(el, 'Minutes', '15')!.click();
    await wait(20);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=error]')).toBeNull();
    expect(el.shadowRoot!.querySelector('[part=retry]')).not.toBeNull();
    fail = false;
    (el.shadowRoot!.querySelector('[part=retry]') as HTMLElement).click();
    await wait(20);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=async-note]')).toBeNull();
  });
  it('block mode keeps the field invalid while pending', async () => {
    const el = await create({
      asyncDebounce: 0,
      submitWhilePending: 'block',
      defaultValue: '09:00',
      asyncTimeValidator: () => new Promise(() => undefined),
    });
    await wait(5);
    await el.updateComplete;
    expect(el.validationPending).toBe(true);
    expect(
      el.shadowRoot!.querySelector('[part=error]')?.textContent.trim(),
    ).toContain('Checking');
  });
});

describe('TIME-A05-F19 linked start and end', () => {
  const pair = async (props: Partial<WarDateTimePicker> = {}) => {
    const start = await create({ defaultValue: '09:00' });
    start.id = 'start';
    const end = await create({
      linkedTo: 'start',
      minDuration: '01:00',
      maxDuration: '10:00',
      defaultValue: '10:00',
      ...props,
    });
    await end.updateComplete;
    return { start, end };
  };
  it('disables ends before start plus the minimum, and flags a mismatch', async () => {
    const { start, end } = await pair({ defaultValue: '10:00' });
    expect(disabled(end, 'Hours')).toContain('09');
    expect(disabled(end, 'Hours')).not.toContain('10');
    start.setValue('16:00');
    await end.updateComplete;
    expect(disabled(end, 'Hours')).toContain('16');
    expect(end.getErrors()[0]?.key).toBe('min-time');
    expect(end.shadowRoot!.querySelector('[part=error]')).not.toBeNull();
  });
  it('auto-adjust keeps the previous duration', async () => {
    const { start, end } = await pair({
      autoAdjustEnd: true,
      defaultValue: '12:00',
      minDuration: '00:30',
    });
    start.setValue('15:00');
    await end.updateComplete;
    expect(clock(end)).toBe('18:00');
  });
  it('overnight computes the duration modulo 24h', async () => {
    const { start, end } = await pair({
      allowOvernight: true,
      minDuration: '01:00',
      maxDuration: '08:00',
      defaultValue: '02:00',
    });
    start.setValue('20:00');
    await end.updateComplete;
    expect(end.getErrors()).toHaveLength(0);
    expect(disabled(end, 'Hours')).toContain('12');
    expect(disabled(end, 'Hours')).not.toContain('03');
  });
});

describe('TIME-A05-F20 relative constraints', () => {
  it('disables options earlier than now plus the offset and rolls forward', async () => {
    let at = Date.UTC(2024, 0, 1, 10, 0);
    const el = await create({
      minTime: 'now+PT30M',
      now: () => at,
      defaultValue: '11:00',
    });
    expect(disabled(el, 'Hours')).toContain('09');
    expect(disabled(el, 'Hours')).not.toContain('10');
    at = Date.UTC(2024, 0, 1, 11, 0);
    el.refreshRelative();
    await el.updateComplete;
    expect(disabled(el, 'Hours')).toContain('10');
    expect(disabled(el, 'Hours')).not.toContain('11');
  });
  it('flags an elapsed value without changing it', async () => {
    let at = Date.UTC(2024, 0, 1, 10, 0);
    const el = await create({
      minTime: 'now+PT30M',
      now: () => at,
      defaultValue: '11:00',
    });
    const seen: unknown[] = [];
    el.addEventListener('war-constraint-violation', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    at = Date.UTC(2024, 0, 1, 12, 0);
    el.refreshRelative();
    await el.updateComplete;
    expect(clock(el)).toBe('11:00');
    expect(seen).toMatchObject([{ cause: 'time-elapsed', code: 'min-time' }]);
    expect(el.getErrors()[0]?.key).toBe('min-time');
  });
  it('refreshes on the interval', async () => {
    let at = Date.UTC(2024, 0, 1, 10, 0);
    const el = await create({
      minTime: 'now',
      now: () => at,
      relativeRefreshInterval: 10,
      defaultValue: '10:30',
    });
    const seen: unknown[] = [];
    el.addEventListener('war-constraint-violation', (e) => seen.push(e));
    at = Date.UTC(2024, 0, 1, 11, 0);
    await wait(40);
    expect(seen).toHaveLength(1);
  });
});

describe('TIME-A05-F21 disabled option mode', () => {
  it('hide removes disabled options and keeps validation', async () => {
    const el = await create({
      minTime: '09:00',
      maxTime: '17:00',
      disabledOptionMode: 'hide',
      inputMode: 'freeText',
      showInput: true,
    });
    const hours = all(el, '[aria-label=Hours] [role=option]').map((o) =>
      o.textContent.trim(),
    );
    expect(hours[0]).toBe('09');
    expect(hours).toHaveLength(9);
    const input =
      el.shadowRoot!.querySelector<HTMLInputElement>('input[part=input]')!;
    input.value = '20:00';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(el.getErrors()[0]?.key).toBe('max-time');
  });
  it('disable-with-reason prints the reason, and an empty column shows the message', async () => {
    const el = await create({
      disabledTimes: [{ start: '12:00', end: '13:00', reason: 'Lunch' }],
      disabledOptionMode: 'disable-with-reason',
      defaultValue: '10:00',
    });
    expect(option(el, 'Hours', '12')!.textContent).toContain('Lunch');
    const none = await create({
      disabledHours: Array.from({ length: 24 }, (_, i) => i),
      disabledOptionMode: 'hide',
      emptyListMessage: 'Fully booked',
    });
    expect(
      none.shadowRoot!.querySelector('[part=empty]')?.textContent.trim(),
    ).toBe('Fully booked');
  });
});
