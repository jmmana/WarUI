import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/form';
import { registerMessages } from '../../base/messages.js';
import {
  FIELDS,
  getField,
  getLines,
  createSubmitSpy,
  createMounted,
  emitSubmit,
  updateSettled,
  setTyped,
} from './war-form-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-form validation and errors', () => {
  it('stops an invalid submit, shows messages and focuses the first field', async () => {
    const element = await createMounted();
    const submitted = createSubmitSpy(element);
    const native = vi.fn();
    getField<HTMLFormElement>('form').addEventListener('submit', native);
    await setTyped('#email', 'nope');
    await emitSubmit();
    expect(submitted).not.toHaveBeenCalled();
    expect(native).not.toHaveBeenCalled();
    expect(getLines()).toEqual([
      'This field is required.',
      'Enter a valid email address.',
    ]);
    const name = getField('#name');
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(
      document.getElementById(name.getAttribute('aria-describedby')!)!
        .textContent,
    ).toBe('This field is required.');
    expect(document.activeElement).toBe(name);
    expect(element.hasAttribute('invalid')).toBe(true);
    await setTyped('#name', 'Ada');
    await setTyped('#email', 'ada@example.com');
    expect(getLines()).toEqual([]);
    expect(name.hasAttribute('aria-invalid')).toBe(false);
    await emitSubmit();
    expect(submitted).toHaveBeenCalledOnce();
    expect(submitted.mock.calls[0]![0].formData?.get('name')).toBe('Ada');
  });

  it('runs field and form rules', async () => {
    const element = await createMounted({
      initialValues: { name: 'Ada', email: 'a@b.co' },
      validators: {
        'address.city': (value) => (value ? undefined : 'Which city?'),
      },
      validateValues: (values) =>
        values['news'] ? undefined : { news: 'Please subscribe', '': 'Almost' },
    });
    expect(await element.checkValidity()).toBe(false);
    expect(element.getErrors()).toEqual({
      'address.city': ['Which city?'],
      news: ['Please subscribe'],
      '': ['Almost'],
    });
  });

  it('checks on blur or on change when asked', async () => {
    const element = await createMounted({}, FIELDS, 'validate-on="blur"');
    getField('#name').dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    await updateSettled();
    expect(getLines()).toEqual(['This field is required.']);
    element.validateOn = 'change';
    await setTyped('#email', 'x');
    expect(getLines()).toContain('Enter a valid email address.');
  });

  it('keeps only the newest answer of an async rule', async () => {
    const answers: ((message: string | undefined) => void)[] = [];
    const signals: AbortSignal[] = [];
    const element = await createMounted(
      {
        validators: {
          name: (_value, { signal }) => {
            signals.push(signal);
            return new Promise<string | undefined>((resolve) =>
              answers.push(resolve),
            );
          },
        },
      },
      FIELDS,
      'validate-on="change"',
    );
    await setTyped('#name', 'ad');
    await setTyped('#name', 'ada');
    expect(element.hasAttribute('validating')).toBe(true);
    expect(signals[0]!.aborted).toBe(true);
    answers[1]!(undefined);
    answers[0]!('Taken');
    await updateSettled();
    expect(getLines()).toEqual([]);
    expect(element.hasAttribute('validating')).toBe(false);
  });

  it('holds a submit until async rules answer, then sends it', async () => {
    let free = false;
    const element = await createMounted({
      initialValues: { name: 'Ada' },
      validators: { name: () => Promise.resolve(free ? undefined : 'Taken') },
    });
    const submitted = createSubmitSpy(element);
    await emitSubmit();
    await updateSettled();
    expect(getLines()).toEqual(['Taken']);
    free = true;
    await emitSubmit();
    await updateSettled();
    expect(submitted).toHaveBeenCalledOnce();
  });

  it('fails a check that throws', async () => {
    const element = await createMounted({
      initialValues: { name: 'Ada' },
      validators: { name: () => Promise.reject(new Error('offline')) },
    });
    expect(await element.checkValidity()).toBe(false);
    expect(element.getErrors()['name']).toEqual([
      'This value could not be checked. Try again.',
    ]);
  });

  it('lists the problems with links that focus the field', async () => {
    const element = await createMounted(
      {},
      FIELDS,
      'error-summary error-focus="summary"',
    );
    await emitSubmit();
    await updateSettled();
    await element.updateComplete;
    const summary =
      element.shadowRoot!.querySelector<HTMLElement>('[part="summary"]')!;
    expect(summary.textContent).toContain('There is 1 problem');
    const link = summary.querySelector<HTMLAnchorElement>(
      '[part="summary-link"]',
    )!;
    expect(link.textContent.trim()).toBe('Name: This field is required.');
    expect(element.shadowRoot!.activeElement).toBe(summary);
    link.click();
    expect(document.activeElement).toBe(getField('#name'));
  });

  it('maps server errors onto fields and clears them on change', async () => {
    const element = await createMounted({}, FIELDS, 'error-summary');
    await element.setErrors([
      { path: ['items', 0, 'price'], message: 'Too cheap' },
      { field: 'email', message: 'Already used' },
      { path: 'ghost', message: 'Unknown' },
    ]);
    await element.updateComplete;
    expect(getLines()).toEqual(['Already used', 'Too cheap']);
    expect(element.shadowRoot!.textContent).toContain('ghost: Unknown');
    await setTyped('#email', 'x@y.co');
    expect(getLines()).toEqual(['Too cheap']);
  });

  it('speaks Spanish and lets the page replace a message', async () => {
    registerMessages('form', 'es', es);
    await createMounted(
      { messages: { email: { valueMissing: 'Tu correo' } } },
      '<input name="a" required /><input name="email" required />',
      'lang="es"',
    );
    await document.querySelector('war-form')!.checkValidity();
    await updateSettled();
    expect(getLines()).toEqual(['Este campo es obligatorio.', 'Tu correo']);
  });

  it('writes into the page’s own error element', async () => {
    const element = await createMounted(
      {},
      '<p data-war-error-for="a"></p><input name="a" required />',
    );
    await element.checkValidity();
    await updateSettled();
    expect(getField<HTMLElement>('[data-war-error-for]').textContent).toBe(
      'This field is required.',
    );
    await element.clearErrors();
    expect(getField<HTMLElement>('[data-war-error-for]').textContent).toBe('');
  });
});

