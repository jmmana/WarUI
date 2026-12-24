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

test('relative bounds resolve against today', async () => {
  const el = await open('DATE-A08-F02');
  expect(el.min).toBe('2024-03-05');
  expect(el.max).toBe('2024-03-25');
});

test('span length can skip disabled days and depend on the start', async () => {
  const el = await open('DATE-A08-F12');
  expect(el.getSpanLength({ start: '2024-03-11', end: '2024-03-17' })).toBe(5);
  const dep = await open('DATE-A08-F24');
  await click(dep, '2024-03-15', '2024-03-20');
  expect(dep.rangeValue?.end ?? null).toBeNull();
});

test('errors follow validateOn and the message resolver', async () => {
  const el = await open('DATE-A08-F17');
  await click(el, '2024-03-10', '2024-03-11');
  await el.updateComplete;
  expect(el.getRangeError()).toBe('Rule broken: min-length');
  const blur = await open('DATE-A08-F15');
  await click(blur, '2024-03-10', '2024-03-11');
  expect(blur.getRangeError()).toBeUndefined();
});

test('presets: conditional, pinned and validated', async () => {
  const cond = await open('DATE-A09-F19');
  const ids = [...cond.shadowRoot!.querySelectorAll('[data-preset]')].map((b) =>
    b.getAttribute('data-preset'),
  );
  expect(ids).toEqual(['a', 'b', 'd']);
  const pin = await open('DATE-A09-F27');
  pin.togglePinnedPreset('this:month');
  await pin.updateComplete;
  expect(
    pin.shadowRoot!.querySelector('[data-preset]')!.getAttribute('data-preset'),
  ).toBe('this:month');
  const dd = await open('DATE-A09-F13');
  expect(dd.shadowRoot!.querySelector('[part=preset-dropdown]')).not.toBeNull();
  const v = await open('DATE-A08-F23');
  expect(v.validatePreset('last:7:day')).toBeUndefined();
});
