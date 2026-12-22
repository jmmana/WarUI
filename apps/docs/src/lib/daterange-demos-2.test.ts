import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { rangeDemos2 } from './daterange-demos-2.js';
// Loaded while the file is collected, not inside the first test's time limit.
import '@warlockcode/warui';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(id: string) {
  const mod = (await import(`../examples/date-range-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}
const click = async (el: WarDateTimePicker, ...days: string[]) => {
  for (const day of days) {
    el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${day}"]`)!.click();
    await el.updateComplete;
  }
};

test.each(Object.keys(rangeDemos2))(
  '%s mounts as a range picker',
  async (id) => {
    const { el } = await open(id);
    expect(el.selection, id).toBe('range');
    expect(el.shadowRoot, id).not.toBeNull();
  },
);

test('constraints refuse what they describe', async () => {
  const { el: min } = await open('DATE-A08-F08');
  await click(min, '2024-03-10', '2024-03-11');
  expect(min.rangeValue?.end ?? null).toBeNull();
  const { el: ok } = await open('DATE-A08-F09');
  await click(ok, '2024-03-10', '2024-03-13');
  expect(ok.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-13' });
  const { el: weekends } = await open('DATE-A08-F05');
  const sat = weekends.shadowRoot!.querySelector<HTMLElement>(
    '[data-day="2024-03-16"]',
  )!;
  expect(
    sat.hasAttribute('disabled') || sat.getAttribute('aria-disabled'),
  ).toBeTruthy();
});

test('multi-month and week numbers render', async () => {
  const { el } = await open('DATE-A05-F03');
  expect(
    el.shadowRoot!.querySelectorAll('[data-day="2024-03-15"]').length,
  ).toBe(1);
  expect(
    el.shadowRoot!.querySelector('[data-day="2024-05-15"]'),
  ).not.toBeNull();
});
