import { afterEach, describe, expect, it } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

afterEach(() => {
  document.body.replaceChildren();
});

async function createField(setup: (field: WarMultiSelect) => void) {
  const field = new WarMultiSelect();
  field.options = ['Japan', 'Chile'];
  setup(field);
  document.body.append(field);
  await field.updateComplete;
  return field;
}

describe('invalid state hooks (MULT-A15-F13)', () => {
  it('keeps a failed rule unshown on load: only :invalid matches it', async () => {
    const field = await createField((f) => (f.required = true));
    expect(field.validate().valid).toBe(false);
    expect(field.hasAttribute('data-invalid')).toBe(false);
    expect(field.hasAttribute('data-user-invalid')).toBe(false);
    field.markAsTouched();
    field.validateOn = 'change';
    await field.updateComplete;
    expect(field.hasAttribute('data-invalid')).toBe(true);
    expect(field.hasAttribute('data-user-invalid')).toBe(true);
  });

  it('is no longer pending once the validators are taken away', async () => {
    const field = await createField((f) => {
      f.asyncValidators = [() => new Promise<null>(() => {})];
      f.value = ['Japan'];
    });
    expect(field.hasAttribute('data-pending')).toBe(true);
    field.asyncValidators = [];
    field.value = ['Chile'];
    await field.updateComplete;
    expect(field.hasAttribute('data-pending')).toBe(false);
    expect(field.hasAttribute('aria-busy')).toBe(false);
  });
});
