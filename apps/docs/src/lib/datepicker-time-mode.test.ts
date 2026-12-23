import { afterEach, expect, test } from 'vitest';
import type { WarDatePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';

afterEach(() => {
  document.body.innerHTML = '';
});

/** Renders the example of a feature and opens its popup. */
async function open(feature: string) {
  const module = (await import(
    `../examples/date-picker/DATE-A07-${feature}.ts`
  )) as { default: Example };
  const target = document.createElement('div');
  document.body.append(target);
  await module.default.render(target, {});
  const el = target.querySelector<WarDatePicker>('war-date-picker')!;
  await el.show();
  await el.updateComplete;
  const all = (s: string) => [
    ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(s),
  ];
  const column = (label: string) =>
    all(`[aria-label^="${label}"] [role=option]`);
  const choose = async (label: string, text: string) => {
    column(label)
      .find((b) => b.textContent!.trim().startsWith(text))!
      .click();
    await el.updateComplete;
  };
  const input = () => el.shadowRoot!.querySelector('input')!;
  return { el, all, column, choose, input };
}

test('F01 picks a time with no calendar', async () => {
  const { all, choose, input } = await open('F01');
  expect(all('[part=grid]')).toHaveLength(0);
  await choose('Hours', '14');
  await choose('Minutes', '30');
  expect(input().value).toBe('14:30');
});

test('F02 keeps the day when the time changes', async () => {
  const { el, all, choose } = await open('F02');
  expect(all('[part=grid]').length).toBeGreaterThan(0);
  await choose('Hours', '10');
  expect(el.value).toBe('2024-03-12T10:00');
});

test('F03 shows 12 hours and stores 24', async () => {
  const { el, column, input } = await open('F03');
  expect(column('Hours')).toHaveLength(12);
  expect(input().value).toBe('7:45 PM');
  expect(el.value).toBe('19:45');
});

test('F06 offers quarter hours', async () => {
  const { column } = await open('F06');
  expect(column('Minutes')).toHaveLength(4);
});

test('F09 reads loose text', async () => {
  const { el, input } = await open('F09');
  input().value = '930p';
  input().dispatchEvent(new Event('change'));
  await el.updateComplete;
  expect(el.value).toBe('21:30');
});

test('F13 disables hours outside the window', async () => {
  const { column } = await open('F13');
  expect(column('Hours').filter((b) => !b.disabled)).toHaveLength(11);
});

test('F15 disables lunch', async () => {
  const { column } = await open('F15');
  expect(column('Hours')[12]!.disabled).toBe(true);
  expect(column('Hours')[12]!.textContent).toContain('Taken');
});

test('F16 has a Now button that sets date and time', async () => {
  const { el, all } = await open('F16');
  all('[part=now]')[0]!.click();
  expect(el.value).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/);
});

test('F17 moves the time into the hours of the new day', async () => {
  const { el, all } = await open('F17');
  all('[data-date="2024-03-16"]')[0]!.click();
  await el.updateComplete;
  expect(el.value).toBe('2024-03-16T14:00');
});

test('F22 gives each column one Tab stop', async () => {
  const { column } = await open('F22');
  expect(column('Hours').filter((b) => b.tabIndex === 0)).toHaveLength(1);
  expect(column('Minutes').filter((b) => b.tabIndex === 0)).toHaveLength(1);
});
