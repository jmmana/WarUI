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

test('Shift+Arrow moves the focused endpoint of a committed range', async () => {
  const el = await open('DATE-A13-F09');
  el.focusDate('2024-03-10');
  await el.updateComplete;
  el.executeKeyAction('ArrowRight', { shift: true });
  await el.updateComplete;
  expect(el.rangeValue).toMatchObject({
    start: '2024-03-03',
    end: '2024-03-11',
  });
});

test('restoreFocus, description formatter and preview template are applied', async () => {
  const el = await open('DATE-A14-F21');
  await el.updateComplete;
  const cell = el.shadowRoot!.querySelector<HTMLElement>(
    '[data-day="2024-03-07"]',
  )!;
  expect(cell.getAttribute('aria-description')).toContain('would be 4 nights');
  expect((await open('DATE-A14-F03')).restoreFocus).toBe('end-input');
});

test('hidden bidi marks are stripped and ambiguous dates rejected', async () => {
  const el = await open('DATE-A16-F22');
  expect(el.sanitizeInput).toBe(true);
  const rej = await open('DATE-A15-F10');
  expect(rej.ambiguityMode).toBe('reject');
  const mirror = await open('DATE-A16-F25');
  expect(
    mirror
      .shadowRoot!.querySelector('[part=previous]')!
      .getAttribute('data-mirror'),
  ).toBe('always');
});
