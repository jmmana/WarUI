/** Built-in texts of the numeric field, in English and Spanish. */
import { afterEach, expect, it } from 'vitest';
import './locales/es.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(properties: Partial<WarNumericTextBox>, lang = '') {
  const field = new WarNumericTextBox();
  if (lang) field.lang = lang;
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  return field;
}

it('keeps the English texts without a language', async () => {
  const field = await mount({ required: true, min: 2, max: 9, label: 'Price' });
  expect(field.validationText).toBe('A value is required.');
  expect(field.describe()).toBe('Price: empty, minimum 2, maximum 9');
});

it('speaks Spanish through lang or locale', async () => {
  const field = await mount({ showSpinners: true, clearable: true, value: 1 }, 'es');
  const labels = [...field.shadowRoot!.querySelectorAll('button')].map((button) =>
    button.getAttribute('aria-label'),
  );
  expect(labels).toEqual(expect.arrayContaining(['Aumentar', 'Disminuir', 'Borrar']));
  const other = await mount({ required: true, locale: 'es-CO' });
  expect(other.validationText).toBe('El valor es obligatorio.');
});

it('words the linked-field rule in Spanish', async () => {
  const low = await mount({ value: 10, label: 'Base' });
  low.id = 'base';
  const field = await mount({ link: 'base', dependsOn: 'gte', value: 5 }, 'es');
  await field.updateComplete;
  expect(field.errors[0]?.message).toBe('Debe ser mayor o igual que Base.');
});

it('lets the messages property win over the built-in text', async () => {
  const field = await mount({ required: true, messages: { required: 'Falta' } }, 'es');
  expect(field.validationText).toBe('Falta');
});
