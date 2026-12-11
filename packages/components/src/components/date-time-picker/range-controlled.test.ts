import { afterEach, expect, test, vi } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Record<string, unknown>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as unknown as WarDateTimePicker;
  Object.assign(el, {
    selection: 'range',
    viewDate: 1710460800000,
    today: 1710460800000,
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

test('DATE-A01-F02 an external rangeValue update renders without firing a change', async () => {
  const el = await mount({
    rangeValue: { start: '2024-03-11', end: '2024-03-14' },
  });
  const changed = vi.fn();
  el.addEventListener('war-range-change', changed);
  el.rangeValue = { start: '2024-03-04', end: '2024-03-08' };
  await el.updateComplete;
  expect(changed).not.toHaveBeenCalled();
  expect(el.getRange()).toMatchObject({
    start: '2024-03-04',
    end: '2024-03-08',
  });
});

test('DATE-A01-F02 an uncontrolled picker starts from defaultRangeValue', async () => {
  const el = await mount({
    defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
  });
  expect(el.getRange()).toMatchObject({
    start: '2024-03-11',
    end: '2024-03-14',
  });
});

test('DATE-A01-F02 switching between controlled and uncontrolled warns once', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await mount({
    rangeValue: { start: '2024-03-11', end: '2024-03-14' },
    devWarnings: true,
  });
  el.rangeValue = undefined;
  await el.updateComplete;
  el.rangeValue = { start: '2024-03-01', end: '2024-03-02' };
  await el.updateComplete;
  const calls = warn.mock.calls.filter((c) =>
    String(c[0]).includes('switched between controlled'),
  );
  expect(calls).toHaveLength(1);
  warn.mockRestore();
});
