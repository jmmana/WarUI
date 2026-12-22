/** Calls made right after creation give the same result as when the code was not lazy. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarNumericTextBox } from './war-numeric-text-box.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

function create(props: Partial<WarNumericTextBox>) {
  const field = new WarNumericTextBox();
  Object.assign(field, props);
  document.body.append(field);
  return field;
}

it('runs the async validator for a value set before its code loads', async () => {
  const field = create({ debounce: 0, asyncValidator: () => Promise.resolve('Taken.') });
  field.setValue(7);
  await field.updateComplete;
  await vi.waitFor(() => expect(field.validationText).toBe('Taken.'));
  expect(field.pending).toBe(false);
});

it('pushes a value set at creation to the paired input', async () => {
  const slider = document.body.appendChild(document.createElement('input'));
  slider.id = 'slide';
  const field = create({ pairWith: 'slide' });
  field.setValue(15);
  await field.updateComplete;
  expect(slider.value).toBe('15');
});

it('checks a linked field right after the first update', async () => {
  const other = create({ value: 10 });
  other.id = 'low';
  const field = create({ link: 'low', dependsOn: 'gt', value: 5 });
  await field.updateComplete;
  expect(field.errors).toHaveLength(1);
});

it('computes a formula from fields present at creation', async () => {
  const qty = create({ value: 4 });
  qty.id = 'qty';
  const total = create({ formula: 'qty * 2', linkedFields: 'qty' });
  await total.updateComplete;
  await total.featuresReady;
  await vi.waitFor(() => expect(total.value).toBe(8));
});

it('offers suggestions and the converted value on the first render', async () => {
  const field = create({
    suggestions: '5, 10',
    value: 100,
    format: 'currency',
    currency: 'USD',
    convertTo: 'EUR',
    rates: { USD: 1, EUR: 0.9 },
    locale: 'en-US',
  });
  await field.updateComplete;
  expect(field.shadowRoot!.querySelectorAll('datalist option')).toHaveLength(2);
  expect(field.shadowRoot!.querySelector('.converted')?.textContent).toContain('€90.00');
});
