/** Each FORM-A02 example, driven as a reader would. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/form/FORM-A02-*.ts',
  { eager: true },
);
const examples = new Map<string, Example>(
  Object.values(modules).map((m) => [m.default.featureId, m.default] as const),
);

const wait = () => new Promise((resolve) => setTimeout(resolve, 10));

const render = async (
  id: string,
  values: Record<string, string | boolean> = {},
) => {
  const target = document.body.appendChild(document.createElement('div'));
  await examples.get(id)!.render(target, values);
  await wait();
  return target;
};

const panel = (target: HTMLElement) =>
  JSON.parse(target.querySelector('pre')!.textContent!) as Record<string, any>;

const click = async (target: HTMLElement, text: string) => {
  [...target.querySelectorAll('button')]
    .find((b) => b.textContent === text)!
    .click();
  await wait();
};

const emit = async (
  target: HTMLElement,
  selector: string,
  type: string,
  value?: string,
) => {
  const element = target.querySelector<HTMLInputElement>(selector)!;
  if (value !== undefined) element.value = value;
  element.dispatchEvent(new Event(type, { bubbles: true }));
  await wait();
};

const getField = (target: HTMLElement, selector: string) =>
  target.querySelector<HTMLInputElement>(selector)!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('form binding examples', () => {
  it('F01 registers an input and keeps its attributes', async () => {
    const target = await render('FORM-A02-F01', { showProps: true });
    const input = getField(target, 'input');
    expect(input.name).toBe('firstName');
    expect(input.id).toBe('a02f01-first');
    expect(input.getAttribute('autocomplete')).toBe('given-name');
    await emit(target, 'input', 'input', 'Ada');
    expect(panel(target)['values']).toEqual({ firstName: 'Ada' });
    expect(Object.keys(panel(target)['props'])).toEqual([
      'name',
      'ref',
      'onChange',
      'onBlur',
    ]);
    await click(target, 'Submit');
    expect(target.querySelector('[role="status"]')!.textContent).toBe(
      'Submitted {"firstName":"Ada"}',
    );
    const form = target.querySelector('war-form')!;
    expect(form.register('firstName')).toBe(form.register('firstName'));
    expect(() => form.register('firstName').ref(null)).not.toThrow();
  });

  it('F02 tells an uncontrolled field on change and a controlled one at once', async () => {
    const target = await render('FORM-A02-F02');
    await emit(target, '#a02f02-a', 'input', 'x');
    await emit(target, '#a02f02-b', 'input', 'y');
    expect(panel(target)['renders']).toEqual({ a: 0, b: 1 });
    expect(panel(target)['values']).toEqual({ a: 'x', b: 'y' });
    await emit(target, '#a02f02-a', 'change');
    expect(panel(target)['renders']).toEqual({ a: 1, b: 1 });
    await click(target, 'Set both');
    expect(getField(target, '#a02f02-a').value).toBe('from code');
    expect(panel(target)['renders']).toEqual({ a: 2, b: 2 });
    const form = target.querySelector('war-form')!;
    form.fields = { a: { mode: 'controlled' } };
    expect(form.getValue('a')).toBe('from code');
    expect(form.isFieldDirty('a')).toBe(true);
  });

  it.each([
    [{}, 'FR'],
    [{ precedence: 'field-first' }, 'DE'],
    [{ hasForm: false }, 'DE'],
    [{ hasField: false, precedence: 'field-first' }, 'FR'],
    [{ hasForm: false, hasField: false }, ''],
  ])('F03 resolves the default of %o', async (values, expected) => {
    const target = await render('FORM-A02-F03', values);
    const form = target.querySelector('war-form')!;
    expect(getField(target, 'input').value).toBe(expected);
    expect(form.getDefaultValue('country')).toBe(expected);
    expect(form.isDirty).toBe(false);
    await emit(target, 'input', 'input', 'CO');
    expect(form.isDirty).toBe(true);
    await click(target, 'Reset');
    expect(getField(target, 'input').value).toBe(expected);
  });

  it('F03 applies a default registered after the field is on the page', async () => {
    const target = await render('FORM-A02-F03', {
      hasForm: false,
      hasField: false,
    });
    const form = target.querySelector('war-form')!;
    form.register('country', { defaultValue: null });
    form.register('other', { defaultValue: 'kept' });
    await wait();
    expect(form.getDefaultValue('country')).toBeNull();
    expect(form.getValue('other')).toBe('kept');
    expect(form.isDirty).toBe(false);
  });

  it('F04 builds the branches and re-binds a path', async () => {
    const target = await render('FORM-A02-F04', { path: 'user.phone' });
    await emit(target, '#a02f04-third', 'input', '5');
    const form = target.querySelector('war-form')!;
    expect(panel(target)['user']['phone']).toBe('5');
    expect(form.getValues('user.address')).toEqual({ city: '' });
    const before = form.getValues();
    await form.setValue('user.name', 'Ada');
    expect(before['user']).toEqual({
      name: '',
      address: { city: '' },
      phone: '5',
    });
    await form.setValue('user.name.first', 'no');
    expect(form.getValue('user.name')).toBe('Ada');
  });

  it('F04 writes nothing below a missing object when told not to', async () => {
    const target = await render('FORM-A02-F04', {
      createMissingContainers: false,
    });
    await click(target, 'Write user.extra.note');
    expect(
      target.querySelector('war-form')!.getValue('user.extra'),
    ).toBeUndefined();
  });

  it.each(['bracket', 'dot'])(
    'F05 builds one items array from %s paths',
    async (style) => {
      const target = await render('FORM-A02-F05', { style });
      await emit(target, '#a02f05-qty-1', 'input', '2');
      expect(panel(target)['items'][1]).toEqual({ qty: '2', price: '' });
      expect(target.querySelector('war-form')!.getValue('items[1].qty')).toBe(
        '2',
      );
      await click(target, 'Normalize');
      expect(target.querySelector('[role="status"]')!.textContent).toBe(
        'a.b c[0]',
      );
    },
  );

  it('F05 keeps numeric keys as an object when arrays are off', async () => {
    const target = await render('FORM-A02-F05', { arrays: false });
    expect(Array.isArray(panel(target)['items'])).toBe(false);
  });

  it('F07 gives each control its own type', async () => {
    const target = await render('FORM-A02-F07');
    const form = target.querySelector('war-form')!;
    expect(form.getValues()).toMatchObject({
      number: '',
      size: '',
      tags: [],
      plan: null,
      terms: false,
      topics: [],
    });
    getField(target, '[name="terms"]').checked = true;
    getField(target, '[name="topics"]:not([value])').checked = true;
    getField(target, '#a02f07-number').value = '7';
    for (const option of target.querySelectorAll<HTMLOptionElement>(
      '#a02f07-tags option',
    ))
      option.selected = true;
    expect(form.getValues()).toMatchObject({
      number: '7',
      terms: true,
      topics: ['on'],
      tags: ['new', 'sale'],
    });
  });

  it('F07 makes one box a list in array mode', async () => {
    const target = await render('FORM-A02-F07', { mode: 'array' });
    getField(target, '[name="terms"]').checked = true;
    expect(target.querySelector('war-form')!.getValue('terms')).toEqual([]);
    expect(target.querySelector('war-form')!.getValues()['terms']).toEqual([
      'yes',
    ]);
  });

  it('F11 binds custom components both ways', async () => {
    const target = await render('FORM-A02-F11');
    const form = target.querySelector('war-form')!;
    const stars = () => [
      ...target.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    ];
    stars()[3]!.click();
    await wait();
    expect(form.getValue('rating')).toBe(4);
    expect(panel(target)['fieldState']['rating']).toMatchObject({
      dirty: true,
    });
    stars()[0]!.parentElement!.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    await wait();
    expect(form.isFieldTouched('rating')).toBe(true);
    await click(target, 'Reset');
    expect(stars()[1]!.getAttribute('aria-checked')).toBe('true');
    await click(target, 'Set rating 4');
    expect(stars()[3]!.getAttribute('aria-checked')).toBe('true');
    target.querySelector<HTMLElement>('[role="switch"]')!.click();
    await wait();
    expect(form.getValue('alerts')).toBe(true);
  });

  it('F13 tells each widget only of its slices', async () => {
    const target = await render('FORM-A02-F13');
    await emit(target, 'textarea', 'input', 'a');
    await emit(target, 'textarea', 'input', 'ab');
    expect(panel(target)['renders']).toEqual({
      first: 2,
      dirty: 1,
      touched: 0,
    });
    await click(target, 'Leave the field');
    expect(panel(target)['renders']).toEqual({
      first: 2,
      dirty: 1,
      touched: 1,
    });
    expect(target.querySelector('[data-counter]')!.textContent).toBe(
      '2 characters',
    );
    const form = target.querySelector('war-form')!;
    const missing: unknown[] = [];
    const stop = form.subscribeField('no.path', (next) =>
      missing.push(next.value),
    );
    expect(form.getFieldState('no.path').value).toBeUndefined();
    stop();
    await form.setValue('no.path', 1);
    expect(missing).toEqual([]);
  });

  it.each(['string', 'array'])(
    'F06 binds a flat key from a %s',
    async (form) => {
      const target = await render('FORM-A02-F06', { form });
      await click(target, 'Set from code');
      expect(panel(target)).toEqual({ 'feature.flags': 'from code' });
      expect(getField(target, 'input').value).toBe('from code');
      await click(target, 'Escape');
      expect(target.querySelector('[role="status"]')!.textContent).toBe(
        'a\\.b\\[0\\]',
      );
    },
  );

  it('F06 round-trips every printable key', async () => {
    const { escapePathSegment, normalizePath } =
      await import('@warlockcode/warui/components/form/form-path');
    const target = await render('FORM-A02-F06');
    const form = target.querySelector('war-form')!;
    const keys = [...Array(95)].map(
      (_, i) => `k${String.fromCharCode(32 + i)}k`,
    );
    for (const key of [...keys, '\\', '\u{1F600}.x', 'a[]']) {
      const path = escapePathSegment(key);
      expect(normalizePath(path)).toBe(path);
      await form.setValue(path, 1);
      expect(Object.keys(form.getValues())).toContain(key);
    }
    form.pathEscapeChar = '~';
    const input = target.querySelector('input')!;
    input.setAttribute('name', 'x~.y');
    await wait();
    expect(Object.keys(form.getValues())).toContain('x.y');
  });

  it('F08 coerces, and flags what is no number', async () => {
    const target = await render('FORM-A02-F08');
    const form = target.querySelector('war-form')!;
    await emit(target, '#a02f08-age', 'input', ' 42 ');
    await emit(target, '#a02f08-birthday', 'input', '2026-03-04');
    await emit(target, '#a02f08-nickname', 'input', '  jj  ');
    expect(form.getValue('age')).toBe(42);
    expect(form.getValue('birthday')).toEqual(new Date(2026, 2, 4));
    expect(form.getValue('nickname')).toBe('jj');
    expect(getField(target, '#a02f08-nickname').value).toBe('  jj  ');
    await emit(target, '#a02f08-nickname', 'input', '   ');
    expect(form.getValue('nickname')).toBeNull();
    await emit(target, '#a02f08-age', 'input', '3,5');
    expect(form.getValue('age')).toBeNaN();
    expect(form.getFieldState('age').error).toBeTruthy();
    await form.setValue('birthday', new Date(2027, 0, 2));
    expect(getField(target, '#a02f08-birthday').value).toBe('2027-01-02');
  });

  it('F09 keeps the previous value when parse fails', async () => {
    const currency = await render('FORM-A02-F09');
    await emit(currency, 'input', 'input', '1,234.50');
    expect(panel(currency)).toMatchObject({ value: 1234.5, raw: '1,234.50' });
    document.body.innerHTML = '';
    const target = await render('FORM-A02-F09', { preset: 'throws' });
    await emit(target, 'input', 'input', 'ab');
    await emit(target, 'input', 'input', 'ab1');
    const form = target.querySelector('war-form')!;
    expect(form.getValue('amount')).toBe('ab');
    expect(form.getRawValue('amount')).toBe('ab1');
    expect(form.getFieldState('amount').error).toBeTruthy();
    await wait();
    expect(getField(target, 'input').getAttribute('aria-invalid')).toBe('true');
  });

  it('F09 reads a list and refuses an async parse', async () => {
    const target = await render('FORM-A02-F09', { preset: 'csv-to-array' });
    await emit(target, 'input', 'input', 'a, b');
    const form = target.querySelector('war-form')!;
    expect(form.getValue('amount')).toEqual(['a', 'b']);
    form.fields = { amount: { parse: () => Promise.resolve(1) } };
    await emit(target, 'input', 'input', 'c');
    expect(form.getValue('amount')).toEqual(['a', 'b']);
  });

  it.each([
    ['blur', '5551234567', '(555) 123-4567'],
    ['change', '(555) 123-4567', '(555) 123-4567'],
    ['never', '5551234567', '5551234567'],
  ])('F10 formats on %s', async (formatOn, typed, left) => {
    const target = await render('FORM-A02-F10', { formatOn });
    const input = getField(target, 'input');
    await emit(target, 'input', 'input', '5551234567');
    expect(input.value).toBe(typed);
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await wait();
    expect(input.value).toBe(left);
    await click(target, 'Set 5551234567');
    expect(input.value).toBe('(555) 123-4567');
    expect(target.querySelector('war-form')!.getValue('phone')).toBe(
      '5551234567',
    );
  });

  it('F10 keeps the caret after the same digits', async () => {
    const target = await render('FORM-A02-F10', { formatOn: 'change' });
    const input = getField(target, 'input');
    input.value = '5512';
    input.setSelectionRange(2, 2);
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    await wait();
    expect(input.value).toBe('(551) 2');
    expect(input.selectionEnd).toBe(3);
  });

  it('F12 joins a widget without echo and destroys it', async () => {
    const target = await render('FORM-A02-F12');
    const form = target.querySelector('war-form')!;
    const calls = () => panel(target)['calls'] as string[];
    const swatch = (color: string) =>
      getField(target, `button[value="${color}"]`);
    expect(form.getValue('color')).toBe('#3366ff');
    swatch('#30a46c').click();
    await wait();
    expect(form.getValue('color')).toBe('#30a46c');
    expect(calls()).not.toContain('write');
    await click(target, 'Set red');
    expect(swatch('#e5484d').getAttribute('aria-pressed')).toBe('true');
    await click(target, 'Reset');
    expect(swatch('#3366ff').getAttribute('aria-pressed')).toBe('true');
    await click(target, 'Unmount');
    expect(calls().filter((entry) => entry === 'mount')).toHaveLength(1);
    expect(calls()).toEqual(expect.arrayContaining(['unsubscribe', 'destroy']));
  });

  it('F12 queues writes until an async mount, and reads on demand', async () => {
    const { createFieldAdapter } =
      await import('@warlockcode/warui/components/form/field-adapter');
    const target = await render('FORM-A02-F12');
    const form = target.querySelector('war-form')!;
    const container = form.appendChild(document.createElement('div'));
    let held = '';
    let ready = () => {};
    const written: unknown[] = [];
    let tell = () => {};
    createFieldAdapter({
      form,
      path: 'late',
      container,
      mode: 'uncontrolled',
      defaultValue: 'a',
      adapter: {
        mount: (_container, value) => {
          held = String(value);
          return new Promise<void>((resolve) => (ready = resolve));
        },
        read: () => held,
        write: (value) => void written.push((held = String(value))),
        subscribe: (listener) => ((tell = listener), () => {}),
        destroy: () => {},
      },
    });
    await wait();
    await form.setValue('late', 'b');
    await form.setValue('late', 'c');
    expect(written).toEqual([]);
    ready();
    await wait();
    expect(written).toEqual(['c']);
    held = 'typed';
    tell();
    expect(form.getValues()['late']).toBe('typed');
  });

  it('F14 watches patterns once per batch and ignores the rest', async () => {
    const target = await render('FORM-A02-F14');
    const form = target.querySelector('war-form')!;
    await emit(target, '#a02f14-qty-0', 'input', '2');
    expect(panel(target)).toEqual({ calls: 1, total: 40 });
    await emit(target, '#a02f14-notes', 'input', 'n');
    await click(target, 'Same quantity again');
    expect(panel(target)).toEqual({ calls: 1, total: 40 });
    await form.batch(() => {
      void form.setValue('items[1].qty', 3);
      void form.setValue('items[2].price', 5);
    });
    await wait();
    expect(panel(target)).toEqual({ calls: 2, total: 55 });
    const seen: unknown[] = [];
    const stop = form.watch('items.*.qty', (result) => seen.push(result), {
      equality: 'deep',
    });
    await form.fieldArray('items').append({ qty: 9, price: 1 });
    expect(seen.at(-1)).toMatchObject({ 'items[3].qty': 9 });
    stop();
    expect(() => form.watch('items.**', () => {})).not.toThrow();
  });

  it('F14 exact ignores changes inside the watched value', async () => {
    const target = await render('FORM-A02-F14', {
      pattern: 'subtree',
      exact: true,
    });
    await emit(target, '#a02f14-qty-0', 'input', '2');
    expect(panel(target)['calls']).toBe(0);
  });

  it.each([
    ['keep-all', { street: 'Calle', notes: 'n' }],
    ['keep-value', { street: 'Calle', notes: 'n' }],
    ['remove', {}],
  ])('F15 applies %s', async (policy, sent) => {
    const target = await render('FORM-A02-F15', { policy });
    const form = target.querySelector('war-form')!;
    await emit(target, '#a02f15-street', 'input', 'Calle');
    await emit(target, '#a02f15-notes', 'input', 'n');
    await form.setTouched('street');
    await click(target, 'Show or hide the section');
    expect(form.getValues()).toEqual(sent);
    expect(form.isFieldTouched('street')).toBe(policy !== 'remove');
    await click(target, 'Show or hide the section');
    expect(getField(target, '#a02f15-street').value).toBe(
      policy === 'remove' ? '' : 'Calle',
    );
  });

  it('F15 lets a field override, and unregister take its options', async () => {
    const target = await render('FORM-A02-F15', {
      policy: 'remove',
      notes: 'keep-value',
    });
    const form = target.querySelector('war-form')!;
    await emit(target, '#a02f15-notes', 'input', 'n');
    await click(target, 'Show or hide the section');
    expect(form.getValues()).toEqual({ notes: 'n' });
    await form.unregister('notes', { keepDirty: true });
    expect(form.getValues()).toEqual({});
    expect(form.isFieldDirty('notes')).toBe(true);
  });

  it('F16 keeps mirrored inputs as one field', async () => {
    const target = await render('FORM-A02-F16', { third: true });
    const form = target.querySelector('war-form')!;
    await emit(target, '#a02f16-number', 'input', '30');
    expect(getField(target, '#a02f16-range').value).toBe('30');
    expect(getField(target, '#a02f16-text').value).toBe('30');
    await emit(target, '#a02f16-range', 'input', '60');
    expect(getField(target, '#a02f16-number').value).toBe('60');
    expect(form.getValues()).toEqual({ volume: 60 });
    await click(target, 'Set 80');
    expect(panel(target)['elements']).toHaveLength(3);
    expect(getField(target, '#a02f16-range').value).toBe('80');
    getField(target, '#a02f16-text').remove();
    await wait();
    expect(form.getFieldElements('volume')).toHaveLength(2);
    expect(form.getValue('volume')).toBe(80);
  });

  it('F17 marks only what the options ask for', async () => {
    const target = await render('FORM-A02-F17');
    const form = target.querySelector('war-form')!;
    await click(target, 'Copy billing to shipping');
    expect(panel(target)).toMatchObject({
      dirty: { shipping: { city: true } },
      touched: {},
    });
    await click(target, 'Reset shipping to Cali');
    expect(form.getValue('shipping.city')).toBe('Cali');
    expect(form.getDefaultValue('shipping.city')).toBe('Cali');
    expect(form.isDirty).toBe(false);
    await form.setValue('shipping.city', 'x', { shouldDirty: false });
    expect(form.isDirty).toBe(false);
    await form.setValue('shipping.city', '', { shouldValidate: true });
    await wait();
    expect(form.getErrors()['shipping.city']).toBeTruthy();
    await click(target, 'Clear shipping');
    expect(form.getValue('shipping')).toEqual({ city: '' });
    await form.setValue('later', 'kept');
    const input = form
      .querySelector('form')!
      .appendChild(document.createElement('input'));
    input.name = 'later';
    await wait();
    expect(input.value).toBe('kept');
  });
});
