import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';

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

test('undo and redo step through range edits', async () => {
  const el = await open('DATE-A03-F25');
  await click(el, '2024-03-10', '2024-03-14');
  expect(el.undo()).toBe(true);
  expect(el.rangeValue).toEqual({ start: '2024-03-10', end: null });
  expect(el.redo()).toBe(true);
  expect(el.rangeValue?.end).toBe('2024-03-14');
});

test('keyword tokens become ranges when typed', async () => {
  const el = await open('DATE-A03-F11');
  const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
  input.value = 'today';
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await el.updateComplete;
  expect(el.rangeValue).toEqual({ start: '2024-03-15', end: '2024-03-15' });
});