describe('war-form schemas', () => {
  it('validates with a JSON Schema object', async () => {
    const element = await createMounted({
      schema: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 3 },
          email: { type: 'string', format: 'email' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: { price: { type: 'number', maximum: 5 } },
            },
          },
          tags: { type: 'array', minItems: 1 },
          plan: { enum: ['free', 'pro'] },
        },
      },
    });
    await element.setValues({ name: 'Al', items: [{ price: 8 }] });
    expect(await element.checkValidity()).toBe(false);
    expect(element.getErrors()).toMatchObject({
      name: ['Use at least 3 characters.'],
      'items[0].price': ['Use a value of 5 or less.'],
      tags: ['Add at least 1 items.'],
    });
  });

  it('stays invalid and says why when the schema cannot be applied', async () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const element = await createMounted({ schema: { contains: {} } });
    expect(await element.checkValidity()).toBe(false);
    expect(String(error.mock.calls[0]![0])).toContain('contains');
  });

  it('accepts any Standard Schema', async () => {
    const element = await createMounted({
      schema: {
        '~standard': {
          version: 1,
          vendor: 'test',
          validate: () =>
            Promise.resolve({
              issues: [
                { message: 'No city', path: [{ key: 'address' }, 'city'] },
              ],
            }),
        },
      },
      initialValues: { name: 'Ada' },
    });
    expect(await element.checkValidity()).toBe(false);
    expect(element.getErrors()).toEqual({ 'address.city': ['No city'] });
  });
});
