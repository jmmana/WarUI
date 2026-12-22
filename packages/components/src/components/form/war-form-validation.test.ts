import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/form';
import { registerMessages } from '../../base/messages.js';
import { FIELDS, field, lines, listenSubmit, mount, send, settle, type } from './war-form-test-kit.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('war-form validation and errors', () => {
  it('stops an invalid submit, shows messages and focuses the first field', async () => {
    const element = await mount();
    const submitted = listenSubmit(element);
    const native = vi.fn();
    field<HTMLFormElement>('form').addEventListener('submit', native);
    await type('#email', 'nope');
    await send();
    expect(submitted).not.toHaveBeenCalled();
    expect(native).not.toHaveBeenCalled();
    expect(lines()).toEqual(['This field is required.', 'Enter a valid email address.']);
    const name = field('#name');
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(name.getAttribute('aria-describedby')!)!.textContent).toBe('This field is required.');
    expect(document.activeElement).toBe(name);
    expect(element.hasAttribute('invalid')).toBe(true);
    await type('#name', 'Ada');
    await type('#email', 'ada@example.com');
    expect(lines()).toEqual([]);
    expect(name.hasAttribute('aria-invalid')).toBe(false);
    await send();
    expect(submitted).toHaveBeenCalledOnce();
    expect(submitted.mock.calls[0]![0].formData.get('name')).toBe('Ada');
  });

  it('runs field and form rules', async () => {
    const element = await mount({
      initialValues: { name: 'Ada', email: 'a@b.co' },
      validators: { 'address.city': (value) => (value ? undefined : 'Which city?') },
      validate: (values) => (values['news'] ? undefined : { news: 'Please subscribe', '': 'Almost' }),
    });
    expect(await element.checkValidity()).toBe(false);
    expect(await element.getErrors()).toEqual({
      'address.city': ['Which city?'],
      news: ['Please subscribe'],
      '': ['Almost'],
    });
  });

  it('checks on blur or on change when asked', async () => {
    const element = await mount({}, FIELDS, 'validate-on="blur"');
    field('#name').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await settle();
    expect(lines()).toEqual(['This field is required.']);
    element.validateOn = 'change';
    await type('#email', 'x');
    expect(lines()).toContain('Enter a valid email address.');
  });

  it('keeps only the newest answer of an async rule', async () => {
    const answers: ((message: string | undefined) => void)[] = [];
    const signals: AbortSignal[] = [];
    const element = await mount(
      {
        validators: {
          name: (_value, { signal }) => {
            signals.push(signal);
            return new Promise<string | undefined>((resolve) => answers.push(resolve));
          },
        },
      },
      FIELDS,
      'validate-on="change"',
    );
    await type('#name', 'ad');
    await type('#name', 'ada');
    expect(element.hasAttribute('validating')).toBe(true);
    expect(signals[0]!.aborted).toBe(true);
    answers[1]!(undefined);
    answers[0]!('Taken');
    await settle();
    expect(lines()).toEqual([]);
    expect(element.hasAttribute('validating')).toBe(false);
  });

  it('holds a submit until async rules answer, then sends it', async () => {
    let free = false;
    const element = await mount({
      initialValues: { name: 'Ada' },
      validators: { name: () => Promise.resolve(free ? undefined : 'Taken') },
    });
    const submitted = listenSubmit(element);
    await send();
    await settle();
    expect(lines()).toEqual(['Taken']);
    free = true;
    await send();
    await settle();
    expect(submitted).toHaveBeenCalledOnce();
  });

  it('fails a check that throws', async () => {
    const element = await mount({
      initialValues: { name: 'Ada' },
      validators: { name: () => Promise.reject(new Error('offline')) },
    });
    expect(await element.checkValidity()).toBe(false);
    expect((await element.getErrors())['name']).toEqual(['This value could not be checked. Try again.']);
  });

  it('lists the problems with links that focus the field', async () => {
    const element = await mount({}, FIELDS, 'error-summary error-focus="summary"');
    await send();
    await settle();
    await element.updateComplete;
    const summary = element.shadowRoot!.querySelector<HTMLElement>('[part="summary"]')!;
    expect(summary.textContent).toContain('There is 1 problem');
    const link = summary.querySelector<HTMLAnchorElement>('[part="summary-link"]')!;
    expect(link.textContent.trim()).toBe('Name: This field is required.');
    expect(element.shadowRoot!.activeElement).toBe(summary);
    link.click();
    expect(document.activeElement).toBe(field('#name'));
  });

  it('maps server errors onto fields and clears them on change', async () => {
    const element = await mount({}, FIELDS, 'error-summary');
    await element.setErrors([
      { path: ['items', 0, 'price'], message: 'Too cheap' },
      { field: 'email', message: 'Already used' },
      { path: 'ghost', message: 'Unknown' },
    ]);
    await element.updateComplete;
    expect(lines()).toEqual(['Already used', 'Too cheap']);
    expect(element.shadowRoot!.textContent).toContain('ghost: Unknown');
    await type('#email', 'x@y.co');
    expect(lines()).toEqual(['Too cheap']);
  });

  it('speaks Spanish and lets the page replace a message', async () => {
    registerMessages('form', 'es', es);
    await mount({ messages: { email: { valueMissing: 'Tu correo' } } }, '<input name="a" required /><input name="email" required />', 'lang="es"');
    await document.querySelector('war-form')!.checkValidity();
    await settle();
    expect(lines()).toEqual(['Este campo es obligatorio.', 'Tu correo']);
  });

  it('writes into the page’s own error element', async () => {
    const element = await mount({}, '<p data-war-error-for="a"></p><input name="a" required />');
    await element.checkValidity();
    await settle();
    expect(field<HTMLElement>('[data-war-error-for]').textContent).toBe('This field is required.');
    await element.clearErrors();
    expect(field<HTMLElement>('[data-war-error-for]').textContent).toBe('');
  });
});

describe('war-form schemas', () => {
  it('validates with a JSON Schema object', async () => {
    const element = await mount({
      schema: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 3 },
          email: { type: 'string', format: 'email' },
          items: { type: 'array', items: { type: 'object', properties: { price: { type: 'number', maximum: 5 } } } },
          tags: { type: 'array', minItems: 1 },
          plan: { enum: ['free', 'pro'] },
        },
      },
    });
    await element.setValues({ name: 'Al', items: [{ price: 8 }] });
    expect(await element.checkValidity()).toBe(false);
    expect(await element.getErrors()).toMatchObject({
      name: ['Use at least 3 characters.'],
      'items[0].price': ['Use a value of 5 or less.'],
      tags: ['Add at least 1 items.'],
    });
  });

  it('accepts any Standard Schema', async () => {
    const element = await mount({
      schema: {
        '~standard': {
          version: 1,
          vendor: 'test',
          validate: () => Promise.resolve({ issues: [{ message: 'No city', path: [{ key: 'address' }, 'city'] }] }),
        },
      },
      initialValues: { name: 'Ada' },
    });
    expect(await element.checkValidity()).toBe(false);
    expect(await element.getErrors()).toEqual({ 'address.city': ['No city'] });
  });
});
