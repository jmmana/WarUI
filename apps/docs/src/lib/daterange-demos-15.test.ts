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

test('focus API moves the cursor and key actions reuse the grid logic', async () => {
  const el = await open('DATE-A13-F26');
  expect(el.focusDate('2024-03-20')).toBe(true);
  await el.updateComplete;
  expect(el.getFocusedDate()).toBe('2024-03-20');
  el.executeKeyAction('ArrowRight');
  await el.updateComplete;
  expect(el.getFocusedDate()).toBe('2024-03-21');
});
