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

test('every demo renders a picker', async () => {
  for (const id of ['A03-F13', 'A04-F23', 'A05-F05', 'A05-F21', 'A02-F24']) {
    const el = await open(`DATE-${id}`);
    expect(el.tagName).toBe('WAR-DATE-TIME-PICKER');
  }
});

test('stamped events, exclusive end and capabilities', async () => {
  const el = await open('DATE-A04-F19');
  el.stampEvents = true;
  const seen: number[] = [];
  el.addEventListener('war-navigation', (e) =>
    seen.push((e as CustomEvent).detail.sequence),
  );
  el.navigateTo('2024-05-01');
  el.navigateTo('2024-06-01');
  expect(seen[1]! - seen[0]!).toBeGreaterThan(0);
  expect(el.capabilities().has('before-navigate')).toBe(true);
});

test('before-navigate can cancel navigation', async () => {
  const el = await open('DATE-A04-F19');
  el.addEventListener('war-before-navigate', (e) => e.preventDefault());
  expect(el.navigateTo('2024-09-01')).toBe(false);
});
