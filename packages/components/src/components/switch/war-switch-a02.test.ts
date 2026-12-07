import { afterEach, expect, test } from 'vitest';
import { WarSwitch } from './war-switch.js';

afterEach(() => document.body.replaceChildren());

async function make(props: Partial<WarSwitch> = {}): Promise<{ el: WarSwitch; button: HTMLButtonElement }> {
  const el = new WarSwitch();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return { el, button: el.shadowRoot!.querySelector('button')! };
}
const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));

test('debounce ignores a fast second click', async () => {
  const { el, button } = await make({ debounce: 200 });
  button.click();
  await wait();
  button.click();
  await wait();
  expect(el.checked).toBe(true);
});

test('lock ignores clicks inside the lock window', async () => {
  const { el, button } = await make({ lock: 100 });
  button.click();
  await wait();
  button.click();
  await wait();
  expect(el.checked).toBe(true);
  await wait(120);
  button.click();
  await wait();
  expect(el.checked).toBe(false);
});

test('beforechange can be canceled and beforeChange hook can reject', async () => {
  const { el, button } = await make();
  el.addEventListener('war-beforechange', (e) => e.preventDefault(), { once: true });
  button.click();
  await wait();
  expect(el.checked).toBe(false);
  el.beforeChange = () => Promise.resolve(false);
  button.click();
  await wait();
  expect(el.checked).toBe(false);
  el.beforeChange = () => Promise.resolve(true);
  button.click();
  await wait();
  expect(el.checked).toBe(true);
});

test('keymap arrows set state and shortcut toggles', async () => {
  const { el, button } = await make({ keymap: 'space,arrows', shortcut: 'alt+s' });
  button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
  await wait();
  expect(el.checked).toBe(true);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', altKey: true, cancelable: true }));
  await wait();
  expect(el.checked).toBe(false);
});

test('enter can be disabled and haptics emits feedback', async () => {
  const { el, button } = await make({ enterToggles: false, haptics: true });
  const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  button.dispatchEvent(enter);
  expect(enter.defaultPrevented).toBe(true);
  let fed = 0;
  el.addEventListener('war-feedback', () => (fed += 1));
  button.click();
  await wait();
  expect(fed).toBe(1);
});
