import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function make(props: Partial<WarDateTimePicker> = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { timeZone: 'UTC', ...props });
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  await wait(30);
  return el;
}

const query = (el: WarDateTimePicker, selector: string): HTMLElement[] => [...el.renderRoot.querySelectorAll<HTMLElement>(selector)];
const column = (el: WarDateTimePicker, at = 0): HTMLElement => query(el, '[role=listbox].column')[at]!;

function record(el: WarDateTimePicker, name: string): unknown[] {
  const seen: unknown[] = [];
  el.addEventListener(name, (event) => void seen.push((event as CustomEvent).detail));
  return seen;
}

/** Gives a column the layout the unit environment has none of: 30 px cells in 210 px. */
function layout(node: HTMLElement): void {
  let top = 0;
  const cells = [...node.querySelectorAll<HTMLElement>('[role=option]')];
  Object.defineProperties(node, {
    clientHeight: { value: 210, configurable: true },
    scrollHeight: { value: cells.length * 30, configurable: true },
    scrollTop: { get: () => top, set: (value: number) => void (top = value), configurable: true },
  });
  node.getBoundingClientRect = () => ({ top: 0, height: 210 }) as DOMRect;
  cells.forEach((cell, index) => {
    Object.defineProperty(cell, 'offsetHeight', { value: 30, configurable: true });
    cell.getBoundingClientRect = () => ({ top: Number(cell.style.order || index) * 30 - top, height: 30 }) as DOMRect;
  });
}

/** The person turns the wheel over a column and it stops with another cell in the middle. */
function scrollByWheel(node: HTMLElement, top = 90): void {
  node.dispatchEvent(new WheelEvent('wheel'));
  node.scrollTop = top;
  node.dispatchEvent(new Event('scroll'));
}

const time: Partial<WarDateTimePicker> = { mode: 'time', valueType: 'plain-time', display: 'inline', defaultValue: '10:30' };
const snapping: Partial<WarDateTimePicker> = { ...time, snapSelects: true, snapScroll: true };

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('DATE-A06-F17 snapSelects picks only what the person scrolls to', () => {
  it('takes the middle cell after a wheel turn', async () => {
    const el = await make(snapping);
    const seen = record(el, 'war-value-change');
    layout(column(el));
    scrollByWheel(column(el));
    await wait(260);
    expect(seen).toHaveLength(1);
  });

  it('takes nothing when the picker or the keyboard scrolled', async () => {
    const el = await make({ ...time, defaultValue: '00:00', snapSelects: true });
    const seen = record(el, 'war-value-change');
    const node = column(el);
    layout(node);
    node.dispatchEvent(new Event('scroll'));
    await wait(200);
    node.dispatchEvent(new WheelEvent('wheel'));
    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    node.dispatchEvent(new Event('scroll'));
    await wait(260);
    expect(seen).toHaveLength(0);
  });

  it.each(['close', 'remove'])('takes nothing on %s while the column is still turning', async (how) => {
    const el = await make({ ...snapping, display: 'popup' });
    el.open = true;
    await el.updateComplete;
    await wait(80);
    const seen = record(el, 'war-value-change');
    layout(column(el));
    scrollByWheel(column(el));
    if (how === 'close') el.open = false;
    else el.remove();
    await wait(260);
    expect(seen).toHaveLength(0);
  });

  it('follows the properties as they are now', async () => {
    const el = await make({ ...time, loopColumns: true });
    const seen = record(el, 'war-value-change');
    el.snapSelects = true;
    await el.updateComplete;
    await wait(60);
    layout(column(el));
    scrollByWheel(column(el));
    await wait(260);
    expect(seen).toHaveLength(1);
    el.snapSelects = false;
    await el.updateComplete;
    await wait(60);
    scrollByWheel(column(el), 210);
    await wait(260);
    expect(seen).toHaveLength(1);
  });
});

