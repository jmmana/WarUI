import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function make(props: Partial<WarDateTimePicker> = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { mode: 'time', valueType: 'plain-time', showSeconds: false, display: 'inline', ...props });
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const query = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T[] => [
  ...el.renderRoot.querySelectorAll<T>(selector),
];
const first = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T =>
  query<T>(el, selector)[0]!;

function record(el: WarDateTimePicker, name: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(name, (event) => void seen.push((event as CustomEvent).detail));
  return seen;
}

async function press(el: WarDateTimePicker, target: Element, key: string): Promise<void> {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDateTimePicker segmented time entry', () => {
  const segments = (el: WarDateTimePicker) => query(el, '[role=spinbutton]');
  const texts = (el: WarDateTimePicker) => segments(el).map((node) => node.textContent.trim());

  it('splits the input with segmentedInput', async () => {
    const el = await make({ display: 'popup', segmentedInput: true });
    expect(segments(el).length).toBeGreaterThan(1);
  });

  it('starts the hour again when the second digit does not fit, as in 13 on a 12-hour clock', async () => {
    const el = await make({ display: 'popup', segmentedInput: true, hourCycle: 'h12' });
    await press(el, segments(el)[0]!, '1');
    await press(el, segments(el)[0]!, '3');
    expect(texts(el)[0]).toBe('03');
  });

  it.each([
    [false, null],
    [undefined, '10:00:00.000'],
  ])('with allowPartial %s leaves %s after a half-typed time', async (allowPartial, value) => {
    const el = await make({ display: 'popup', segmentedInput: true, allowPartial, defaultValue: '10:00' });
    await press(el, segments(el)[1]!, 'Backspace');
    segments(el)[1]!.parentElement!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    segments(el)[1]!.dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(el.getValue()).toBe(value);
  });
});

describe('WarDateTimePicker spin view', () => {
  const field = (el: WarDateTimePicker, unit: string) => first<HTMLInputElement>(el, `.stepper-unit[data-unit=${unit}] input`);
  const button = (el: WarDateTimePicker, unit: string, part: string) =>
    first<HTMLButtonElement>(el, `[part=${part}][data-unit=${unit}]`);

  it('takes timeView spin, with spinbuttons that follow the arrow keys and the step', async () => {
    const el = await make({ timeView: 'spin', minuteStep: 15, defaultValue: '08:00' });
    expect(field(el, 'minute').getAttribute('role')).toBe('spinbutton');
    expect(field(el, 'minute').getAttribute('aria-valuenow')).toBe('0');
    await press(el, field(el, 'minute'), 'ArrowUp');
    expect(el.getTime()).toBe('08:15:00');
    await press(el, field(el, 'hour'), 'End');
    expect(el.getTime()).toBe('23:15:00');
    button(el, 'minute', 'stepper-up').click();
    expect(el.getTime()).toBe('23:30:00');
  });

  it('steps from a typed value that was not taken yet', async () => {
    const el = await make({ timeView: 'spin', defaultValue: '08:00' });
    field(el, 'minute').value = '30';
    await press(el, field(el, 'minute'), 'ArrowUp');
    expect(el.getTime()).toBe('08:31:00');
  });

  it('stops at 00 without wrapAround and wraps with it', async () => {
    const el = await make({ timeView: 'spin', defaultValue: '08:00' });
    expect(button(el, 'minute', 'stepper-down').getAttribute('aria-disabled')).toBe('true');
    el.wrapAround = true;
    await el.updateComplete;
    button(el, 'minute', 'stepper-down').click();
    expect(el.getTime()).toBe('08:59:00');
  });

  it('passes over a disabled value', async () => {
    const el = await make({ timeView: 'spin', defaultValue: '08:00', isTimeDisabled: (unit, value) => unit === 'minute' && value === 1 });
    button(el, 'minute', 'stepper-up').click();
    expect(el.getTime()).toBe('08:02:00');
  });

  it('keeps the repeat rate with spinAcceleration off', async () => {
    const el = await make({ timeView: 'spin', defaultValue: '08:00', spinAcceleration: false });
    vi.useFakeTimers();
    button(el, 'minute', 'stepper-up').dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(500 + 150 * 4);
    button(el, 'minute', 'stepper-up').dispatchEvent(new Event('pointerup'));
    vi.useRealTimers();
    expect(el.getTime()).toBe('08:05:00');
  });
});

describe('WarDateTimePicker clock view', () => {
  const mark = (el: WarDateTimePicker, value: number) => first<SVGGElement>(el, `.mark[data-value="${value}"]`);
  const radius = (node: Element) => {
    const circle = node.querySelector('.hit')!;
    return Math.round(Math.hypot(Number(circle.getAttribute('cx')) - 50, Number(circle.getAttribute('cy')) - 50));
  };

  it('turns to the unit clockView names and says it in the plural', async () => {
    const el = await make({ timeView: 'clock', defaultValue: '18:20' });
    const seen = record(el, 'war-clock-view-change');
    el.clockView = 'minute';
    await el.updateComplete;
    await el.updateComplete;
    expect(seen.at(-1)).toMatchObject({ view: 'minute', clockView: 'minutes' });
  });

  it('puts the second ring outside with innerRingPosition outer', async () => {
    const el = await make({ timeView: 'clock', innerRingPosition: 'inner', defaultValue: '18:20' });
    expect(radius(mark(el, 18))).toBeLessThan(radius(mark(el, 6)));
    el.innerRingPosition = 'outer';
    await el.updateComplete;
    expect(radius(mark(el, 18))).toBeGreaterThan(radius(mark(el, 6)));
  });

  it('does not take a tap on a disabled hour', async () => {
    const el = await make({ timeView: 'clock', clockInnerRing: true, defaultValue: '10:00', maxTime: '12:00' });
    mark(el, 18).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(el.getTime()).toBe('10:00:00');
    expect(mark(el, 18).hasAttribute('data-disabled')).toBe(true);
  });
});

describe('WarDateTimePicker time limits', () => {
  it('marks cells out of range with aria-disabled', async () => {
    const el = await make({ minTime: '09:00', maxTime: '17:30', defaultValue: '17:00' });
    const cells = query(el, '[role=listbox][aria-label=Minutes] [role=option]');
    expect(cells[31]!.getAttribute('aria-disabled')).toBe('true');
    expect(cells[30]!.hasAttribute('aria-disabled')).toBe(false);
  });

  it('asks isTimeDisabled once per value in a render', async () => {
    const asked: string[] = [];
    const el = await make({ defaultValue: '10:00', isTimeDisabled: (unit, value, date) => !asked.push(`${unit}:${value}:${date.getTime()}`) });
    asked.length = 0;
    el.requestUpdate();
    await el.updateComplete;
    expect(asked.length).toBeGreaterThan(0);
    expect(new Set(asked).size).toBe(asked.length);
  });

  it('keeps the time enabled when isTimeDisabled throws, and logs it', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const el = await make({ defaultValue: '10:00', isTimeDisabled: () => { throw new Error('no'); } });
    expect(query<HTMLButtonElement>(el, '[role=option]').some((cell) => cell.disabled)).toBe(false);
    el.requestUpdate();
    await el.updateComplete;
    expect(log).toHaveBeenCalledTimes(1);
  });
});
