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

const commit = (h: Awaited<ReturnType<typeof mount>>, text: string) => {
  h.type(text);
  h.press('Enter');
};

it('NUME-A01-F04 rounds to decimals with a rounding mode', async () => {
  const h = await mount({ decimals: 2, roundingMode: 'floor' });
  commit(h, '1.239');
  expect(h.field.value).toBe(1.23);
});

it('NUME-A01-F07 uses the default value and resets to it', async () => {
  const h = await mount({ defaultValue: 5 });
  expect(h.field.value).toBe(5);
  h.field.stepBy(1);
  h.field.reset();
  expect(h.field.value).toBe(5);
});

it('NUME-A01-F09 snaps to allowed values', async () => {
  const h = await mount({ allowedValues: [0, 25, 50, 100] });
  commit(h, '40');
  expect(h.field.value).toBe(50);
});

it('NUME-A01-F11 steps with the wheel when enabled', async () => {
  const h = await mount({ wheel: true, value: 5 });
  h.input.dispatchEvent(new FocusEvent('focus'));
  h.input.dispatchEvent(
    new WheelEvent('wheel', { deltaY: -1, cancelable: true }),
  );
  expect(h.field.value).toBe(6);
});

it('NUME-A01-F12 shows spin buttons that step', async () => {
  const h = await mount({ showSpinners: true, value: 5 });
  const buttons = h.field.shadowRoot!.querySelectorAll('button');
  buttons[1]!.click();
  expect(h.field.value).toBe(6);
  buttons[0]!.click();
  buttons[0]!.click();
  expect(h.field.value).toBe(4);
});

it('NUME-A02-F01 parses with the locale', async () => {
  const h = await mount({ locale: 'fr-FR' });
  expect(h.field.parse('1 234,5')).toBe(1234.5);
  const de = await mount({ locale: 'de-DE' });
  expect(de.field.parse('1.234,5')).toBe(1234.5);
  expect(de.field.parse('abc')).toBeNull();
});

it('NUME-A02-F02 shows a formatted value only when not focused', async () => {
  const h = await mount({
    format: 'decimal',
    locale: 'en-US',
    value: 1234567.5,
  });
  expect(h.input.value).toBe('1,234,567.5');
  h.input.dispatchEvent(new FocusEvent('focus'));
  await h.field.updateComplete;
  expect(h.input.value).toBe('1234567.5');
});

it('NUME-A02-F03 formats currency', async () => {
  const h = await mount({
    format: 'currency',
    currency: 'EUR',
    locale: 'de-DE',
    value: 1234.5,
  });
  expect(h.input.value).toContain('1.234,50');
  expect(h.input.value).toContain('€');
});

it('NUME-A02-F04 handles percent as a fraction', async () => {
  const h = await mount({ format: 'percent', locale: 'en-US', value: 0.25 });
  expect(h.input.value).toBe('25%');
  commit(h, '50');
  expect(h.field.value).toBe(0.5);
});

it('NUME-A02-F05 formats units', async () => {
  const h = await mount({
    format: 'unit',
    unit: 'kilometer',
    unitDisplay: 'long',
    locale: 'en-US',
    value: 42,
  });
  expect(h.input.value).toBe('42 kilometers');
});

it('NUME-A02-F06 adds prefix and suffix and parses them back', async () => {
  const h = await mount({ suffix: ' kg', value: 70 });
  expect(h.input.value).toBe('70 kg');
  expect(h.field.parse('80 kg')).toBe(80);
});

it('NUME-A02-F07 uses compact notation', async () => {
  const h = await mount({
    notation: 'compact',
    locale: 'en-US',
    value: 1500000,
  });
  expect(h.input.value).toBe('1.5M');
});

it('NUME-A02-F10 drops the sign when negatives are not allowed', async () => {
  const h = await mount({ allowNegative: false });
  commit(h, '-4');
  expect(h.field.value).toBe(4);
});

it('NUME-A02-F11 parses non-Latin numerals', async () => {
  const h = await mount({ locale: 'ar', numberingSystem: 'arab', value: 1234 });
  expect(h.input.value).toContain('١');
  expect(h.field.parse('١٢')).toBe(12);
});

it('NUME-A02-F12 supports custom parser and formatter', async () => {
  const h = await mount({
    parser: (t) => (Number.isNaN(parseInt(t, 16)) ? null : parseInt(t, 16)),
    formatter: (v) => v.toString(16),
    value: 255,
  });
  expect(h.input.value).toBe('ff');
  commit(h, '10');
  expect(h.field.value).toBe(16);
});

it('NUME-A03-F01 blocks invalid keys and announces them', async () => {
  const h = await mount({ filterKeys: true });
  const letter = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
  h.input.dispatchEvent(letter);
  expect(letter.defaultPrevented).toBe(true);
  const digit = new KeyboardEvent('keydown', { key: '5', cancelable: true });
  h.input.dispatchEvent(digit);
  expect(digit.defaultPrevented).toBe(false);
  await h.field.updateComplete;
  expect(
    h.field.shadowRoot!.querySelector('[role=status]')!.textContent,
  ).toContain('a');
});

it('NUME-A03-F03 updates live while typing, debounced', async () => {
  vi.useFakeTimers();
  const h = await mount({ liveUpdate: true, debounce: 100 });
  h.type('42');
  expect(h.field.value).toBeNull();
  vi.advanceTimersByTime(100);
  expect(h.field.value).toBe(42);
  await h.field.updateComplete;
  expect(h.input.value).toBe('42');
  vi.useRealTimers();
});

