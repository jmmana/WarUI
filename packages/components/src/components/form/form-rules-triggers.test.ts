// FORM-A03-F09: when a field is checked.
import { describe, expect, it } from 'vitest';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  emitSubmit,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const PAIR = `<form><label>A <input name="a" /></label><label>B <input name="b" /></label>
  <button type="submit">Send</button></form>`;
const rules = { required: true, minLength: 3 };

async function mount(props: Partial<WarForm> = {}, own = {}) {
  const fields = { a: { rules, ...own }, b: { rules } };
  const form = await createMounted({ fields, ...props }, PAIR);
  const reasons: string[] = [];
  form.addEventListener('war-form-field-validated', (event) => {
    const { path, reason } = (event as CustomEvent<Record<string, string>>)
      .detail;
    reasons.push(`${path}:${reason}`);
  });
  return { form, reasons };
}

const leave = async (name: string) => {
  const input = getField(`[name="${name}"]`);
  input.focus();
  input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  input.blur();
  await updateSettled();
};
const getError = (form: WarForm, path = 'a') => form.getFieldState(path).error;

describe('FORM-A03-F09 triggers', () => {
  it('checks on every change with change, and says why', async () => {
    const { form, reasons } = await mount({ validateOn: 'change' });
    await setTyped('[name="a"]', 'x');
    expect(getError(form)).toBeDefined();
    expect(reasons).toEqual(['a:change']);
    await form.setValue('a', 'long enough', { validate: false });
    expect(reasons).toEqual(['a:change']);
    await form.setValue('a', 'x');
    expect(getError(form)).toBeDefined();
  });

  it('waits for blur, and does not check again what did not change', async () => {
    const { form, reasons } = await mount({ validateOn: 'blur' });
    await setTyped('[name="a"]', 'x');
    expect(getError(form)).toBeUndefined();
    await leave('a');
    await leave('a');
    expect(reasons).toEqual(['a:blur']);
    await setTyped('[name="a"]', 'xyz');
    expect(getError(form)).toBeDefined();
    await leave('a');
    expect(getError(form)).toBeUndefined();
  });

  it('checks only at submit with submit', async () => {
    const { form, reasons } = await mount({ validateOn: 'submit' });
    await setTyped('[name="a"]', 'x');
    await leave('a');
    expect(reasons).toEqual([]);
    await emitSubmit();
    expect(reasons).toEqual(['a:submit', 'b:submit']);
    await setTyped('[name="a"]', 'xyz');
    expect(getError(form)).toBeDefined();
  });

  it('lets a field override the form, and tells dependencies', async () => {
    const own = { validateOn: 'change' };
    const { form, reasons } = await mount({ validateOn: 'submit' }, own);
    await setTyped('[name="a"]', 'x');
    await setTyped('[name="b"]', 'y');
    expect(reasons).toEqual(['a:change', 'a:dependency']);
    expect(getError(form, 'b')).toBeUndefined();
  });

  it('reads composed text only when the composition ends', async () => {
    const { form, reasons } = await mount({ validateOn: 'change' });
    const input = getField('[name="a"]');
    input.value = 'に';
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, isComposing: true }),
    );
    await updateSettled();
    expect(reasons).toEqual([]);
    input.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true }),
    );
    await updateSettled();
    expect(form.getValue('a')).toBe('に');
    expect(reasons).toEqual(['a:change']);
  });
});
