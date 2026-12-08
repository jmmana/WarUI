import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
import { collectNumericErrors } from './numeric-form.js';
import { loadNumericTextBox } from './numeric-lazy.js';
import { warTestUtils as t } from './numeric-test-utils.js';
import {
  WarNumericTextBox,
  type WarNumericChangeDetail,
} from './war-numeric-text-box.js';

afterEach(() => document.body.replaceChildren());

it('NUME-A10-F01 works from plain JavaScript', async () => {
  const field = document.createElement(
    'war-numeric-text-box',
  ) as WarNumericTextBox;
  document.body.append(field);
  const seen: (number | null)[] = [];
  field.addEventListener('war-change', (event) =>
    seen.push(event.detail.value),
  );
  await field.updateComplete;
  await t.interact(field, ['41']);
  field.setValue(42);
  expect(seen).toEqual([41, 42]);
});

it('NUME-A10-F06 exposes the native form-control API', async () => {
  const field = await t.mount({ required: true, name: 'qty' });
  const invalid = vi.fn();
  field.addEventListener('invalid', invalid);
  expect(field.checkValidity()).toBe(false);
  expect(invalid).toHaveBeenCalledOnce();
  expect(Number.isNaN(field.valueAsNumber)).toBe(true);
  field.valueAsNumber = 3;
  expect(field.checkValidity()).toBe(true);
  field.setCustomValidity('Not today');
  await field.updateComplete;
  expect(field.reportValidity()).toBe(false);
  expect(field.validationText).toBe('Not today');
  field.setCustomValidity('');
  await field.updateComplete;
  expect(field.validity.customError).toBe(false);
  expect(collectNumericErrors(document.body)).toEqual([]);
});

it('NUME-A10-F08 types the events', async () => {
  const field = await t.mount();
  field.addEventListener('war-change', (event) => {
    expectTypeOf(event.detail).toEqualTypeOf<WarNumericChangeDetail>();
  });
  field.addEventListener('war-cell-move', (event) => {
    expectTypeOf(event.detail.direction).toEqualTypeOf<
      'up' | 'down' | 'next' | 'previous'
    >();
  });
  expect(field.toDefinition()).toBeTypeOf('object');
});

it('NUME-A10-F09 maps between the value and a model', async () => {
  const field = await t.mount({
    value: 12.5,
    adapter: {
      toModel: (value) =>
        value === null ? null : { amount: value, currency: 'USD' },
      fromModel: (model) =>
        (model as { amount: number } | null)?.amount ?? null,
    },
  });
  expect(field.model).toEqual({ amount: 12.5, currency: 'USD' });
  field.model = { amount: 3 };
  expect(field.value).toBe(3);
  field.model = null;
  expect(field.value).toBeNull();
});

it('NUME-A10-F10 registers under another tag', async () => {
  const tag = WarNumericTextBox.registerWithPrefix('shop');
  expect(tag).toBe('shop-numeric-text-box');
  expect(WarNumericTextBox.registerAs(tag)).toBe(tag);
  const copy = document.createElement(tag) as WarNumericTextBox;
  document.body.append(copy);
  await copy.updateComplete;
  expect(copy instanceof WarNumericTextBox).toBe(true);
  expect(copy.shadowRoot?.querySelector('input')).not.toBeNull();
});

it('NUME-A10-F11 loads on demand', async () => {
  const ctor = await loadNumericTextBox();
  expect(ctor).toBe(customElements.get('war-numeric-text-box'));
});

it('NUME-A10-F12 ships framework-neutral test utilities', async () => {
  const field = await t.mount({ min: 0, max: 10 });
  await t.setData(field, 4);
  expect(t.input(field).value).toBe('4');
  await t.interact(field, ['7', { key: 'ArrowUp' }]);
  expect(field.value).toBe(8);
  expect(t.press(field, 'ArrowDown').defaultPrevented).toBe(true);
});
