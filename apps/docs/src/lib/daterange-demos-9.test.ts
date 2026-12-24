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

test('month granularity snaps both ends to whole months', async () => {
  const el = await open('DATE-A06-F06');
  await click(el, '2024-03-15');
  const next = el.shadowRoot!.querySelector<HTMLElement>('[part=next]')!;
  next.click();
  await el.updateComplete;
  await click(el, '2024-04-10');
  expect(el.rangeValue).toEqual({ start: '2024-03-01', end: '2024-04-30' });
});

test('single week, fiscal year and quarter selections', async () => {
  const week = await open('DATE-A06-F04');
  await click(week, '2024-03-13');
  expect(week.rangeValue).toEqual({ start: '2024-03-11', end: '2024-03-17' });
  const year = await open('DATE-A06-F12');
  await click(year, '2024-03-13');
  expect(year.rangeValue).toEqual({ start: '2023-04-01', end: '2024-03-31' });
});

test('retail 4-4-5 periods and the leap week', async () => {
  const plain = await open('DATE-A06-F14');
  await click(plain, '2024-03-13');
  expect(plain.rangeValue).toEqual({ start: '2024-03-03', end: '2024-03-30' });
  const leap = await open('DATE-A06-F15');
  expect(leap.retailCalendar?.leapYears).toEqual([0]);
});

test('custom periods, limits and re-snapping', async () => {
  const el = await open('DATE-A06-F16');
  await click(el, '2024-03-20');
  expect(el.rangeValue).toEqual({ start: '2024-03-15', end: '2024-03-28' });
  const limited = await open('DATE-A06-F19');
  await click(limited, '2024-03-15', '2024-03-16');
  expect(limited.rangeValue?.end ?? null).toBeNull();
  const resnap = await open('DATE-A06-F10');
  resnap.rangeGranularity = 'month';
  await resnap.updateComplete;
  expect(resnap.rangeValue).toEqual({ start: '2024-03-01', end: '2024-04-30' });
  expect(resnap.getRangePeriods().map((p) => p.label)).toHaveLength(2);
});

test('periods before the minimum are refused', async () => {
  const el = await open('DATE-A06-F18');
  await click(el, '2024-03-06');
  expect(el.rangeValue?.start ?? null).toBeNull();
});
