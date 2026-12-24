/** One attempt at a time: its intent, its button, and calling it off. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../locales/es.js';
import '../button/war-button.js';
import type { WarFormSubmitHandler } from './form-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <button type="submit">Send</button>
  <war-button type="submit" data-intent="publish">Publish</war-button></form>`;

const create = async (props: Partial<WarForm>) => {
  const element = await createMounted(props, MARKUP);
  await getField<HTMLElement & { updateComplete: Promise<unknown> }>(
    'war-button',
  ).updateComplete;
  return element;
};
const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  await updateSettled();
};
const press = async (selector: string) => {
  getField<HTMLElement>(selector).click();
  await settle();
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('the intent of one attempt', () => {
  it.each([
    ['onBeforeSubmit', { onBeforeSubmit: () => false }],
    ['the checks', { validators: { name: () => 'No' } }],
  ])(
    'does not stay after %s called it off',
    async (_name, block: Partial<WarForm>) => {
      const onSubmit = vi.fn<WarFormSubmitHandler>();
      const element = await create({ onSubmit, ...block });
      await element.submit('draft');
      element.onBeforeSubmit = undefined;
      element.validators = {};
      await press('button');
      expect(onSubmit.mock.calls[0]![1].intent).toBeUndefined();
    },
  );

  it.each([
    ['at once', {}],
    [
      'after async checks',
      { validators: { name: () => Promise.resolve(undefined) } },
    ],
    ['after onBeforeSubmit', { onBeforeSubmit: () => Promise.resolve(true) }],
  ])(
    'comes from a war-button that is clicked, %s',
    async (_name, props: Partial<WarForm>) => {
      const onSubmit = vi.fn<WarFormSubmitHandler>();
      await create({ onSubmit, ...props });
      await press('war-button');
      await settle();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0]![1].intent).toBe('publish');
      expect(onSubmit.mock.calls[0]![1].submitter).toBe(getField('war-button'));
    },
  );

  it('reaches a war-button from submit(intent)', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    const element = await create({ onSubmit });
    await expect(element.submit('publish')).resolves.toBe(true);
    expect(onSubmit.mock.calls[0]![1].intent).toBe('publish');
    expect(onSubmit.mock.calls[0]![1].submitter).toBe(getField('war-button'));
  });

  it('marks only the submitter while the checks run', async () => {
    let allow!: () => void;
    const check = new Promise<undefined>(
      (resolve) => (allow = () => resolve(undefined)),
    );
    await create({
      onSubmit: vi.fn(),
      pendingOnSubmitterOnly: true,
      validators: { name: () => check },
    });
    await press('button');
    expect(getField('button').getAttribute('aria-disabled')).toBe('true');
    expect(
      getField<HTMLElement & { loading: boolean }>('war-button').loading,
    ).toBeFalsy();
    allow();
    await settle();
  });
});

describe('after a success', () => {
  const FIELDS = `<form><input name="name" value="Ana" />
    <input name="nick" value="an" /><input name="secret" value="s" disabled />
    <button type="submit">Send</button></form>`;
  const send = async (props: Partial<WarForm>) => {
    const element = await createMounted(
      {
        onSubmit: () => ({ nick: null }),
        fields: { secret: { disabled: true } },
        ...props,
      },
      FIELDS,
    );
    await setTyped('[name="name"]', 'Bo');
    await element.setValue('secret', 'z');
    await element.submit();
    await settle();
    return element;
  };

  it('takes a null of the answer as the new value', async () => {
    const element = await send({ afterSuccess: 'reinitialize' });
    expect(element.getValue('nick')).toBeNull();
  });

  it.each(['keep', 'reinitialize'] as const)(
    '%s keeps the values that were not sent',
    async (afterSuccess) => {
      const element = await send({ afterSuccess });
      expect(element.getValue('secret')).toBe('z');
      expect(element.isDirty).toBe(false);
    },
  );

  it('leaves alone a form that was reset while sending', async () => {
    let answer!: () => void;
    const promise = new Promise<void>((resolve) => (answer = resolve));
    const element = await createMounted(
      { onSubmit: () => promise, afterSuccess: 'keep' },
      FIELDS,
    );
    await setTyped('[name="name"]', 'Bo');
    void element.submit();
    await updateSettled();
    await element.reset();
    answer();
    await settle();
    expect(element.getValue('name')).toBe('Ana');
    expect(element.isDirty).toBe(false);
    expect(element.getInitialValues()['name']).toBe('Ana');
  });
});

describe('dirty sends of a field that holds an object', () => {
  it('sends it whole and compares it with its isEqual', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    const element = await createMounted(
      {
        onSubmit,
        submitMode: 'dirty',
        initialValues: {
          range: { from: 1, to: 2 },
          price: { amount: 5, unit: 'a' },
        },
        fields: {
          range: {},
          price: {
            isEqual: (a, b) =>
              (a as { amount: number }).amount ===
              (b as { amount: number }).amount,
          },
        },
      },
      '<form><button type="submit">Send</button></form>',
    );
    await element.setValue('range', { from: 1, to: 3 });
    await element.setValue('price', { amount: 5, unit: 'b' });
    await element.submit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({ range: { from: 1, to: 3 } });
  });
});

describe('calling a send off', () => {
  const never = () => new Promise<never>(() => undefined);

  it('tells the page when the form leaves it', async () => {
    const onSubmitAbort = vi.fn();
    const onSubmitSettled = vi.fn();
    const element = await create({
      onSubmit: never,
      onSubmitAbort,
      onSubmitSettled,
    });
    void element.submit();
    await updateSettled();
    element.remove();
    expect(onSubmitAbort).toHaveBeenCalledTimes(1);
    expect(onSubmitSettled).toHaveBeenCalledWith(
      { status: 'aborted' },
      expect.any(Object),
    );
  });

  it.each([
    ['en', 'Submission cancelled.'],
    ['es', 'Envío cancelado.'],
  ])('says it politely in %s', async (locale, text) => {
    const element = await createMounted(
      { onSubmit: never },
      MARKUP,
      `locale="${locale}"`,
    );
    void element.submit();
    await updateSettled();
    element.abortSubmit!();
    await new Promise((resolve) => setTimeout(resolve, 400));
    const regions = [...document.querySelectorAll('[aria-live="polite"]')];
    expect(regions.map((region) => region.textContent).join(' ')).toContain(
      text,
    );
  });

  it('gives focus back to the submit button when the focused one goes', async () => {
    const element = await create({ onSubmit: never });
    const cancel = document.body.appendChild(document.createElement('button'));
    cancel.type = 'button';
    cancel.addEventListener('click', () => {
      element.abortSubmit!();
      cancel.remove();
    });
    await press('button');
    cancel.focus();
    cancel.click();
    await settle();
    expect(document.activeElement).toBe(getField('button'));
  });

  it('leaves focus where it is otherwise', async () => {
    const element = await create({ onSubmit: never });
    await press('button');
    getField('input').focus();
    element.abortSubmit!();
    await settle();
    expect(document.activeElement).toBe(getField('input'));
  });
});
