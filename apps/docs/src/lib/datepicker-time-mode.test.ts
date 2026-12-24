import { afterEach, expect, test, vi } from 'vitest';
import type { WarDatePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

warmUpExample(() => import('@warlockcode/warui'));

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

test('F04 lists 60 seconds', async () => {
  const { column, input } = await open('F04');
  expect(column('Seconds')).toHaveLength(60);
  expect(input().value).toBe('03:12:47');
});

test('F07 rounds an off-step value', async () => {
  const { el } = await open('F07');
  await el.updateComplete;
  expect(el.value).toBe('09:00');
});

test('F08 follows the locale', async () => {
  const { input } = await open('F08');
  expect(input().value).toBe('18:05');
});

test('F14 limits the boundary day', async () => {
  const { column } = await open('F14');
  expect(column('Hours')[9]!.disabled).toBe(true);
  expect(column('Hours')[11]!.disabled).toBe(false);
});

test('F18 gives a picked day the default time', async () => {
  const { el, all } = await open('F18');
  all('[data-date]')[10]!.click();
  expect(el.value).toMatch(/T09:00$/);
});

test('F21 waits for Apply', async () => {
  const { el, all, choose } = await open('F21');
  await choose('Hours', '10');
  expect(el.value).toBe('2024-03-15T08:00');
  all('[part=apply]')[0]!.click();
  expect(el.value).toBe('2024-03-15T10:00');
});

test('F25 sets the time from a button', async () => {
  const { el } = await open('F25');
  el.parentElement!.querySelector('button')!.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(el.value).toBe('2024-03-15T18:00');
});

test('F10 keeps one list for each unit with the value chosen', async () => {
  const { column } = await open('F10');
  const chosen = (label: string) =>
    column(label).find((b) => b.getAttribute('aria-selected') === 'true')!;
  expect(chosen('Hours').textContent!.trim()).toBe('08');
  expect(chosen('Minutes').textContent!.trim()).toBe('40');
});

test('F23 renames the columns and keeps the native digits', async () => {
  const { el, all, column, input } = await open('F23');
  expect(input().value).toContain('١٨:٠٥');
  el.parentElement!.querySelectorAll('button')[0]!.click();
  await el.updateComplete;
  expect(column('الساعة')).toHaveLength(24);
  expect(all('dialog')[0]!.lang).toBe('ar-EG');
});

test('F24 moves the skipped hour and asks which repeated one', async () => {
  const { el, all, choose } = await open('F24');
  await choose('Hours', '02');
  expect(el.value).toBe('2027-03-28T03:00');
  el.value = '2026-10-25T02:30';
  await el.updateComplete;
  expect(all('[part=offset]')).toHaveLength(2);
});

test('F05 lists milliseconds on the step', async () => {
  const { column, choose, input } = await open('F05');
  expect(input().value).toBe('10:04:05.250');
  expect(column('Milliseconds')).toHaveLength(20);
  await choose('Milliseconds', '300');
  expect(input().value).toBe('10:04:05.300');
});

test('F12 shows the dial with two rings', async () => {
  const { all, el } = await open('F12');
  await vi.waitFor(() => expect(all('[part=dial]')).toHaveLength(1));
  expect(all('.dial .mark')).toHaveLength(24);
  all('.dial .mark')[1]!.dispatchEvent(new MouseEvent('click'));
  await el.updateComplete;
  expect(el.value).toBe('12:00');
});
