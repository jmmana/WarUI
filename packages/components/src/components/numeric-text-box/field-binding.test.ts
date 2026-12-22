/** The field text and inline size, bound without the live and styleMap directives. */
import { afterEach, expect, it } from 'vitest';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(properties: Partial<WarNumericTextBox>) {
  const field = new WarNumericTextBox();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  return { field, input: field.shadowRoot!.querySelector('input')! };
}

it('puts the text back in a field changed outside a render', async () => {
  const { field, input } = await mount({ value: 4 });
  input.value = 'junk';
  field.requestUpdate();
  await field.updateComplete;
  expect(input.value).toBe('4');
});

it('keeps typed text and caret while the draft renders', async () => {
  const { field, input } = await mount({ value: 1234 });
  input.value = '12934';
  input.setSelectionRange(3, 3);
  input.dispatchEvent(new InputEvent('input'));
  await field.updateComplete;
  expect(input.value).toBe('12934');
  expect(input.selectionStart).toBe(3);
});

it('applies and removes the inline size', async () => {
  const { field, input } = await mount({ digits: 6 });
  expect(input.style.getPropertyValue('inline-size')).toContain('6ch');
  field.digits = 0;
  await field.updateComplete;
  expect(input.style.getPropertyValue('inline-size')).toBe('');
});
