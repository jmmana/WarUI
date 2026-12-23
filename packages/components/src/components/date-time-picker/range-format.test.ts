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
      value: '2024-12-29',
    });
    expect(picker.getValue()).toEqual(expected);
  });
});
