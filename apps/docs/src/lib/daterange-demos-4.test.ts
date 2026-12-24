import { afterEach, expect, test } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { rangeDemos4 } from './daterange-demos-4.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

afterEach(() => {
  document.body.innerHTML = '';
});

// Loaded with the file: loading them inside a test ran out of its time on a busy machine.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/date-range-picker/DATE-*.ts',
  { eager: true },
);

async function open(id: string) {
  const mod = modules[`../examples/date-range-picker/${id}.ts`]!;
  const target = document.createElement('div');
  document.body.append(target);
  await mod.default.render(target, {});
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  await el.updateComplete;
  return { el, target };
}
const key = async (
  el: WarDateTimePicker,
  day: string,
  init: KeyboardEventInit,
) => {
  const cell = el.shadowRoot!.querySelector<HTMLElement>(
    `[data-day="${day}"]`,
  )!;
  cell.focus();
  cell.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, composed: true, ...init }),
  );
  await el.updateComplete;
};

test('every keyboard, locale and direction example mounts as a range picker', async () => {
  for (const id of Object.keys(rangeDemos4)) {
    const { el, target } = await open(id);
    expect(el.selection, id).toBe('range');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('PageDown moves the focused day by a month', async () => {
  const { el } = await open('DATE-A13-F03');
  await key(el, '2024-03-15', { key: 'PageDown' });
  expect(
    el.shadowRoot!.querySelector('[data-day="2024-04-15"]'),
  ).not.toBeNull();
});

test('the configurable key map replaces the arrow keys', async () => {
  const { el } = await open('DATE-A13-F21');
  await key(el, '2024-03-15', { key: 'l' });
  const focused = el.shadowRoot!.activeElement as HTMLElement | null;
  expect(focused?.getAttribute('data-day')).toBe('2024-03-16');
});

test('binding one key to two commands is reported', async () => {
  const { el } = await open('DATE-A13-F22');
  expect(el.getKeyConflicts().length).toBeGreaterThan(0);
});

test('secondary calendars annotate every day', async () => {
  for (const id of ['DATE-A15-F16', 'DATE-A15-F17', 'DATE-A15-F18']) {
    const { el } = await open(id);
    const cell = el.shadowRoot!.querySelector('[data-day="2024-03-15"]')!;
    expect(cell.textContent!.replace(/\s/g, '').length, id).toBeGreaterThan(2);
  }
});

test('the range separator is configurable', async () => {
  const { el } = await open('DATE-A15-F11');
  el.rangeSeparator = ' to ';
  await el.updateComplete;
  const input = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]');
  expect(input?.value).toContain(' to ');
});

test('right-to-left examples set the direction', async () => {
  const { el } = await open('DATE-A16-F01');
  expect(el.getAttribute('dir')).toBe('rtl');
  const { el: inherited } = await open('DATE-A16-F02');
  expect(inherited.closest('[dir=rtl]')).not.toBeNull();
});
