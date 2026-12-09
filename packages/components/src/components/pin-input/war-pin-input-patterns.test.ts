import { afterEach, expect, test } from 'vitest';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string>): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const cells = (el: WarPinInput): number =>
  el.shadowRoot?.querySelectorAll('[part=cell]').length ?? 0;

afterEach(() => document.body.replaceChildren());

test('patterns apply presets and explicit attributes win', async () => {
  expect(cells(await make({ pattern: 'pin' }))).toBe(4);
  const key = await make({ pattern: 'key', value: 'abcd' });
  expect(cells(key)).toBe(16);
  expect(key.value).toBe('ABCD');
  expect(key.shadowRoot?.querySelectorAll('[part=separator]').length).toBe(3);
  expect(cells(await make({ pattern: 'otp', length: '8' }))).toBe(8);
});

test('default value, setValue and events', async () => {
  const el = await make({ 'default-value': '123' });
  expect(el.value).toBe('123');
  const seen: string[] = [];
  el.addEventListener('war-input', (event) =>
    seen.push((event as CustomEvent<{ value: string }>).detail.value),
  );
  el.addEventListener('war-interaction', (event) =>
    seen.push((event as CustomEvent<{ action: string }>).detail.action),
  );
  el.setValue('45');
  expect(el.value).toBe('45');
  el.clear();
  expect(seen).toContain('clear');
  el.value = '99';
  el.formResetCallback();
  expect(el.value).toBe('123');
});

test('alternative button emits', async () => {
  const el = await make({ alternative: 'Passkey' });
  let hit = false;
  el.addEventListener('war-alternative', () => (hit = true));
  el.shadowRoot
    ?.querySelector<HTMLButtonElement>('[part=alternative]')
    ?.click();
  expect(hit).toBe(true);
});
