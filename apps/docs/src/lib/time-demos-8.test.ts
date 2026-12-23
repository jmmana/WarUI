import { afterEach, expect, test } from 'vitest';
import { timeDemos8 } from './time-demos-8.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos8)[0]!));
const column = (x: Awaited<ReturnType<typeof open>>, name: string) =>
  x.all(`[aria-label=${name}] [role=option]`);
const off = (x: Awaited<ReturnType<typeof open>>, name: string) =>
  column(x, name)
    .filter((o) => o.hasAttribute('disabled'))
    .map((o) => o.textContent.trim());

test('every example in this set mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos8)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('TIME-A05-F05 disables the listed hours', async () => {
  const x = await open('TIME-A05-F05');
  expect(off(x, 'Hours')).toEqual(['03', '12']);
});

test('TIME-A05-F06 keeps a disabled minute in the list', async () => {
  const x = await open('TIME-A05-F06');
  expect(off(x, 'Minutes')).toEqual(['30']);
  expect(column(x, 'Minutes')).toHaveLength(6);
});

test('TIME-A05-F09 presets resolve and can be overridden', async () => {
  const x = await open('TIME-A05-F09');
  expect(off(x, 'Hours')).toContain('08');
  await x.button('Override: maxTime = 15:00');
  expect(off(x, 'Hours')).toContain('16');
  await x.button('constraintPreset = night-shift');
  expect(x.el.constraintPreset).toBe('night-shift');
});

test('TIME-A05-F10 overnight window', async () => {
  const x = await open('TIME-A05-F10');
  expect(off(x, 'Hours')).toContain('12');
  expect(off(x, 'Hours')).not.toContain('23');
  await x.button('overnightListOrder = from-min');
  expect(column(x, 'Hours')[0]?.textContent.trim()).toBe('22');
});

test('TIME-A05-F13 lists custom errors', async () => {
  const x = await open('TIME-A05-F13');
  expect(x.note('Errors')).toContain('Not on the hour');
  expect(x.el.getErrors()).toHaveLength(2);
  await x.button('Toggle stopOnFirstError');
  expect(x.el.getErrors()).toHaveLength(1);
});

test('TIME-A05-F14 checks the time asynchronously', async () => {
  const x = await open('TIME-A05-F14');
  expect(typeof x.el.asyncTimeValidator).toBe('function');
  expect(x.el.asyncDebounce).toBe(150);
});

test('TIME-A05-F19 links an end picker to a start picker', async () => {
  const x = await open('TIME-A05-F19');
  const end = x.target.querySelectorAll('war-date-time-picker')[1]!;
  const disabledHours = () =>
    [...end.shadowRoot!.querySelectorAll('[aria-label=Hours] [role=option]')]
      .filter((o) => o.hasAttribute('disabled'))
      .map((o) => o.textContent.trim());
  await x.button('Start = 16:00');
  await (end as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  expect(disabledHours()).toContain('16');
  expect(
    (end as unknown as { getErrors(): unknown[] }).getErrors(),
  ).toHaveLength(1);
});

test('TIME-A05-F20 relative bounds follow the clock', async () => {
  const x = await open('TIME-A05-F20');
  expect(off(x, 'Hours')).toContain('09');
  await x.button('Advance 120 min');
  expect(x.log()).toContain('time-elapsed');
});

test('TIME-A05-F21 hides disabled options', async () => {
  const x = await open('TIME-A05-F21');
  await x.button('disabledOptionMode = hide');
  expect(column(x, 'Hours').length).toBeLessThan(9);
  await x.button('Disable every hour');
  expect(x.$('[part=empty]').textContent.trim()).toBe('Fully booked');
});
