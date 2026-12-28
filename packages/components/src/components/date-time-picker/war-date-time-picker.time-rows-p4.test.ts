import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function make(props: Partial<WarDateTimePicker> = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { timeZone: 'UTC', ...props });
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

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const time: Partial<WarDateTimePicker> = { mode: 'time', valueType: 'plain-time', display: 'inline', defaultValue: '10:00' };

describe('DATE-A06-F17 looping and snapping columns', () => {
  it('marks the columns and keeps one button per value', async () => {
    const el = await make({ ...time, loopColumns: true, snapScroll: true });
    const column = first(el, '[role=listbox].column');
    await vi.waitFor(() => expect(column.hasAttribute('data-loop')).toBe(true));
    expect(column.hasAttribute('data-snap')).toBe(true);
    expect(column.querySelectorAll('[role=option]')).toHaveLength(24);
  });

  it('leaves the columns as they were without the properties', async () => {
    const column = first(await make(time), '[role=listbox].column');
    await new Promise((done) => requestAnimationFrame(done));
    expect(column.hasAttribute('data-loop')).toBe(false);
    expect(column.hasAttribute('data-snap')).toBe(false);
  });
});

describe('DATE-A06-F19 time range', () => {
  const range: Partial<WarDateTimePicker> = {
    mode: 'time', selection: 'range', showRangeTime: true, display: 'inline', allowOvernight: true,
  };

  it('raises war-range-change with the two times and the overnight mark', async () => {
    const el = await make(range);
    const seen = record(el, 'war-range-change');
    el.setRangeTimeValue('start', '22:00');
    el.setRangeTimeValue('end', '02:00');
    expect(seen.at(-1)).toMatchObject({ start: '22:00', end: '02:00', overnight: true });
  });

  it('keep-duration moves the end with the start', async () => {
    const el = await make({ ...range, rangeStartPolicy: 'keep-duration' });
    el.setRangeTimeValue('start', '09:00');
    el.setRangeTimeValue('end', '10:30');
    const seen = record(el, 'war-range-change');
    el.setRangeTimeValue('start', '11:00');
    expect(seen.at(-1)).toMatchObject({ start: '11:00', end: '12:30' });
  });
});

describe('DATE-A06-F06 a lone hour digit', () => {
  const press = async (el: WarDateTimePicker, key: string) => {
    const node = el.shadowRoot!.activeElement ?? query(el, '[role=spinbutton]')[0]!;
    node.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
    await el.updateComplete;
    await el.updateComplete;
  };
  const active = (el: WarDateTimePicker) => query(el, '[role=spinbutton]').indexOf(el.shadowRoot!.activeElement as HTMLElement);

  it.each([
    [['9'], 0, ['09']],
    [['9', ':'], 1, ['09']],
    [['9', '3', '0'], 1, ['09', '30']],
    [['0', '9'], 1, ['09']],
  ])('%o leaves the focus on segment %i', async (keys, at, texts) => {
    const el = await make({ mode: 'time', display: 'popup', segmentedInput: true, hourCycle: 'h23' });
    query(el, '[role=spinbutton]')[0]!.focus();
    for (const key of keys) await press(el, key);
    await vi.waitFor(() => expect(active(el)).toBe(at));
    const shown = query(el, '[role=spinbutton]').map((node) => node.textContent.trim());
    expect(shown.slice(0, texts.length)).toEqual(texts);
  });
});

describe('DATE-A06-F19 focus', () => {
  it('moves the focus to the end once the start is taken with Enter', async () => {
    const el = await make({ mode: 'time', selection: 'range', showRangeTime: true, display: 'inline' });
    first(el, 'input[data-time=start]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(first(el, '[data-time=end]')));
  });
});

describe('DATE-A06-F21 mobile and native', () => {
  it.each([{ useNativeInput: true }, { mobileMode: 'native' as const }])('uses the browser field with %o', async (asked) => {
    const el = await make({
      mode: 'time', valueType: 'plain-time', minTime: '08:00', maxTime: '18:00', minuteStep: 15, ...asked,
    });
    const input = first<HTMLInputElement>(el, 'input');
    expect([input.type, input.min, input.max, input.step]).toEqual(['time', '08:00', '18:00', '900']);
  });

  it('keeps its own field by default', async () => {
    const input = first<HTMLInputElement>(await make({ mode: 'time' }), 'input');
    expect(input.type).toBe('text');
    expect(input.hasAttribute('min')).toBe(false);
  });
});

describe('DATE-A06-F22 cell and slot templates', () => {
  it('draws the cell template and keeps the number readable for the keyboard', async () => {
    const el = await make({ ...time, timeCellTemplate: ({ value, unit }) => (unit === 'hour' && value === 10 ? 'ten' : undefined) });
    const cell = first(el, '[data-label="10"]');
    expect(cell.textContent).toContain('ten');
  });

  it('adds the description to the accessible name', async () => {
    const el = await make({ ...time, getOptionDescription: ({ value }) => (value === '10' ? 'peak' : undefined) });
    expect(query(el, '[aria-label="10, peak"]').length).toBeGreaterThan(0);
  });

  it('gives slotTemplate the value and the focus', async () => {
    const seen: unknown[] = [];
    await make({
      ...time, timeView: 'list', listInterval: 60, listStart: '08:00', listEnd: '10:00',
      slotTemplate: (context) => {
        seen.push([context.value, context.focused]);
        return context.time;
      },
    });
    expect(seen).toContainEqual(['08:00', false]);
  });
});

describe('DATE-A06-F24 density', () => {
  it('reflects spacious', async () => {
    const el = await make({ ...time, density: 'spacious' });
    expect(el.getAttribute('density')).toBe('spacious');
  });
});

describe('DATE-A06-F18 other value shapes', () => {
  it.each([
    ['an object', (at: Date) => ({ hours: at.getUTCHours(), minutes: at.getUTCMinutes() }), (raw: { hours: number; minutes: number }) => raw.hours * 60 + raw.minutes],
    ['minutes since midnight', (at: Date) => at.getUTCHours() * 60 + at.getUTCMinutes(), (raw: number) => raw],
  ])('round trips %s with serializeValue and parseValue', async (_name, format, read) => {
    const shape = {
      mode: 'time' as const,
      valueType: 'date' as const,
      serializeValue: (value: unknown) => format(value as Date),
      parseValue: (raw: unknown) => {
        const minutes = (read as (value: unknown) => number)(raw);
        return new Date(Date.UTC(1970, 0, 1, Math.floor(minutes / 60), minutes % 60));
      },
    };
    const el = await make(shape);
    el.setTime('14:30');
    await el.updateComplete;
    const value = el.getValue();
    const copy = await make({ ...shape, defaultValue: value as never });
    expect(copy.getValue()).toEqual(value);
    expect(copy.getTime()).toBe('14:30:00');
  });
});
