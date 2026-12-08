import { afterEach, expect, it, vi } from 'vitest';
import { WarNumericTextBox } from './war-numeric-text-box.js';

async function mount(properties: Partial<WarNumericTextBox> = {}) {
  const field = new WarNumericTextBox();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  const changed = vi.fn<(value: number | null) => void>();
  field.addEventListener('war-change', (event) =>
    changed((event as CustomEvent<{ value: number | null }>).detail.value),
  );
  const type = (text: string) => {
    input.value = text;
    input.dispatchEvent(new InputEvent('input'));
  };
  const press = (key: string) =>
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key, cancelable: true }),
    );
  return { field, input, changed, type, press };
}

afterEach(() => document.body.replaceChildren());

it('NUME-A01-F01 binds a typed numeric value', async () => {
  const { field, input, type, press, changed } = await mount({ value: 4 });
  expect(input.value).toBe('4');
  type('12,5');
  press('Enter');
  expect(field.value).toBe(12.5);
  expect(changed).toHaveBeenCalledWith(12.5);
});

it('NUME-A01-F02 clamps to minimum and maximum', async () => {
  const { field, type, press } = await mount({ min: 1, max: 10 });
  type('99');
  press('Enter');
  expect(field.value).toBe(10);
  type('-3');
  press('Enter');
  expect(field.value).toBe(1);
});

it('NUME-A01-F03 steps without floating point drift', async () => {
  const { field } = await mount({ value: 0.2, step: 0.1 });
  field.stepBy(1);
  expect(field.value).toBe(0.3);
});

it('NUME-A01-F05 rounds in integer mode', async () => {
  const { field, input, type, press } = await mount({ integer: true });
  type('2.6');
  press('Enter');
  expect(field.value).toBe(3);
  expect(input.getAttribute('inputmode')).toBe('numeric');
});

it('NUME-A01-F08 distinguishes null, zero and empty', async () => {
  const { field, input, type, press } = await mount({ value: 0 });
  expect(input.value).toBe('0');
  type('');
  press('Enter');
  expect(field.value).toBeNull();
  await field.updateComplete;
  expect(input.hasAttribute('aria-valuenow')).toBe(false);
});

it('NUME-A03-F02 commits on blur and Enter, not while typing', async () => {
  const { field, input, type, changed } = await mount({ value: 1 });
  type('7');
  expect(field.value).toBe(1);
  input.dispatchEvent(new FocusEvent('blur'));
  expect(field.value).toBe(7);
  type('abc');
  input.dispatchEvent(new FocusEvent('blur'));
  await field.updateComplete;
  expect(input.value).toBe('7');
  expect(changed).toHaveBeenCalledTimes(1);
});

it('NUME-A03-F05 steps with arrow and page keys', async () => {
  const { field, press } = await mount({ value: 5 });
  press('ArrowUp');
  press('PageUp');
  expect(field.value).toBe(16);
  press('ArrowDown');
  press('PageDown');
  expect(field.value).toBe(5);
});

it('NUME-A03-F06 blocks editing when read-only, disabled or plaintext', async () => {
  for (const mode of ['readonly', 'disabled', 'plaintext'] as const) {
    const { field, input, press } = await mount({ value: 5, [mode]: true });
    press('ArrowUp');
    expect(field.value).toBe(5);
    expect(input.disabled || input.readOnly).toBe(true);
  }
});

it('NUME-A07-F01 is a named spin button', async () => {
  const { input } = await mount({
    accessibleName: 'Quantity',
    description: 'Units',
    min: 0,
    max: 9,
    value: 2,
  });
  expect(input.getAttribute('role')).toBe('spinbutton');
  expect(input.getAttribute('aria-label')).toBe('Quantity');
  expect(input.getAttribute('aria-describedby')).toBe('description');
  expect(input.getAttribute('aria-valuenow')).toBe('2');
});

it('NUME-A07-F02 maps Home, End and Escape', async () => {
  const { field, input, type, press } = await mount({
    min: 2,
    max: 8,
    value: 5,
  });
  press('Home');
  expect(field.value).toBe(2);
  press('End');
  expect(field.value).toBe(8);
  type('3');
  press('Escape');
  await field.updateComplete;
  expect(input.value).toBe('8');
});

it('NUME-A08-F02 styles only through theme tokens', () => {
  const css = WarNumericTextBox.styles.map(String).join('');
  expect(css).toContain('var(--war-color-surface');
  expect(css).toContain('var(--war-color-border');
});

it('takes part in native forms by name', async () => {
  const proto = HTMLElement.prototype;
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below
  const original = proto.attachInternals;
  const setFormValue = vi.fn();
  proto.attachInternals = () => ({ setFormValue }) as never;
  try {
    const { field, type, press } = await mount({ name: 'qty', value: 4 });
    expect(field.getAttribute('name')).toBe('qty');
    expect(setFormValue).toHaveBeenLastCalledWith('4');
    type('7');
    press('Enter');
    expect(setFormValue).toHaveBeenLastCalledWith('7');
    field.formResetCallback();
    await field.updateComplete;
    expect(setFormValue).toHaveBeenLastCalledWith('4');
  } finally {
    proto.attachInternals = original;
  }
});
