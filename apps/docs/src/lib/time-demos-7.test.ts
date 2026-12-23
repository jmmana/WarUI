import { afterEach, expect, test } from 'vitest';
import { timeDemos7 } from './time-demos-7.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos7)[0]!));
const clock = (el: { getValue(): unknown }) =>
  String(el.getValue() ?? '').slice(0, 5);

test('every example in this set mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos7)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('TIME-A04-F05 shows the locale separator and parses the others', async () => {
  const x = await open('TIME-A04-F05');
  expect(x.input().replace(/\s/g, '')).toBe('14h30');
  await x.button('Type "09.15"');
  expect(clock(x.el)).toBe('09:15');
  await x.button('Type "9h15"');
  expect(clock(x.el)).toBe('09:15');
});

test('TIME-A04-F08 custom labels and aliases', async () => {
  const x = await open('TIME-A04-F08');
  expect(x.input()).toBe('06:45 p.m.');
  await x.button('Type "07:00 MORNING"');
  expect(clock(x.el)).toBe('07:00');
});

test('TIME-A04-F09 moves the meridiem', async () => {
  const x = await open('TIME-A04-F09');
  await x.button('meridiemPosition = after');
  expect(x.el.meridiemPosition).toBe('after');
  expect(x.all('[part=segment]').length).toBeGreaterThan(2);
});

test('TIME-A04-F11 parses with several formats and keeps the value on error', async () => {
  const x = await open('TIME-A04-F11');
  await x.button('Type "18.15"');
  expect(clock(x.el)).toBe('18:15');
  await x.button('Type "nonsense"');
  expect(clock(x.el)).toBe('18:15');
  expect(x.log()).toContain('invalid');
});

test('TIME-A04-F12 reads other digits only when asked', async () => {
  const x = await open('TIME-A04-F12');
  await x.button('Type "०९:१५ AM"');
  expect(clock(x.el)).toBe('09:15');
  await x.button('Type "٠٩:١٥ AM"');
  expect(clock(x.el)).toBe('09:15');
  await x.button('Toggle parseAnyDigits');
  await x.button('Type "１１:２० AM"'.replace('०', '０'));
  expect(clock(x.el)).toBe('11:20');
});

test('TIME-A04-F13 edit and value formats', async () => {
  const x = await open('TIME-A04-F13');
  expect(x.el.getValue()).toBe('18.45');
  await x.button('Preview edit mode');
  expect(x.input()).toBe('18:45');
  await x.button('Back to display mode');
  expect(x.input()).toBe('06:45 PM');
});

test('TIME-A04-F15 literals', async () => {
  const x = await open('TIME-A04-F15');
  await x.button("format = HH'h'mm");
  expect(x.el.getInputText()).toContain('h');
  expect(x.all('[part=segment]').length).toBe(2);
});

test('TIME-A04-F16 translatable strings', async () => {
  const x = await open('TIME-A04-F16');
  await x.button('Open panel');
  expect(x.$('[part=now-button]').textContent.trim()).toBe('Ahora');
  await x.button('English defaults');
  expect(x.$('[part=now-button]').textContent.trim()).toBe('Now');
});

test('TIME-A04-F17 announcements fill the time params', async () => {
  const x = await open('TIME-A04-F17');
  await x.button('Commit 07:15 AM');
  expect(x.log()).toContain('Hora fijada: 7:15 AM');
});

test('TIME-A04-F18 templated validation messages', async () => {
  const x = await open('TIME-A04-F18');
  await x.button('Type "6:30 PM"');
  expect(x.$('[part=error]').textContent.trim()).toBe(
    'Closes at 05:00 PM; 06:30 PM is too late.',
  );
});

test('TIME-A04-F21 hooks format and parse', async () => {
  const x = await open('TIME-A04-F21');
  expect(x.input()).toBe('Noon');
  await x.button('Type "midnight"');
  expect(clock(x.el)).toBe('00:00');
  expect(x.input()).toBe('Midnight');
  await x.button('Type "bad"');
  expect(x.log()).toContain('invalid');
});

test('TIME-A04-F22 resolves through the registry and reports gaps', async () => {
  const x = await open('TIME-A04-F22');
  await x.button('Open panel');
  expect(x.log()).toContain('missing-translation');
  await x.button('Register xx-demo pack');
  expect(x.$('[part=now-button]').textContent.trim()).toBe('Nöw~~');
  await x.button('Unregister pack');
  expect(x.$('[part=now-button]').textContent.trim()).toBe('Now');
});
