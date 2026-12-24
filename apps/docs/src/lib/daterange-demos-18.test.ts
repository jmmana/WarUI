import { afterEach, expect, test, vi } from 'vitest';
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

test('haptics demo vibrates when a range is completed', async () => {
  const vibrate = vi.fn(() => true);
  Object.defineProperty(navigator, 'vibrate', {
    value: vibrate,
    configurable: true,
  });
  const el = await open('DATE-A19-F26');
  expect(el.haptics).toBe(true);
  el.shadowRoot!.querySelector<HTMLElement>('[data-day="2024-03-11"]')!.click();
  el.shadowRoot!.querySelector<HTMLElement>('[data-day="2024-03-13"]')!.click();
  await el.updateComplete;
  expect(vibrate).toHaveBeenCalled();
});
