import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
// Loaded while the file is collected, not inside the first test's time limit.
import '@warlockcode/warui';

afterEach(() => {
  document.body.innerHTML = '';
});

const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/*.ts',
);

test('there are more than 40 date range examples', () => {
  expect(Object.keys(modules).length).toBeGreaterThan(40);
});

// One test per example: a single loop over all of them needed minutes on a busy
// machine and said nothing about which one was slow.
test.each(Object.keys(modules))(
  '%s mounts a range picker without errors',
  async (path) => {
    const mod = await modules[path]!();
    const target = document.createElement('div');
    document.body.append(target);
    // Features shown on war-date-range-picker are covered by date-pickers-example.test.ts.
    if (mod.default.element === 'war-date-range-picker') continue;
    await mod.default.render(target, {});
    const el = target.querySelector<WarDateTimePicker>('war-date-time-picker');
    expect(el, path).not.toBeNull();
    expect(el!.selection, path).toBe('range');
    expect(el!.shadowRoot, path).not.toBeNull();
  },
);

test('range examples enforce what they describe', async () => {
  const open = async (id: string) => {
    const mod = (await import(`../examples/date-range-picker/${id}.ts`)) as {
      default: Example;
    };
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
  const el = await open('DATE-A01-F01');
  await click(el, '2024-03-20', '2024-03-10');
  expect(el.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-20' });
  const limited = await open('DATE-A02-F20');
  await click(limited, '2024-03-10', '2024-03-11');
  expect(limited.rangeValue?.end ?? null).toBeNull();
});
