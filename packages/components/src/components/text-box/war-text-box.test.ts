import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarTextBox, WarValidation } from './war-text-box.js';

async function mount(
  properties: Partial<WarTextBox> = {},
  attributes: Record<string, string> = {},
) {
  const field = new WarTextBox();
  for (const [key, value] of Object.entries(attributes))
    field.setAttribute(key, value);
  Object.assign(field, { label: 'Name', ...properties });
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  const input = root.querySelector('input')!;
  const type = async (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await field.updateComplete;
  };
  const events: string[] = [];
  for (const name of ['input', 'value-change', 'change'])
    field.addEventListener(`war-${name}`, (event) =>
      events.push(
        `${name}:${(event as CustomEvent<{ value: string }>).detail.value}`,
      ),
    );
  return { field, root, input, type, events };
}

const blur = (input: HTMLInputElement) =>
  input.dispatchEvent(new FocusEvent('blur'));

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  document.body.replaceChildren();
  WarValidation.setGlobalMessages({});
  vi.restoreAllMocks();
});

it('TEXT-A01-F01 seeds an uncontrolled field once from defaultValue', async () => {
  const { field, input, type } = await mount({ defaultValue: 'Guest' });
  expect(input.value).toBe('Guest');
  field.defaultValue = 'Other';
  await field.updateComplete;
  expect(input.value).toBe('Guest');
  await type('Ada');
  expect(field.value).toBe('Ada');
  expect((await mount()).field.value).toBe('');
});

it('TEXT-A01-F02 reverts rejected edits and stays silent on assignment', async () => {
  const { field, input, type, events } = await mount({ value: 'a' });
  await type('ab');
  expect(events).toEqual(['input:ab', 'value-change:ab']);
  expect(input.value).toBe('a');
  field.addEventListener('war-value-change', (event) => {
    field.value = (
      event as CustomEvent<{ value: string }>
    ).detail.value.toUpperCase();
  });
  await type('ab');
  expect(input.value).toBe('AB');
  events.length = 0;
  field.value = 'z';
  expect(events).toEqual([]);
});

it('TEXT-A01-F04 emits change only when the committed text differs', async () => {
  const { input, type, events } = await mount({ defaultValue: 'a' });
  blur(input);
  await type('ab');
  await type('a');
  blur(input);
  expect(events.filter((e) => e.startsWith('change'))).toEqual([]);
  await type('b');
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  blur(input);
  expect(events.filter((e) => e.startsWith('change'))).toEqual(['change:b']);
});

it('TEXT-A01-F05 reflects supported types and falls back to text', async () => {
  const { field, input } = await mount({
    type: 'email',
    defaultValue: 'a@b.co',
  });
  expect(input.type).toBe('email');
  for (const type of ['url', 'tel', 'search', 'password'] as const) {
    field.type = type;
    await field.updateComplete;
    expect(input.type).toBe(type);
    expect(input.value).toBe('a@b.co');
  }
  field.type = 'color' as 'text';
  await field.updateComplete;
  expect(input.type).toBe('text');
  expect(console.warn).toHaveBeenCalled();
});

it('TEXT-A01-F11 keeps a readonly field focusable and silent', async () => {
  const { field, input, type, events } = await mount({
    readonly: true,
    defaultValue: 'x',
  });
  expect(input.readOnly).toBe(true);
  expect(input.disabled).toBe(false);
  await type('y');
  field.setRangeText('z', 0, 1);
  expect(events).toEqual([]);
  expect(field.value).toBe('x');
});

it('TEXT-A01-F12 disables the input and ignores focus', async () => {
  const { field, input, root } = await mount({ disabled: true });
  expect(input.disabled).toBe(true);
  field.focus();
  expect(root.activeElement).toBeNull();
  field.disabled = false;
  field.formDisabledCallback(true);
  await field.updateComplete;
  expect(input.disabled).toBe(true);
});

it('TEXT-A01-F13 reports valueMissing without showing UI on checkValidity', async () => {
  const { field, input, type } = await mount({ required: true });
  expect(input.required).toBe(true);
  expect(field.validity.valueMissing).toBe(true);
  expect(field.checkValidity()).toBe(false);
  await field.updateComplete;
  expect(input.getAttribute('aria-invalid')).toBeNull();
  await type(' ');
  expect(field.validity.valueMissing).toBe(false);
});

it('TEXT-A01-F15 publishes the value to its form through element internals', async () => {
  const internals = {
    form: null,
    setFormValue: vi.fn(),
    setValidity: vi.fn(),
  };
  // The test DOM has no ElementInternals.
  Object.defineProperty(WarTextBox.prototype, 'attachInternals', {
    configurable: true,
    value: () => internals,
  });
  const { field, type } = await mount({ name: 'nick' });
  expect(field.getAttribute('name')).toBe('nick');
  await type('ada');
  expect(internals.setFormValue).toHaveBeenLastCalledWith('ada');
  field.formResetCallback();
  expect(internals.setFormValue).toHaveBeenLastCalledWith('');
  Reflect.deleteProperty(WarTextBox.prototype, 'attachInternals');
});

it('TEXT-A01-F16 focuses the native input and commits on blur()', async () => {
  const { field, root, input, type, events } = await mount();
  field.focus({ preventScroll: true });
  expect(root.activeElement).toBe(input);
  await type('q');
  field.blur();
  expect(events.at(-1)).toBe('change:q');
});

