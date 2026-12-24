// FORM-A03-F08: the order of the rules of a field, and when a check stops.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormRules } from './form-rule-types.js';
import type { WarForm } from './war-form.js';
import { createMounted } from './war-form-test-kit.js';

const BOX = `<form><input name="v" /></form>`;
const RULES: WarFormRules = {
  pattern: /[a-z0-9]+/,
  minLength: 8,
  match: { field: 'v', comparator: () => false },
};

const computeKeys = async (form: WarForm, value: string) => {
  await form.setValue('v', value);
  await form.checkValidity();
  return form.getFieldState('v').errors.map((result) => result.key);
};

afterEach(() => (document.body.innerHTML = ''));

describe('rule order and strategy', () => {
  it('runs in declared order and stops at the first broken rule', async () => {
    const later = vi.fn(() => undefined);
    const form = await createMounted(
      { fields: { v: { rules: RULES } }, validators: { v: later } },
      BOX,
    );
    expect(await computeKeys(form, '!')).toEqual(['pattern']);
    expect(later).not.toHaveBeenCalled();
  });

  it('runs an explicit order first, keeping ties as declared', async () => {
    const rules: WarFormRules = {
      pattern: { regex: /[a-z]+/, order: 2 },
      minLength: { value: 8, order: 1 },
    };
    const form = await createMounted(
      { fields: { v: { rules, validationStrategy: 'all' } } },
      BOX,
    );
    expect(await computeKeys(form, '!')).toEqual(['minLength', 'pattern']);
    form.fields = {
      v: {
        rules: {
          pattern: { regex: /[a-z]+/, order: 1 },
          minLength: { value: 8, order: 1 },
        },
        validationStrategy: 'all',
      },
    };
    await form.updateComplete;
    expect(await computeKeys(form, '?')).toEqual(['pattern', 'minLength']);
  });

  it('lists every failure with `all`, set on the form and per field', async () => {
    const form = await createMounted(
      {
        validationStrategy: 'all',
        fields: { v: { rules: RULES } },
        validators: { v: () => 'taken' },
      },
      BOX,
    );
    const keys = await computeKeys(form, '!');
    expect(keys).toEqual(['pattern', 'minLength', 'match', 'custom']);
    expect(form.getFieldState('v').firstError?.key).toBe('pattern');
    form.fields = {
      v: { rules: RULES, validationStrategy: 'firstError' },
    };
    await form.updateComplete;
    expect(await computeKeys(form, '?')).toEqual(['pattern']);
  });

  it('says only `required` of an empty value in both', async () => {
    const rules: WarFormRules = {
      minLength: 8,
      length: { skipEmpty: false },
      required: true,
    };
    for (const validationStrategy of ['firstError', 'all'] as const) {
      const other = vi.fn(() => 'no');
      const form = await createMounted(
        {
          validationStrategy,
          fields: { v: { rules } },
          validators: { v: other },
        },
        BOX,
      );
      expect(await computeKeys(form, '')).toEqual(['required']);
      expect(other).not.toHaveBeenCalled();
    }
  });
});