describe('DATE-A06-F17 the turned cells', () => {
  const orders = (node: HTMLElement) => [...node.querySelectorAll<HTMLElement>('[role=option]')].map((cell) => cell.style.order);

  async function turned(props: Partial<WarDateTimePicker>, at: number): Promise<WarDateTimePicker> {
    const el = await make({ ...time, loopColumns: true, ...props });
    layout(column(el, at));
    column(el, at).dispatchEvent(new Event('scroll'));
    expect(orders(column(el, at)).some((order) => order !== '')).toBe(true);
    return el;
  }

  it('go back to the order of the page when the loop is off', async () => {
    const el = await turned({}, 0);
    el.loopColumns = false;
    await el.updateComplete;
    await wait(120);
    expect(new Set(orders(column(el)))).toEqual(new Set(['']));
  });

  it('all keep a place of their own when the step changes', async () => {
    const el = await turned({ minuteStep: 5 }, 1);
    el.minuteStep = 1;
    await el.updateComplete;
    await wait(120);
    const now = orders(column(el, 1));
    expect(now).toHaveLength(60);
    expect(new Set(now).size === 60 || now.every((order) => order === '')).toBe(true);
  });
});

describe('DATE-A06-F06 the wait ends', () => {
  const press = async (el: WarDateTimePicker, key: string) => {
    const node = el.shadowRoot!.activeElement ?? query(el, '[role=spinbutton]')[0]!;
    node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
    await el.updateComplete;
    await el.updateComplete;
  };
  const shown = (el: WarDateTimePicker) => query(el, '[role=spinbutton]').map((node) => node.textContent.trim()).join('|');
  const typing: Partial<WarDateTimePicker> = { mode: 'time', valueType: 'plain-time', segmentedInput: true, hourCycle: 'h23' };

  it.each([
    [['9', 'Backspace', '1', '2'], /^12\|/],
    [['9', 'ArrowUp', '1', '1'], /^11\|/],
    [['1', 'Shift', '4', '3', '0'], /^14\|30/],
  ])('%o', async (keys, wanted) => {
    const el = await make(typing);
    query(el, '[role=spinbutton]')[0]!.focus();
    for (const key of keys) await press(el, key);
    expect(shown(el)).toMatch(wanted);
  });

  it.each(['mousedown', 'focusout'])('on %s', async (type) => {
    const el = await make(typing);
    const hour = query(el, '[role=spinbutton]')[0]!;
    hour.focus();
    await press(el, '9');
    hour.dispatchEvent(new FocusEvent(type, { bubbles: true, composed: true }));
    await press(el, '1');
    expect(shown(el)).toMatch(/^01\|/);
  });
});

describe('DATE-A06-F19 keep-duration without a start', () => {
  it('leaves the end where it is', async () => {
    const el = await make({ mode: 'time', selection: 'range', showRangeTime: true, display: 'inline', rangeStartPolicy: 'keep-duration' });
    el.setRangeTimeValue('end', '12:00');
    const seen = record(el, 'war-range-change');
    el.setRangeTimeValue('start', '10:00');
    expect(seen.at(-1)).toMatchObject({ start: '10:00', end: '12:00' });
  });
});

describe('DATE-A06-F21 native limits', () => {
  const limits = async (props: Partial<WarDateTimePicker>) => {
    const input = query(await make({ useNativeInput: true, ...props }), '[part=input]')[0] as HTMLInputElement;
    return [input.min, input.max];
  };

  it('writes Date limits as the field reads them', async () => {
    expect(await limits({ mode: 'date', min: new Date(Date.UTC(2025, 2, 1)), max: '2025-03-31' })).toEqual(['2025-03-01', '2025-03-31']);
    expect(await limits({ mode: 'datetime', min: new Date(Date.UTC(2025, 2, 1, 8, 30)) })).toEqual(['2025-03-01T08:30', '']);
  });

  it('covers the whole day of a day limit on a date-time field', async () => {
    expect(await limits({ mode: 'datetime', min: '2025-03-01', max: '2025-03-31' })).toEqual(['2025-03-01T00:00', '2025-03-31T23:59']);
  });
});
