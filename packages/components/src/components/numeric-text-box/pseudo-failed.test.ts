/** The pseudo-locale code cannot load: the field keeps its plain texts and works. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarNumericTextBox } from './war-numeric-text-box.js';

vi.mock('./features/pseudo-locale.js', () => {
  throw new Error('offline');
});

afterEach(() => document.body.replaceChildren());

it('keeps plain messages and accepts values', async () => {
  const field = new WarNumericTextBox();
  Object.assign(field, { pseudoLocale: true, required: true });
  document.body.append(field);
  await field.updateComplete;
  expect(field.validationText).toBe('A value is required.');
  field.setValue(3);
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('input')!.value).toBe('3');
});