it('TEXT-A02-F01 pairs a native label with a unique or custom id', async () => {
  const first = await mount();
  const second = await mount();
  expect(first.root.querySelector('label')!.htmlFor).toBe(first.input.id);
  expect(first.input.id).not.toBe(second.input.id);
  first.field.inputId = 'custom';
  await first.field.updateComplete;
  expect(first.input.id).toBe('custom');
  expect(first.root.querySelector('label')!.htmlFor).toBe('custom');
});

it('TEXT-A02-F02 uses the placeholder only as a hint', async () => {
  const { input } = await mount({ label: '', placeholder: 'e.g. Ada' });
  expect(input.placeholder).toBe('e.g. Ada');
  expect(input.getAttribute('aria-label')).toBeNull();
  expect(console.warn).toHaveBeenCalledWith(
    expect.stringContaining('placeholder'),
  );
});

it('TEXT-A02-F03 links helper and external descriptions without dangling ids', async () => {
  const note = document.createElement('p');
  note.id = 'note';
  note.textContent = 'External';
  document.body.append(note);
  const { field, root, input } = await mount(
    { helperText: 'Public name' },
    { 'aria-describedby': 'note' },
  );
  const ids = input.getAttribute('aria-describedby')!.split(' ');
  expect(ids.map((id) => root.getElementById(id)!.textContent.trim())).toEqual([
    'Public name',
    'External',
  ]);
  field.helperText = '';
  field.removeAttribute('aria-describedby');
  await field.updateComplete;
  expect(input.getAttribute('aria-describedby')).toBeNull();
});

it('TEXT-A02-F09 hides the label visually but keeps it', async () => {
  const { root } = await mount({ labelPlacement: 'hidden' });
  const label = root.querySelector('label')!;
  expect(label.className).toBe('hidden');
  expect(label.textContent).toContain('Name');
});

it('TEXT-A04-F02 counts graphemes in block and flag modes', async () => {
  const { field, type } = await mount({ minLength: 2, maxLength: 3 });
  await type('a');
  expect(field.validity.tooShort).toBe(true);
  await type('ab👨‍👩‍👧cd');
  expect(field.value).toBe('ab👨‍👩‍👧');
  field.maxLengthMode = 'flag';
  await type('abcd');
  expect(field.validity.tooLong).toBe(true);
  await type('');
  expect(field.validity.tooShort).toBe(false);
});

it('TEXT-A04-F07 resolves formatter, field, global and locale messages', async () => {
  const { field } = await mount({ required: true });
  expect(field.validationMessage).toBe('Fill in this field.');
  WarValidation.setGlobalMessages({ valueMissing: 'Global {label}' });
  expect(field.validationMessage).toBe('Global Name');
  field.messages = { valueMissing: 'Field' };
  expect(field.validationMessage).toBe('Field');
  field.messageFormatter = () => 'Formatter';
  expect(field.validationMessage).toBe('Formatter');
});

it('TEXT-A08-F01 puts autocomplete on the native input only', async () => {
  const { field, input, root } = await mount();
  expect(input.hasAttribute('autocomplete')).toBe(false);
  field.autocomplete = 'email';
  await field.updateComplete;
  expect(root.querySelector('input')).toBe(input);
  expect(input.getAttribute('autocomplete')).toBe('email');
});

it('TEXT-A08-F04 passes inputmode without filtering', async () => {
  const { field, input, type } = await mount({}, { inputmode: 'numeric' });
  expect(input.getAttribute('inputmode')).toBe('numeric');
  await type('abc');
  expect(field.value).toBe('abc');
});

it('TEXT-A09-F01 keeps generated ids stable across renders', async () => {
  const { field, input } = await mount();
  const id = input.id;
  field.label = 'Renamed';
  await field.updateComplete;
  expect(input.id).toBe(id);
});

it('TEXT-A09-F02 prefers labelledby over aria-label', async () => {
  for (const [id, text] of [
    ['one', 'First'],
    ['two', 'Second'],
  ]) {
    const node = document.createElement('span');
    node.id = id!;
    node.textContent = text ?? null;
    document.body.append(node);
  }
  const { field, input } = await mount(
    {},
    { 'aria-label': 'Plain', 'aria-labelledby': 'two one' },
  );
  expect(input.getAttribute('aria-label')).toBe('Second First');
  field.removeAttribute('aria-labelledby');
  await field.updateComplete;
  expect(input.getAttribute('aria-label')).toBe('Plain');
});

it('TEXT-A09-F05 marks invalid after blur and honours the override', async () => {
  const { field, input, root } = await mount({ required: true });
  const changes = vi.fn();
  field.addEventListener('war-validation-change', changes);
  expect(input.getAttribute('aria-invalid')).toBeNull();
  blur(input);
  await field.updateComplete;
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(
    root.getElementById(input.getAttribute('aria-errormessage')!)!.textContent,
  ).toContain('Fill in this field.');
  field.invalid = false;
  await field.updateComplete;
  expect(input.getAttribute('aria-invalid')).toBeNull();
  expect(changes).toHaveBeenCalledTimes(2);
});

it('TEXT-A11-F07 applies the component theme', async () => {
  const { field } = await mount({ theme: 'dark' });
  expect(field.getAttribute('data-war-theme')).toBe('dark');
  field.theme = 'auto';
  await field.updateComplete;
  expect(field.hasAttribute('data-war-theme')).toBe(false);
});
