import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form><fieldset data-war-group="one"><legend>One</legend>
<input name="a" id="a"></fieldset><input name="b" id="b">
<button type="submit">Send</button></form>`;

const props = {
  fields: {
    a: { rules: { required: true } },
    b: {
      rules: {
        required: true,
        maxLength: { value: 2, severity: 'warning' as const },
      },
    },
  },
  groups: { one: {} },
};

const getErrorLines = () =>
  document.querySelectorAll('[data-war-error]').length;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

describe('war-form checks asked for by code', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('checks all, one field or one group and answers a summary', async () => {
    const form = await createMounted(props, markup);
    const one = await form.validateField('a');
    expect(one).toEqual({
      valid: false,
      errors: { a: [expect.any(String)] },
      warnings: {},
      infos: {},
    });
    expect(getErrorLines()).toBe(1);
    expect(form.getFieldState('b').errors).toEqual([]);
    const group = await form.validateGroup('one');
    expect(Object.keys(group.errors)).toEqual(['a']);
    await setTyped('#b', 'long');
    const all = await form.validate();
    expect(Object.keys(all.errors)).toEqual(['a']);
    expect(Object.keys(all.warnings)).toEqual(['b']);
    await expect(form.validateField('nobody')).rejects.toThrow('no field');
    await expect(form.validateGroup('nobody')).rejects.toThrow('no group');
  });

  it('computes without showing with showErrors false, even before a submit', async () => {
    const form = await createMounted(
      { ...props, validationMode: 'afterSubmit' },
      markup,
    );
    await updateSettled();
    const quiet = await form.validate({ showErrors: false });
    expect(Object.keys(quiet.errors)).toEqual(['a', 'b']);
    await updateSettled();
    expect(getErrorLines()).toBe(0);
    await form.validate();
    await updateSettled();
    expect(getErrorLines()).toBe(2);
    expect(document.activeElement).toBe(document.body);
    await form.validate({ focus: true });
    expect(document.activeElement?.id).toBe('a');
  });

  it('takes back messages and touched state, keeping the values', async () => {
    const form = await createMounted(props, markup);
    await setTyped('#b', 'x');
    await form.markAllTouched();
    expect(form.getFieldState('a').touched).toBe(true);
    await form.validate();
    const after = await form.resetValidation('a');
    expect(after.errors).toEqual({});
    expect(getErrorLines()).toBe(0);
    expect(form.getFieldState('a')).toMatchObject({
      touched: false,
      validated: false,
    });
    expect(form.getFieldState('b').touched).toBe(true);
    await form.validate();
    await form.resetValidation();
    expect(form.getFieldState('b').touched).toBe(false);
    expect(form.getValues()).toMatchObject({ b: 'x' });
    expect(form.valid).toBe(true);
  });

  it('leaves async checks out, shares concurrent calls and cancels on reset', async () => {
    let signal: AbortSignal | undefined;
    const ask = vi.fn(
      async (_value: unknown, _context: unknown, stop: AbortSignal) => {
        signal = stop;
        await sleep(30);
        return 'Taken.';
      },
    );
    const form = await createMounted({ asyncValidators: { b: ask } }, markup);
    await setTyped('#b', 'x');
    expect((await form.validate({ skipAsync: true })).valid).toBe(true);
    expect(ask).not.toHaveBeenCalled();
    const [first, second] = await Promise.all([
      form.validate(),
      form.validate(),
    ]);
    expect(first.errors).toEqual({ b: ['Taken.'] });
    expect(second.errors).toEqual(first.errors);
    await setTyped('#b', 'y');
    const running = form.validateField('b');
    await sleep(5);
    await form.resetValidation('b');
    expect(signal?.aborted).toBe(true);
    expect((await running).errors).toEqual({});
  });

  it('can be called during a submit', async () => {
    const onSubmit = vi.fn();
    const form = await createMounted(
      {
        onSubmit,
        asyncValidators: {
          b: async () => {
            await sleep(20);
            return null;
          },
        },
      },
      markup,
    );
    await setTyped('#b', 'x');
    await emitSubmit();
    expect((await form.validate()).valid).toBe(true);
    await sleep(40);
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
