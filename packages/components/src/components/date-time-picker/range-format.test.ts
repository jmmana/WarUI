import { afterEach, describe, expect, it } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(props: Record<string, unknown>) {
  const picker = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  const events: { complete: boolean; output: unknown }[] = [];
  picker.addEventListener('war-range-change', (event) =>
    events.push(
      (event as CustomEvent<{ complete: boolean; output: unknown }>).detail,
    ),
  );
  Object.assign(picker, {
    mode: 'date',
    timeZone: 'UTC',
    locale: 'en-US',
    ...props,
  });
  document.body.append(picker);
  await picker.updateComplete;
  return { picker, events };
}

afterEach(() => document.body.replaceChildren());

describe('range serialization and partial ranges', () => {
  it('emits a partial range by default', async () => {
    const { picker, events } = await mount({ selection: 'range' });
    picker.setRange('2024-03-20');
    expect(events).toHaveLength(1);
    expect(events[0]!.output).toEqual({ start: '2024-03-20', end: null });
  });

  it('stays null and silent until complete with emitPartialRange false', async () => {
    const { picker, events } = await mount({
      selection: 'range',
      emitPartialRange: false,
    });
    expect(picker.getRangeOutput()).toBeNull();
    picker.setRange('2024-03-20');
    expect(events).toHaveLength(0);
    expect(picker.getRangeOutput()).toBeNull();
    picker.setRange('2024-03-10', '2024-03-20');
    expect(events[0]!.output).toEqual({
      start: '2024-03-10',
      end: '2024-03-20',
    });
  });

  it('still announces the start day when the partial change is held back', async () => {
    const { picker, events } = await mount({
      selection: 'range',
      emitPartialRange: false,
      rangeAnnouncements: true,
    });
    const messages: string[] = [];
    picker.addEventListener('war-announce', (event) =>
      messages.push((event as CustomEvent<{ message: string }>).detail.message),
    );
    picker.setRange('2024-03-20');
    expect(events).toHaveLength(0);
    expect(messages[0]).toMatch(/^Start date .*, choose an end date$/);
  });

  it('turns text that is not a day into null with value-format', async () => {
    const { picker } = await mount({
      selection: 'range',
      valueFormat: 'dd/MM/yyyy',
    });
    picker.setRangeOutput({ start: 'junk', end: '' });
    expect(picker.getRange()).toEqual({ start: null, end: null });
    picker.setRangeOutput({ start: '2024-99-99', end: '20/03/2024' });
    expect(picker.getRange()).toEqual({ start: null, end: '2024-03-20' });
  });

  it('writes the output in value-format', async () => {
    const { picker } = await mount({
      selection: 'range',
      valueFormat: 'dd/MM/yyyy',
    });
    picker.setRange('2024-03-10', '2024-03-20');
    expect(picker.getRangeOutput()).toEqual({
      start: '10/03/2024',
      end: '20/03/2024',
    });
  });

  it('swaps a range that arrives reversed', async () => {
    const { picker } = await mount({
      selection: 'range',
      rangeValue: { start: '2024-03-20', end: '2024-03-10' },
    });
    await picker.updateComplete;
    expect(picker.getRange()).toEqual({
      start: '2024-03-10',
      end: '2024-03-20',
    });
  });
});

describe('week value serialization', () => {
  const expected = { week: '2025-W01', start: '2024-12-30', end: '2025-01-05' };

  it('accepts the week text alone or the whole object', async () => {
    for (const value of ['2025-W01', expected]) {
      const { picker } = await mount({
        mode: 'week',
        valueFormat: 'week',
        value,
      });
      expect(picker.getValue()).toEqual(expected);
    }
  });

  it('uses the ISO week-year when the locale week starts on Sunday', async () => {
    const { picker } = await mount({
      mode: 'week',
      valueFormat: 'week',
      firstDayOfWeek: 0,
      value: '2024-12-29',
    });
    expect(picker.getValue()).toEqual(expected);
  });

  // 2025-W01 runs from Monday 2024-12-30 to Sunday 2025-01-05.
  it.each([
    [1, '2024-12-30'],
    [0, '2024-12-29'],
    [6, '2024-12-28'],
  ])(
    'reads every day of a week that starts on %i across the year',
    async (firstDay, first) => {
      for (let offset = 0; offset < 7; offset += 1) {
        const value = new Date(Date.parse(first) + offset * 86_400_000)
          .toISOString()
          .slice(0, 10);
        const { picker } = await mount({
          mode: 'week',
          valueFormat: 'week',
          firstDayOfWeek: firstDay,
          value,
        });
        expect(picker.getValue(), value).toEqual(expected);
      }
    },
  );

  it.each(['en-US', 'en-GB'])(
    'keeps Friday and Sunday in their week in %s',
    async (locale) => {
      for (const value of ['2025-01-03', '2025-01-05']) {
        const { picker } = await mount({
          mode: 'week',
          valueFormat: 'week',
          locale,
          value,
        });
        expect(picker.getValue(), value).toEqual(expected);
      }
    },
  );

  it('keeps the week written as text for every week start', async () => {
    for (let weekStartsOn = 0; weekStartsOn < 7; weekStartsOn += 1) {
      const { picker } = await mount({
        mode: 'week',
        valueFormat: 'week',
        firstDayOfWeek: weekStartsOn,
        value: '2025-W01',
      });
      expect(picker.getValue(), String(weekStartsOn)).toEqual(expected);
    }
  });

  it('accepts week 53 only in a year that has it', async () => {
    const { picker } = await mount({
      mode: 'week',
      valueFormat: 'week',
      value: '2020-W53',
    });
    expect(picker.getValue()).toEqual({
      week: '2020-W53',
      start: '2020-12-28',
      end: '2021-01-03',
    });
    for (const value of ['2021-W53', '2025-W54', '2025-W00', 'junk']) {
      const invalid = await mount({ mode: 'week', valueFormat: 'week', value });
      expect(invalid.picker.getValue(), value).toBeNull();
    }
  });
});

describe('week value with a day pattern', () => {
  const written = { week: '2025-W01', start: '30/12/2024', end: '05/01/2025' };
  const settings = { mode: 'week', valueFormat: 'week:dd/MM/yyyy' };

  it('writes start and end in the pattern and reads the object back', async () => {
    for (const value of ['2025-W01', written, '2025-01-03']) {
      const { picker } = await mount({ ...settings, value });
      expect(picker.getValue(), JSON.stringify(value)).toEqual(written);
    }
  });

  it('reads start or end in the pattern when the week text is missing', async () => {
    const values = [
      { start: '30/12/2024', end: '05/01/2025' },
      { start: '30/12/2024' },
      { end: '05/01/2025' },
    ];
    for (const value of values) {
      const { picker } = await mount({ ...settings, value });
      expect(picker.getValue(), JSON.stringify(value)).toEqual(written);
    }
  });

  it('lets the week text win over start and end', async () => {
    const value = { week: '2025-W01', start: '10/03/2025', end: '16/03/2025' };
    const { picker } = await mount({ ...settings, value });
    expect(picker.getValue()).toEqual(written);
  });

  it('treats a day it cannot read as invalid and an empty pattern as ISO', async () => {
    const junk = await mount({ ...settings, value: { start: 'junk' } });
    expect(junk.picker.getValue()).toBeNull();
    const empty = await mount({
      mode: 'week',
      valueFormat: 'week:',
      value: '2025-W01',
    });
    expect(empty.picker.getValue()).toEqual({
      week: '2025-W01',
      start: '2024-12-30',
      end: '2025-01-05',
    });
  });
});
