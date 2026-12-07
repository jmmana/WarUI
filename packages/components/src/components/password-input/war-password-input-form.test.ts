import { afterEach, expect, it, vi } from 'vitest';
import { WarPasswordInput } from './war-password-input.js';

async function mount(properties: Partial<WarPasswordInput> = {}) {
  const field = new WarPasswordInput();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  return { field, root, input: root.querySelector('input')! };
}

const key = (name: string) =>
  new KeyboardEvent('keydown', { key: name, bubbles: true });

afterEach(() => document.body.replaceChildren());

it('PASS-A02-F04 applies minimum and maximum length', async () => {
  const { field, input } = await mount({ minLength: 4, maxLength: 6 });
  expect(input.getAttribute('minlength')).toBe('4');
  expect(input.getAttribute('maxlength')).toBe('6');
  field.value = 'abc';
  expect(field.checkValidity()).toBe(false);
  field.value = 'abcdefg';
  expect(field.checkValidity()).toBe(false);
  field.value = 'abcd';
  expect(field.checkValidity()).toBe(true);
});

it('PASS-A03-F03 keeps a native password field with name and autocomplete for managers', async () => {
  const { input } = await mount({
    name: 'secret',
    autocomplete: 'new-password',
  });
  expect(input.type).toBe('password');
  expect(input.name).toBe('secret');
  expect(input.autocomplete).toBe('new-password');
});

it('PASS-A04-F01 reports required and validity states', async () => {
  const { field, input } = await mount({ required: true });
  expect(input.required).toBe(true);
  expect(field.validationMessage).toBe('Enter a password');
  expect(field.reportValidity()).toBe(false);
  field.value = 'filled';
  expect(field.reportValidity()).toBe(true);
});

it('PASS-A04-F03 links error and helper messages to the field', async () => {
  const { input, root } = await mount({ hint: 'Use a phrase', error: 'Wrong' });
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(input.getAttribute('aria-describedby')).toBe('error hint');
  expect(root.querySelector('[role=alert]')?.textContent).toBe('Wrong');
});

it('PASS-A04-F04 requests form submission on Enter', async () => {
  const requestSubmit = vi.fn();
  const original = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'attachInternals',
  );
  Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
    configurable: true,
    value: () => ({ form: { requestSubmit } }),
  });
  const { input } = await mount();
  input.dispatchEvent(key('Enter'));
  if (original)
    Object.defineProperty(HTMLElement.prototype, 'attachInternals', original);
  else Reflect.deleteProperty(HTMLElement.prototype, 'attachInternals');
  expect(requestSubmit).toHaveBeenCalledOnce();
});

it('PASS-A05-F01 exposes a visible or explicit accessible name', async () => {
  const labelled = await mount({ label: 'Passphrase' });
  expect(labelled.root.querySelector('label')?.textContent?.trim()).toBe(
    'Passphrase',
  );
  const named = await mount({ accessibleName: 'Admin password' });
  expect(named.input.getAttribute('aria-label')).toBe('Admin password');
});

it('PASS-A05-F02 maps Alt shortcut to reveal and Escape to hide', async () => {
  const { field, input } = await mount({ revealShortcut: 'r' });
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'r', altKey: true, cancelable: true }),
  );
  expect(field.visible).toBe(true);
  input.dispatchEvent(key('Escape'));
  expect(field.visible).toBe(false);
});

it('PASS-A05-F03 delegates focus and returns it to the field', async () => {
  const { field, input, root } = await mount({ clearable: true });
  field.value = 'x';
  await field.updateComplete;
  expect(WarPasswordInput.shadowRootOptions.delegatesFocus).toBe(true);
  root.querySelector<HTMLButtonElement>('[part=clear-button]')!.click();
  expect(root.activeElement).toBe(input);
});

it('PASS-A06-F02 styles only through theme tokens', () => {
  const css = WarPasswordInput.styles.map(String).join('');
  expect(css).toContain('var(--war-color-surface');
  expect(css).toContain('var(--war-color-danger');
});

it('PASS-A06-F05 exposes styling parts', async () => {
  const { root } = await mount({
    revealable: true,
    hint: 'h',
    error: 'e',
  });
  for (const part of [
    'label',
    'input',
    'visibility-button',
    'hint',
    'error',
    'caps-lock-warning',
  ])
    expect(root.querySelector(`[part=${part}]`)).not.toBeNull();
});
