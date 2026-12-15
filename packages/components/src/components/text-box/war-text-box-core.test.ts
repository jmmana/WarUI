import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarTextBox } from './war-text-box.js';

const loads = () =>
  Object.fromEntries(
    Object.entries(WarTextBox.features).map(([name, feature]) => [
      name,
      vi.spyOn(feature, 'load'),
    ]),
  );

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('renders and validates the core with no feature loaded', async () => {
  const spies = loads();
  const field = new WarTextBox();
  Object.assign(field, {
    label: 'Name',
    placeholder: 'Your name',
    helperText: 'As on your passport',
    required: true,
    name: 'name',
    minLength: 2,
  });
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  const input = root.querySelector('input')!;
  expect(root.querySelector('label')?.textContent).toContain('Name');
  expect(input.placeholder).toBe('Your name');
  expect(root.querySelector('[part="helper"]')?.textContent).toContain(
    'passport',
  );
  expect(
    root.querySelector('textarea, [part~="counter"], [part~="action"]'),
  ).toBeNull();
  expect(field.validity.valueMissing).toBe(true);
  input.value = 'A';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await field.updateComplete;
  expect(field.value).toBe('A');
  expect(field.validity.tooShort).toBe(true);
  expect(field.length).toBe(1);
  expect(field.rawValue).toBe('A');
  expect(field.maskComplete).toBe(true);
  for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
});

it('loads only the feature whose property is set', async () => {
  const spies = loads();
  const field = new WarTextBox();
  Object.assign(field, { label: 'Bio', counter: 'used', maxLength: 10 });
  document.body.append(field);
  await field.updateComplete;
  expect(
    field.shadowRoot!.querySelector('[part="counter"]')?.textContent?.trim(),
  ).toBe('0 / 10');
  expect(spies['counter']).toHaveBeenCalledOnce();
  for (const [name, spy] of Object.entries(spies))
    if (name !== 'counter') expect(spy).not.toHaveBeenCalled();
});
