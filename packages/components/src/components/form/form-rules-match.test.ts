// FORM-A03-F06: a field that has to match another one.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormRules } from './form-rule-types.js';
import type { WarForm } from './war-form.js';
import { createMounted, setTyped } from './war-form-test-kit.js';

const getMessage = (form: WarForm, path: string) =>
  form.getFieldState(path).error;

afterEach(() => vi.restoreAllMocks());

describe('FORM-A03-F06 match', () => {
  const PAIR = `<form><label for="p">Password</label><input id="p" name="p" />
    <label for="c">Confirm</label><input id="c" name="c" /></form>`;
  const mountPair = (match: WarFormRules['match']) =>
    createMounted(
      { fields: { c: { rules: { match } } }, validateOn: 'change' },
      PAIR,
    );

  it('rechecks the confirmation when the other field changes, naming its label', async () => {
    const form = await mountPair('p');
    await setTyped('#p', 'secret');
    expect(getMessage(form, 'c')).toBeUndefined();
    await setTyped('#c', 'secreT');
    expect(getMessage(form, 'c')).toBe('This value must match Password.');
    await setTyped('#p', 'secreT');
    expect(getMessage(form, 'c')).toBeUndefined();
    await setTyped('#p', 'other');
    expect(getMessage(form, 'c')).toBeDefined();
  });

  it('takes a comparator, normalizes text and can report on both', async () => {
    const loose = await mountPair({
      field: 'p',
      comparator: (a, b) => String(a).toLowerCase() === String(b).toLowerCase(),
    });
    await setTyped('#p', 'Ab');
    await setTyped('#c', 'aB');
    expect(getMessage(loose, 'c')).toBeUndefined();
    const both = await mountPair({ field: 'p', reportOnBoth: true });
    await setTyped('#p', 'é');
    await setTyped('#c', 'é');
    expect(getMessage(both, 'c')).toBeUndefined();
    await setTyped('#c', 'x');
    await both.checkValidity();
    expect(getMessage(both, 'p')).toBeDefined();
  });

  it('logs a field that is not there and survives two that match each other', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const form = await mountPair('nothing');
    await setTyped('#c', 'x');
    expect(await form.checkValidity()).toBe(true);
    expect(error.mock.calls.flat().join()).toContain('nothing');
    form.fields = {
      c: { rules: { match: 'p' } },
      p: { rules: { match: 'c' } },
    };
    expect(await form.checkValidity()).toBe(false);
  });
});
