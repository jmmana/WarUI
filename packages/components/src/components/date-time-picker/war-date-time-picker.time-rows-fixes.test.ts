import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function make(props: Record<string, unknown>): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { timeZone: 'UTC', ...props });
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}
const all = <T extends HTMLElement = HTMLElement>(el: WarDateTimePicker, selector: string): T[] => [...el.renderRoot.querySelectorAll<T>(selector)];
const click = async (el: WarDateTimePicker, selector: string): Promise<void> => {
  all(el, selector)[0]!.click();
  await el.updateComplete;
};
const record = (el: WarDateTimePicker, name: string): unknown[] => {
  const seen: unknown[] = [];
  el.addEventListener(name, (event) => void seen.push((event as CustomEvent).detail));
  return seen;
};
const text = (el: WarDateTimePicker): string => {
  const value: unknown = el.getValue();
  return (value instanceof Date ? value.toISOString() : String(value)).slice(0, 16);
};

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const limited = { mode: 'datetime', display: 'inline', clampDisabled: true };

describe('a clamp stays inside the picked day', () => {
  it.each([
    ['2026-12-10', { minTime: '09:00' }, '2026-12-10T09:00'],
    ['2026-12-31', { minTime: '09:00' }, '2026-12-31T09:00'],
    ['2026-12-10', { maxTime: '09:00', defaultTime: '23:00' }, '2026-12-10T09:00'],
    ['2026-12-31', { maxTime: '09:00', defaultTime: '23:00' }, '2026-12-31T09:00'],
    ['2026-12-01', { minTime: '09:00' }, '2026-12-01T09:00'],
  ])('%s with %o', async (day, limits, expected) => {
    for (const commitMode of ['immediate', 'confirm']) {
      const el = await make({ ...limited, ...limits, commitMode, viewDate: day });
      await click(el, `[data-day="${day}"]`);
      if (commitMode === 'confirm') await click(el, '[part=confirm]');
      expect(text(el), commitMode).toBe(expected);
    }
  });
});

describe('defaultTime', () => {
  it('is the time of the draft in confirm mode', async () => {
    const el = await make({ mode: 'datetime', display: 'inline', commitMode: 'confirm', defaultTime: '10:00', viewDate: '2026-12-10' });
    await click(el, '[data-day="2026-12-10"]');
    await click(el, '[part=confirm]');
    expect(text(el)).toBe('2026-12-10T10:00');
  });

  it('replaces the time of the last day when preserve is off, also in confirm mode', async () => {
    const el = await make({
      mode: 'datetime', display: 'inline', commitMode: 'confirm', defaultTime: '10:00',
      preserveTimeOnDateChange: false, defaultValue: '2026-12-09T15:00',
    });
    await click(el, '[data-day="2026-12-10"]');
    await click(el, '[part=confirm]');
    expect(text(el)).toBe('2026-12-10T10:00');
  });

  it.each(['immediate', 'confirm'])('raises one change for one refused time, %s', async (commitMode) => {
    const el = await make({ ...limited, minTime: '09:00', defaultTime: '06:00', commitMode, viewDate: '2026-12-10' });
    const changes = record(el, 'war-value-change');
    await click(el, '[data-day="2026-12-10"]');
    if (commitMode === 'confirm') await click(el, '[part=confirm]');
    expect(changes).toHaveLength(1);
    expect(text(el)).toBe('2026-12-10T09:00');
  });
});

describe('the marked slot', () => {
  const marked = async (el: WarDateTimePicker, typed: string): Promise<(string | undefined)[]> => {
    const input = all<HTMLInputElement>(el, '[part=input]')[0]!;
    input.value = typed;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    return all(el, '[data-highlight]').map((slot) => slot.dataset['slot']);
  };
  const list = { timeView: 'list', listInterval: 30 };

  it('reads a date and time with the picker parser', async () => {
    const el = await make({ ...list, mode: 'datetime', defaultValue: '2025-03-10T08:00' });
    el.open = true;
    await el.updateComplete;
    const shown = all<HTMLInputElement>(el, '[part=input]')[0]!.value;
    expect(await marked(el, shown.replace(/0?8:00/, '10:40'))).toEqual(['10:30']);
  });

  it('is absent for a text that is no time', async () => {
    const el = await make({ ...list, mode: 'time', valueType: 'plain-time' });
    el.open = true;
    await el.updateComplete;
    expect(await marked(el, '10:40')).toEqual(['10:30']);
    for (const typed of ['99', ':', 'abc', '']) expect(await marked(el, typed), typed).toEqual([]);
  });
});

describe('clearTarget timeOnly', () => {
  const base = { clearable: true, clearTarget: 'timeOnly' };
  const label = (el: WarDateTimePicker) => all(el, '[part=clear]')[0]?.getAttribute('aria-label');

  it('says Clear time only where the date stays', async () => {
    expect(label(await make({ ...base, mode: 'datetime', defaultValue: '2025-03-10T15:45' }))).toBe('Clear time');
    expect(label(await make({ ...base, mode: 'date', defaultValue: '2025-03-10' }))).toBe('Clear');
  });

  it('clears a whole range', async () => {
    const el = await make({ ...base, mode: 'datetime', selection: 'range', defaultRangeValue: { start: '2025-03-10', end: '2025-03-12' } });
    expect(label(el)).toBe('Clear');
    await click(el, '[part=clear]');
    expect(el.rangeValue?.start ?? null).toBeNull();
    expect(el.rangeValue?.end ?? null).toBeNull();
  });
});

describe('timePanelLayout auto', () => {
  it('draws without a window', async () => {
    const { getDatetimeLayout } = await import('./date-time-picker-layout.js');
    vi.stubGlobal('window', undefined);
    expect(getDatetimeLayout({ timePanelLayout: 'auto' } as never)).toBe('side-by-side');
  });
});