it('NUME-A03-F04 selects the text on focus', async () => {
  vi.useFakeTimers();
  const h = await mount({ selectOnFocus: true, value: 12345 });
  const select = vi.spyOn(h.input, 'select');
  h.input.dispatchEvent(new FocusEvent('focus'));
  vi.advanceTimersByTime(1);
  expect(select).toHaveBeenCalled();
  vi.useRealTimers();
});

it('NUME-A03-F07 clears with the clear button', async () => {
  const h = await mount({ clearable: true, value: 3 });
  h.field.shadowRoot!.querySelector<HTMLButtonElement>('[part=clear]')!.click();
  expect(h.field.value).toBeNull();
});

it('NUME-A03-F10 expands k and m shortcuts', async () => {
  const h = await mount({ shortcuts: true });
  commit(h, '2k');
  expect(h.field.value).toBe(2000);
  commit(h, '1.5m');
  expect(h.field.value).toBe(1500000);
});

it('NUME-A03-F11 undoes and redoes edits', async () => {
  const h = await mount({ value: 1 });
  commit(h, '5');
  h.input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true }),
  );
  expect(h.field.value).toBe(1);
  h.input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'y', ctrlKey: true, cancelable: true }),
  );
  expect(h.field.value).toBe(5);
});

it('NUME-A03-F12 sets mobile keyboard hints', async () => {
  const h = await mount({ inputMode: 'decimal', enterKeyHint: 'done' });
  expect(h.input.getAttribute('inputmode')).toBe('decimal');
  expect(h.input.getAttribute('enterkeyhint')).toBe('done');
});

it('NUME-A04-F01 validates required and range without clamping', async () => {
  const h = await mount({ required: true, min: 1, max: 10, clamp: false });
  expect(h.field.validate()).toBe(false);
  commit(h, '20');
  expect(h.field.value).toBe(20);
  expect(h.field.validity.rangeOverflow).toBe(true);
  await h.field.updateComplete;
  expect(h.field.invalid).toBe(true);
  commit(h, '5');
  expect(h.field.validate()).toBe(true);
});

it('NUME-A04-F02 runs custom validators', async () => {
  const h = await mount({
    validators: [(v) => (v !== null && v % 2 ? 'even' : null)],
    value: 3,
  });
  expect(h.field.validate()).toBe(false);
  expect(h.field.validationText).toBe('even');
});

it('NUME-A04-F03 warns past soft limits without invalidating', async () => {
  const h = await mount({ warnAbove: 50, value: 80 });
  await h.field.updateComplete;
  expect(h.field.warning).toBe(true);
  expect(h.field.invalid).toBe(false);
});

it('NUME-A04-F04 shows hint and error messages', async () => {
  const h = await mount({ hint: 'Help' });
  const note = () =>
    h.field.shadowRoot!.querySelector('#description')!.textContent?.trim();
  expect(note()).toBe('Help');
  h.field.error = 'Bad';
  await h.field.updateComplete;
  expect(note()).toBe('Bad');
});

it('NUME-A04-F09 shows a placeholder', async () => {
  const h = await mount({ placeholder: 'e.g. 1' });
  expect(h.input.placeholder).toBe('e.g. 1');
});

it('NUME-A04-F10 tracks dirty and touched', async () => {
  const h = await mount({ value: 1 });
  expect(h.field.dirty).toBe(false);
  commit(h, '2');
  h.input.dispatchEvent(new FocusEvent('blur'));
  await h.field.updateComplete;
  expect(h.field.dirty).toBe(true);
  expect(h.field.touched).toBe(true);
});

it('NUME-A04-F11 announces corrections', async () => {
  const h = await mount({ max: 10 });
  commit(h, '99');
  await h.field.updateComplete;
  expect(
    h.field.shadowRoot!.querySelector('[role=status]')!.textContent,
  ).toContain('10');
});

it('NUME-A05-F03 emits input, change and commit events', async () => {
  const h = await mount();
  const seen: string[] = [];
  for (const name of ['war-input', 'war-change', 'war-commit'])
    h.field.addEventListener(name, () => seen.push(name));
  commit(h, '7');
  expect(seen).toEqual(['war-input', 'war-change', 'war-commit']);
});

it('NUME-A05-F04 exposes a programmatic API', async () => {
  const h = await mount({ min: 0, max: 10 });
  h.field.setValue(50);
  expect(h.field.value).toBe(10);
  h.field.clear();
  expect(h.field.value).toBeNull();
});

it('NUME-A06-F01 reflects size', async () => {
  const h = await mount({ size: 'lg' });
  await h.field.updateComplete;
  expect(h.field.getAttribute('size')).toBe('lg');
});

it('NUME-A06-F03 reflects alignment and tabular digits', async () => {
  const h = await mount({ align: 'end', tabularNums: true });
  await h.field.updateComplete;
  expect(h.field.getAttribute('align')).toBe('end');
  expect(h.field.hasAttribute('tabular-nums')).toBe(true);
});

it('NUME-A07-F03 focus() reaches the native field', async () => {
  const h = await mount();
  h.field.focus();
  expect(h.field.shadowRoot!.activeElement).toBe(h.input);
});

it('NUME-A09-F02 translates messages', async () => {
  const h = await mount({
    required: true,
    messages: { required: 'Falta valor.' },
  });
  expect(h.field.validationText).toBe('Falta valor.');
});

it('NUME-A09-F08 re-renders when the locale changes', async () => {
  const h = await mount({ locale: 'en-US', format: 'decimal', value: 1234.5 });
  expect(h.input.value).toBe('1,234.5');
  h.field.locale = 'de-DE';
  await h.field.updateComplete;
  expect(h.input.value).toBe('1.234,5');
});
