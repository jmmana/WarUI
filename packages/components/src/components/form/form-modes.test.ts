// FORM-A03-F10 and F11: a pause before checking, and the validation modes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  emitSubmit,
  getField,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOX = `<form><input name="v" aria-label="v" /><input name="w" aria-label="w" /></form>`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const input = () => getField('[name="v"]');
const leave = async () => {
  input().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  await updateSettled();
};

const mount = (props: Partial<WarForm>) => {
  const check = vi.fn((value: unknown) =>
    String(value).length > 2 ? null : 'short',
  );
  return createMounted({ validators: { v: check }, ...props }, BOX).then(
    (form) => ({ form, check }),
  );
};

afterEach(() => (document.body.innerHTML = ''));

describe('debounced checks', () => {
  it('runs once for typing inside the window', async () => {
    const { check } = await mount({ validateOn: 'change', debounceMs: 40 });
    for (const text of ['a', 'ab', 'abc']) await setTyped('[name="v"]', text);
    expect(check).not.toHaveBeenCalled();
    await wait(80);
    expect(check).toHaveBeenCalledTimes(1);
  });

  it('runs at once on blur, unless flushOnBlur is off', async () => {
    const { check } = await mount({ validateOn: 'change', debounceMs: 5000 });
    await setTyped('[name="v"]', 'a');
    await leave();
    expect(check).toHaveBeenCalledTimes(1);
    const held = await mount({
      validateOn: 'change',
      debounceMs: 5000,
      flushOnBlur: false,
    });
    await setTyped('[name="v"]', 'a');
    await leave();
    expect(held.check).not.toHaveBeenCalled();
  });

  it('is flushed by a submit', async () => {
    const { check, form } = await mount({
      validateOn: 'change',
      fields: { v: { debounceMs: 100_000 } },
    });
    await setTyped('[name="v"]', 'a');
    await emitSubmit();
    expect(check).toHaveBeenCalledTimes(1);
    expect(form.getErrors()['v']).toEqual(['short']);
  });

  it('checks at once with 0, and skips a value that came back', async () => {
    const plain = await mount({ validateOn: 'change', debounceMs: 0 });
    await setTyped('[name="v"]', 'a');
    expect(plain.check).toHaveBeenCalledTimes(1);
    const { check, form } = await mount({ validateOn: 'change' });
    await setTyped('[name="v"]', 'abc');
    form.fields = { v: { debounceMs: 30 } };
    await form.updateComplete;
    check.mockClear();
    await setTyped('[name="v"]', 'abcd');
    await setTyped('[name="v"]', 'abc');
    await wait(60);
    expect(check).not.toHaveBeenCalled();
  });
});

describe('validation modes', () => {
  it.each([
    ['eager', ['short', 'short']],
    ['lazy', [undefined, 'short']],
    ['onTouched', [undefined, 'short']],
    ['lazyThenEager', [undefined, 'short']],
  ] as const)(
    '%s shows on typing and on blur',
    async (validationMode, seen) => {
      await mount({ validationMode });
      await setTyped('[name="v"]', 'a');
      expect(getLines()[0]).toBe(seen[0]);
      await leave();
      expect(getLines()[0]).toBe(seen[1]);
    },
  );

  it.each(['onTouched', 'lazyThenEager'] as const)(
    '%s checks on change once the field was wrong',
    async (validationMode) => {
      await mount({ validationMode });
      await setTyped('[name="v"]', 'a');
      await leave();
      await setTyped('[name="v"]', 'abc');
      expect(getLines()).toEqual([]);
      await setTyped('[name="v"]', 'a');
      expect(getLines()).toEqual(['short']);
    },
  );

  it('afterSubmit computes validity and shows it from the first submit', async () => {
    const { form } = await mount({ validationMode: 'afterSubmit' });
    await updateSettled();
    expect(form.valid).toBe(false);
    await setTyped('[name="v"]', 'a');
    expect(getLines()).toEqual([]);
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(form.getFieldState('v')).toMatchObject({
      invalid: true,
      showErrors: false,
    });
    await emitSubmit();
    expect(form.submitCount).toBe(1);
    expect(getLines()).toEqual(['short']);
    expect(form.getFieldState('v').showErrors).toBe(true);
    await form.reset();
    await updateSettled();
    expect([form.submitCount, getLines()]).toEqual([0, []]);
  });

  it('a field trigger wins, and a new mode redraws', async () => {
    const { form } = await mount({
      validationMode: 'eager',
      fields: { v: { validateOn: 'submit' } },
    });
    await setTyped('[name="v"]', 'a');
    expect(getLines()).toEqual([]);
    form.fields = {};
    await form.updateComplete;
    await setTyped('[name="v"]', 'ab');
    expect(getLines()).toEqual(['short']);
    form.validationMode = 'afterSubmit';
    await updateSettled();
    expect(getLines()).toEqual([]);
    form.validationMode = 'eager';
    await updateSettled();
    expect(getLines()).toEqual(['short']);
  });
});
