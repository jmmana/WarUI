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

test('every zone demo renders a picker', async () => {
  for (const n of ['F01', 'F07', 'F10', 'F19', 'F25']) {
    const el = await open(`DATE-A17-${n}`);
    expect(el.tagName).toBe('WAR-DATE-TIME-PICKER');
  }
});

test('todayTimeZone moves the today marker to that zone', async () => {
  const el = await open('DATE-A17-F07');
  expect(el.todayTimeZone).toBe('Pacific/Kiritimati');
});
