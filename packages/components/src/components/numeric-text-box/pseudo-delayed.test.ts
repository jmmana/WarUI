/** The pseudo-locale code arrives late: texts stay plain, then render again. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarNumericTextBox } from './war-numeric-text-box.js';

const gate = vi.hoisted(() => {
  let open = () => {};
  const wait = new Promise<void>((resolve) => (open = resolve));
  return { open: () => open(), wait };
});

vi.mock('./features/pseudo-locale.js', async (importOriginal) => {
  await gate.wait;
  // The feature runtime reads every optional hook of a module.
  return { ...(await importOriginal<object>()), styles: undefined, createController: undefined };
});

afterEach(() => document.body.replaceChildren());

it('keeps typed text while the code loads, then accents the messages', async () => {
  const field = new WarNumericTextBox();
  Object.assign(field, { pseudoLocale: true, required: true });
  document.body.append(field);
  await Promise.resolve();
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = '7';
  input.dispatchEvent(new InputEvent('input'));
  expect(input.value).toBe('7');
  gate.open();
  await field.updateComplete;
  expect(input.value).toBe('7');
  expect(field.validationText.startsWith('[')).toBe(true);
});
