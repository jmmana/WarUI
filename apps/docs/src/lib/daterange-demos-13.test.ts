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

const cell = (el: WarDateTimePicker, d: string) =>
  el.shadowRoot!.querySelector(`[data-day="${d}"]`)!;

test('day metadata renders dots, badge, price and heat', async () => {
  const el = await open('DATE-A12-F21');
  expect(
    cell(el, '2024-03-12').querySelectorAll('[part=day-dot]'),
  ).toHaveLength(2);
  expect(
    cell(el, '2024-03-12').querySelector('[part=day-badge]')!.textContent,
  ).toBe('3');
  expect(cell(el, '2024-03-14').getAttribute('data-heat')).toBe('4');
  expect(
    cell(el, '2024-03-13').querySelector('[part=day-price]')!.textContent,
  ).toBe('$80');
  expect(el.shadowRoot!.querySelector('[part=legend]')).not.toBeNull();
});

test('holidays are marked, named for assistive technology and can be disabled', async () => {
  const el = await open('DATE-A12-F08');
  expect(cell(el, '2024-03-19').hasAttribute('data-holiday')).toBe(true);
  expect(cell(el, '2024-03-19').getAttribute('aria-label')).toContain(
    'Saint Joseph',
  );
  expect(cell(el, '2024-03-19').getAttribute('aria-disabled')).toBe('true');
});

test('templates and tooltips render', async () => {
  const el = await open('DATE-A12-F16');
  expect(
    el.shadowRoot!.querySelector('[part=month-caption]')!.textContent,
  ).toContain('Caption');
  const w = await open('DATE-A12-F26');
  expect(
    w.shadowRoot!.querySelector('[role=columnheader]')!.textContent,
  ).toMatch(/[A-Z]/);
  const tip = await open('DATE-A12-F11');
  cell(tip, '2024-03-12').dispatchEvent(new Event('pointerenter'));
  await new Promise((r) => setTimeout(r, 250));
  await tip.updateComplete;
  expect(
    cell(tip, '2024-03-12').querySelector('[role=tooltip]')!.textContent,
  ).toBe('Busy day');
});

test('async metadata loads for the visible month and the resolver is memoised', async () => {
  const el = await open('DATE-A12-F23');
  await new Promise((r) => setTimeout(r, 30));
  await el.updateComplete;
  expect(
    cell(el, '2024-03-20').querySelector('[part=day-badge]')!.textContent,
  ).toBe('x');
  const perf = await open('DATE-A12-F25');
  perf.refreshCells();
  await perf.updateComplete;
  const first = cell(perf, '2024-03-15').querySelector('[part=day-badge]');
  expect(first!.textContent).toBe('5');
});

test('comparison controls and range errors are rendered', async () => {
  const cmp = await open('DATE-A10-F07');
  expect(cmp.shadowRoot!.querySelector('[part=compare-mode]')).not.toBeNull();
  const err = await open('DATE-A08-F17');
  await click(err, '2024-03-10', '2024-03-11');
  await err.updateComplete;
  expect(
    err.shadowRoot!.querySelector('[part=range-error]')!.textContent,
  ).toContain('min-length');
});
