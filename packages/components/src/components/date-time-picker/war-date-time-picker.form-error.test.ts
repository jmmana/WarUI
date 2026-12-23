import { afterEach, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => document.body.replaceChildren());

it('shows the message of a form, while errorMessage alone does not mark it invalid', async () => {
  const element = new WarDateTimePicker();
  element.errorMessage = 'Enter a valid date';
  document.body.append(element);
  const error = () =>
    element.shadowRoot!.querySelector('[part=error]')?.textContent.trim();
  await element.updateComplete;
  expect(error()).toBeUndefined();
  element.setFormError('From the form');
  await element.updateComplete;
  expect(error()).toBe('From the form');
  element.setFormError('');
  await element.updateComplete;
  expect(error()).toBeUndefined();
});
