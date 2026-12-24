import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

afterEach(() => {
  document.body.innerHTML = '';
});

const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/*.ts',
);
const open = async (id: string) => {
  const mod = await modules[`../examples/date-range-picker/${id}.ts`]!();
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return el;
};
const click = async (el: WarDateTimePicker, ...days: string[]) => {
  for (const day of days) {
    el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${day}"]`)!.click();
    await el.updateComplete;
  }
};

test('comparison modes derive the secondary range', async () => {
  const el = await open('DATE-A10-F02');
  expect(el.getComparisonRange()).toEqual({
    start: '2024-03-04',
    end: '2024-03-10',
  });
  el.compareMode = 'previous-year';
  expect(el.getComparisonRange()).toEqual({
    start: '2023-03-11',
    end: '2023-03-17',
  });
  el.compareMode = 'week-aligned-year';
  expect(el.getComparisonRange()?.start).toBe('2023-03-13');
  const lock = await open('DATE-A10-F13');
  expect(lock.getComparisonRange()).toEqual({
    start: '2024-03-01',
    end: '2024-03-07',
  });
});

test('comparison days are marked and overlap is shown', async () => {
  const el = await open('DATE-A10-F06');
  const cell = (d: string) =>
    el.shadowRoot!.querySelector(`[data-day="${d}"]`)!;
  expect(cell('2024-03-22').getAttribute('data-compare')).toBe('middle');
  expect(cell('2024-03-19').hasAttribute('data-overlap')).toBe(true);
});

test('multiple ranges are collected, merged and limited', async () => {
  const el = await open('DATE-A10-F15');
  await click(el, '2024-03-04', '2024-03-06');
  await click(el, '2024-03-05', '2024-03-08');
  expect(el.ranges).toEqual([{ start: '2024-03-04', end: '2024-03-08' }]);
  expect(el.addRange({ start: '2024-03-12', end: '2024-03-13' })).toBe(true);
  expect(el.addRange({ start: '2024-03-20', end: '2024-03-21' })).toBe(true);
  expect(el.addRange({ start: '2024-03-25', end: '2024-03-26' })).toBe(false);
  el.moveRange(1, 0);
  expect(el.ranges![0]!.start).toBe('2024-03-12');
  expect(el.removeRange(0)).toBe(true);
});

test('the combined value round-trips and apply/cancel restore it', async () => {
  const el = await open('DATE-A10-F24');
  const text = el.serializeCombined();
  el.setComparison('previous-year');
  el.cancelCombined();
  expect(el.compareMode ?? 'previous-period').toBe('previous-period');
  expect(el.serializeCombined()).toBe(text);
  expect(el.parseCombinedValue(text)).toBe(true);
  expect(el.getComparisonSummary()).toContain(' vs ');
});

test('shared values sync between pickers', async () => {
  const a = await open('DATE-A10-F26');
  const b = a.nextElementSibling as WarDateTimePicker;
  await b.updateComplete;
  a.setComparison('previous-year');
  expect(b.compareMode).toBe('previous-year');
});
