import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { rangeDemos3 } from './daterange-demos-3.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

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

test('every preset, popup and cell example mounts as a range picker', async () => {
  for (const id of Object.keys(rangeDemos3)) {
    const { el, target } = await open(id);
    expect(el.selection, id).toBe('range');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('presets resolve to the described ranges', async () => {
  const { el } = await open('DATE-A09-F07');
  const button = el.shadowRoot!.querySelector<HTMLElement>(
    '[data-preset="business"]',
  );
  expect(button).not.toBeNull();
  button!.click();
  await el.updateComplete;
  expect(el.rangeValue).toEqual({ start: '2024-03-11', end: '2024-03-15' });
});

test('constraint-aware presets disable what would cross a blocked day', async () => {
  const { el } = await open('DATE-A09-F18');
  const wide = el.shadowRoot!.querySelector<HTMLButtonElement>(
    '[data-preset="last:30:day"]',
  );
  expect(wide?.disabled).toBe(true);
});

test('confirm mode holds the range until Apply', async () => {
  const { el } = await open('DATE-A11-F07');
  expect(el.commitMode).toBe('confirm');
  expect(el.display).toBe('popup');
});

test('the popup examples open and close through the public methods', async () => {
  const { el } = await open('DATE-A11-F05');
  el.show();
  await el.updateComplete;
  expect(el.open).toBe(true);
  el.hide();
  await el.updateComplete;
  expect(el.open).toBe(false);
});

test('a cancelled before-open keeps the popup closed', async () => {
  const { el } = await open('DATE-A11-F23');
  el.show();
  await el.updateComplete;
  expect(el.open).toBe(false);
});

test('inline presentation renders the calendar without a popup', async () => {
  const { el } = await open('DATE-A11-F01');
  expect(el.display).toBe('inline');
  expect(el.shadowRoot!.querySelectorAll('[data-day]').length).toBeGreaterThan(
    40,
  );
});

test('week numbers and badges render in the grid', async () => {
  const { el } = await open('DATE-A12-F06');
  expect(
    el.shadowRoot!.querySelectorAll('[part~=badge], .badge').length,
  ).toBeGreaterThan(0);
});

test('an unresolvable preset is not applied', async () => {
  const { el } = await open('DATE-A09-F28');
  const bad = el.shadowRoot!.querySelector<HTMLButtonElement>(
    '[data-preset="bogus:1:day"]',
  );
  if (bad) {
    expect(bad.disabled).toBe(true);
  }
  bad?.click();
  await el.updateComplete;
  expect(el.rangeValue?.start ?? null).toBeNull();
});

test('clicking a week number reports the week and its dates', async () => {
  const { el } = await open('DATE-A12-F19');
  let days = 0;
  el.addEventListener('war-week-number-click', (e) => {
    days = (e as CustomEvent<{ dates: Date[] }>).detail.dates.length;
  });
  el.shadowRoot!.querySelector<HTMLElement>(
    'button[data-week-number]',
  )!.click();
  expect(days).toBe(7);
});

test('dot indicators are drawn on the marked days', async () => {
  const { el } = await open('DATE-A12-F05');
  const cell = el.shadowRoot!.querySelector('[data-day="2024-03-04"]')!;
  expect(cell.innerHTML).toMatch(/indicator|dot/);
});
