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

const times = (el: WarDateTimePicker, edge: string) =>
  el.shadowRoot!.querySelector<HTMLInputElement>(`input[data-time=${edge}]`)!;

test('typed times snap to the step and out-of-range times are refused', async () => {
  const el = await open('DATE-A07-F05');
  const start = times(el, 'start');
  start.value = '09:07';
  start.dispatchEvent(new Event('change'));
  expect(el.getRangeDateTimes().start).toBe('2024-03-11T09:00');
  const limited = await open('DATE-A07-F14');
  expect(limited.setRangeTimeValue('end', '19:00')).toBe(false);
  expect(limited.setRangeTimeValue('end', '17:00')).toBe(true);
});

test('overnight ranges, duration and limits', async () => {
  const el = await open('DATE-A07-F13');
  expect(el.setRangeTimeValue('start', '22:00')).toBe(true);
  expect(el.setRangeTimeValue('end', '06:00')).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=duration]')!.textContent).toBe(
    '8h',
  );
  const strict = await open('DATE-A07-F17');
  strict.setRangeTimeValue('end', '09:30');
  expect(strict.setRangeTimeValue('start', '09:20')).toBe(false);
});

test('all-day ranges span whole days and honour the end boundary', async () => {
  const el = await open('DATE-A07-F11');
  expect(el.getRangeDateTimes()).toEqual({
    start: '2024-03-11T00:00',
    end: '2024-03-12T00:00',
  });
  el.endBoundary = 'inclusive';
  expect(el.getRangeDateTimes().end).toBe('2024-03-11T23:59:59.999');
});

test('disabled slots, presets and DST gaps', async () => {
  const el = await open('DATE-A07-F15');
  expect(el.setRangeTimeValue('start', '12:30')).toBe(false);
  const presets = await open('DATE-A07-F18');
  presets
    .shadowRoot!.querySelector<HTMLElement>('[data-preset=lunch]')!
    .click();
  expect(presets.getRangeDateTimes().start).toBe('2024-03-11T12:00');
  const dst = await open('DATE-A07-F21');
  dst.rangeValue = { start: '2024-03-10', end: '2024-03-10' };
  dst.setRangeTimeValue('start', '02:30');
  expect(dst.getRangeInstants().start).toBeNull();
});
