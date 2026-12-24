import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { rangeDemos6 } from './daterange-demos-6.js';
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

test('every grid, navigation, time and accessibility example mounts as a range picker', async () => {
  for (const id of Object.keys(rangeDemos6)) {
    const { el, target } = await open(id);
    expect(el.selection, id).toBe('range');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('default times show in the time fields and in the value', async () => {
  const { el } = await open('DATE-A07-F06');
  const fields =
    el.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type=time]');
  expect([...fields].map((f) => f.value)).toEqual(['09:00', '17:00']);
  expect(el.getRangeDateTimes()).toEqual({
    start: '2024-03-11T09:00',
    end: '2024-03-14T17:00',
  });
});

test('an end time before the start time is reported as invalid', async () => {
  const { el } = await open('DATE-A07-F16');
  let invalid = false;
  el.addEventListener('war-range-invalid', () => {
    invalid = true;
  });
  const [start, end] = [
    ...el.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type=time]'),
  ];
  start!.value = '15:00';
  start!.dispatchEvent(new Event('change'));
  end!.value = '09:00';
  end!.dispatchEvent(new Event('change'));
  expect(invalid).toBe(true);
});

test('the custom cell and per-day hooks render', async () => {
  const { el } = await open('DATE-A04-F21');
  expect(
    el.shadowRoot!.querySelector('[data-day="2024-03-15"] small'),
  ).not.toBeNull();
});

test('a month can be climbed to the decade view', async () => {
  const { el } = await open('DATE-A05-F10');
  expect(el.maxView).toBe('decade');
});

test('accessible names are set on the range inputs', async () => {
  const { el } = await open('DATE-A14-F01');
  const labels = [
    ...el.shadowRoot!.querySelectorAll<HTMLInputElement>('input[data-end]'),
  ].map((input) => input.getAttribute('aria-label'));
  expect(labels).toEqual(['Check-in date', 'Check-out date']);
});

test('the live region follows the verbosity settings', async () => {
  const { el } = await open('DATE-A14-F25');
  el.liveRegionPoliteness = 'assertive';
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[aria-live=assertive]')).not.toBeNull();
});
