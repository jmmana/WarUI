import { afterEach, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

// happy-dom has no ElementInternals: record what the element reports to its form.
const form = vi.hoisted(() => {
  const state = { value: null as unknown, flags: {} as ValidityStateFlags };
  HTMLElement.prototype.attachInternals = () =>
    ({
      setFormValue: (value: unknown) => (state.value = value),
      setValidity: (flags: ValidityStateFlags) => (state.flags = flags),
    }) as unknown as ElementInternals;
  return state;
});

const failures: unknown[] = [];
const record = (event: ErrorEvent): void => {
  failures.push(event.error);
  event.preventDefault();
};

afterEach(() => {
  window.removeEventListener('error', record);
  failures.length = 0;
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

async function mount(
  set: (box: WarComboBox) => void = () => {},
): Promise<WarComboBox> {
  window.addEventListener('error', record);
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.name = 'modelo';
  box.label = 'Modelo';
  box.allowCustom = true;
  set(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

const inputOf = (box: WarComboBox): HTMLInputElement =>
  box.shadowRoot!.querySelector<HTMLInputElement>('[part~=input]')!;

async function typeAndLeave(box: WarComboBox, text: string): Promise<void> {
  const input = inputOf(box);
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await box.updateComplete;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  input.blur();
  box.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  await box.updateComplete;
}

it('reports the typed value to its form without an uncaught error', async () => {
  const box = await mount();
  await typeAndLeave(box, 'gpt-x');
  expect(failures).toEqual([]);
  expect(form.value).toBe('gpt-x');
  expect(form.flags).toEqual({});
});

it('is invalid while required and empty, and shows the message', async () => {
  const box = await mount((b) => (b.required = true));
  expect(form.flags).toEqual({ customError: true });
  // What the browser does when a submit finds an invalid control.
  box.dispatchEvent(new Event('invalid'));
  await box.updateComplete;
  expect(failures).toEqual([]);
  const error = box.shadowRoot!.querySelector('[part~=error]');
  expect(error?.textContent.trim()).toBeTruthy();
});

it('skips a missing optional feature with a warning, never an error', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  setDevMode(true);
  const box = await mount();
  expect(box.errors).toEqual([]);
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('autocomplete-feature-validation.js'),
  );
});

it('loads the validation rules when a custom validator is set', async () => {
  const box = await mount((b) => (b.validators = [() => null]));
  await vi.waitFor(() => expect(box.errors).toEqual([]));
  await typeAndLeave(box, 'x');
  expect(failures).toEqual([]);
});
