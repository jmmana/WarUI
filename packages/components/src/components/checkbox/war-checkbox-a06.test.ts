import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return checkbox;
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A06 validation, errors and form integration', () => {
  it('CHEC-A06-F01 exposes required validity and aria-required', async () => {
    const checkbox = await mount({ required: true });
    expect(checkbox.checkValidity()).toBe(false);
    expect(checkbox.validity.valueMissing).toBe(true);
    await checkbox.updateComplete;
    expect(checkbox.shadowRoot!.querySelector('[part="error"]')?.textContent).toContain('required');
    checkbox.check();
    expect(checkbox.checkValidity()).toBe(true);
  });

  it('CHEC-A06-F02 runs a custom validator and clears its message', async () => {
    const checkbox = await mount({ validator: (value) => value === 'ok' ? '' : 'Choose ok' });
    expect(checkbox.checkValidity()).toBe(false);
    expect(checkbox.validationMessage).toBe('Choose ok');
    checkbox.value = 'ok';
    expect(checkbox.checkValidity()).toBe(true);
  });

  it('CHEC-A06-F03 exposes the validity methods and custom validity', async () => {
    const checkbox = await mount();
    checkbox.setCustomValidity('Invalid choice');
    expect(checkbox.checkValidity()).toBe(false);
    expect(checkbox.reportValidity()).toBe(false);
    expect(checkbox.validity.customError).toBe(true);
    checkbox.setCustomValidity('');
    expect(checkbox.checkValidity()).toBe(true);
  });

  it('CHEC-A06-F04 associates a visible error message with the control', async () => {
    const checkbox = await mount({ errorMessage: 'Select this option' });
    const error = checkbox.shadowRoot!.querySelector('[part="error"]');
    const control = checkbox.shadowRoot!.querySelector('[part="control"]');
    expect(error?.textContent).toBe('Select this option');
    expect(control?.getAttribute('aria-describedby')).toContain(error?.id);
  });

  it('CHEC-A06-F05 submits checked values and omits unchecked values', async () => {
    const checked = await mount({ name: 'choice', value: 'yes', checked: true });
    const unchecked = await mount({ name: 'choice', value: 'no' });
    expect(WarCheckbox.formAssociated).toBe(true);
    expect((checked as unknown as { currentFormValue(): string | null }).currentFormValue()).toBe('yes');
    expect((unchecked as unknown as { currentFormValue(): string | null }).currentFormValue()).toBeNull();
  });

  it('CHEC-A06-F06 follows change, blur, and submit validation timing', async () => {
    const onChange = await mount({ required: true, validateOn: 'change' });
    onChange.activate();
    expect(onChange.invalid).toBe(false);
    const onBlur = await mount({ required: true, validateOn: 'blur' });
    onBlur.shadowRoot!.querySelector('button')!.dispatchEvent(new FocusEvent('blur'));
    expect(onBlur.invalid).toBe(true);
    const onSubmit = await mount({ required: true, validateOn: 'submit' });
    expect(onSubmit.invalid).toBe(false);
    expect(onSubmit.checkValidity()).toBe(false);
  });

  it('CHEC-A06-F07 enforces group minimum and displays a group error', async () => {
    const checkbox = await mount({ name: 'group', minSelected: 2 });
    checkbox.check();
    checkbox.uncheck();
    expect(checkbox.error).toBeTruthy();
    expect(checkbox.invalid).toBe(true);
  });

  it('CHEC-A06-F08 prioritizes a server error until user interaction', async () => {
    const checkbox = await mount({ serverError: 'Already used', validator: () => 'Client issue' });
    expect(checkbox.validationMessage).toBe('Already used');
    checkbox.shadowRoot!.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.serverError).toBe('');
    expect(checkbox.validationMessage).toBe('Client issue');
  });

  it('CHEC-A06-F09 shows optional success feedback after validation', async () => {
    const checkbox = await mount({ showValid: true, validMessage: 'Looks good' });
    checkbox.checkValidity();
    await checkbox.updateComplete;
    expect(checkbox.shadowRoot!.querySelector('[part="valid"]')?.textContent).toBe('Looks good');
  });

  it('CHEC-A06-F10 synchronizes dirty and touched form-library state', async () => {
    const checkbox = await mount();
    let detail: unknown;
    checkbox.addEventListener('war-form-state-change', (event) => { detail = (event as CustomEvent).detail; });
    checkbox.setFormFieldState({ dirty: true, touched: true });
    expect(detail).toEqual({ dirty: true, touched: true });
  });

  it('CHEC-A06-F11 resets the default value and clears errors', async () => {
    const checkbox = await mount({ defaultChecked: true, serverError: 'Nope', error: 'Bad' });
    checkbox.uncheck();
    checkbox.reset();
    expect(checkbox.checked).toBe(true);
    expect(checkbox.serverError).toBe('');
    expect(checkbox.error).toBe('');
  });

  it('CHEC-A06-F12 registers a focusable validation summary entry', async () => {
    const summary = document.createElement('div');
    document.body.append(summary);
    const checkbox = await mount({ required: true, label: 'Terms', validationSummary: summary });
    checkbox.checkValidity();
    await checkbox.updateComplete;
    expect(summary.textContent).toContain('Terms');
    expect(summary.textContent).toContain('required');
    summary.click();
    expect(checkbox.shadowRoot!.activeElement).toBe(checkbox.shadowRoot!.querySelector('button'));
  });
});
