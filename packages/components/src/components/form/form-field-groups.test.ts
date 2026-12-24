// FORM-A03-F19: groups of fields checked together.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormGroupOptions } from './form-field-groups.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const BOXES = `<form><fieldset data-war-group="contact"><legend>Contact</legend>
<label>Phone <input name="phone"></label><label>Email <input name="email"></label>
</fieldset><label>Zip <input name="zip"></label></form>`;

const type = (name: string, text: string) => setTyped(`[name="${name}"]`, text);
const getGroupLine = () =>
  document.querySelector('fieldset > [data-war-error]')?.textContent;

const atLeastOne = (values: unknown) =>
  Object.values(values as object).some(Boolean)
    ? null
    : 'Give a phone or an email.';

const mount = (
  contact: WarFormGroupOptions,
  groups: Record<string, WarFormGroupOptions> = {},
  props: Partial<WarForm> = {},
) =>
  createMounted(
    { validateOn: 'change', groups: { contact, ...groups }, ...props },
    BOXES,
  );

afterEach(() => (document.body.innerHTML = ''));

describe('field groups', () => {
  it('gets the member values and shows at the legend', async () => {
    const check = vi.fn(atLeastOne);
    const form = await mount({ validators: [check] });
    await type('phone', '1');
    await type('phone', '');
    expect(check.mock.calls.at(-1)![0]).toEqual({ phone: '', email: '' });
    const fieldset = getField<HTMLFieldSetElement>('fieldset');
    expect(getGroupLine()).toBe('Give a phone or an email.');
    expect(fieldset.getAttribute('aria-describedby')).toContain('group-error');
    expect(getField('[name="phone"]').hasAttribute('aria-invalid')).toBe(false);
    expect(form.getGroupState!('contact').valid).toBe(false);
    await type('email', 'a@b.co');
    expect(getGroupLine()).toBeUndefined();
    expect(fieldset.hasAttribute('aria-describedby')).toBe(false);
    expect(form.getGroupState!('contact').valid).toBe(true);
  });

  it('marks members when asked and blocks the submit', async () => {
    const form = await mount({ validators: [atLeastOne], markMembers: true });
    expect(await form.checkValidity()).toBe(false);
    await updateSettled();
    expect(getField('[name="email"]').getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it('takes a member fault and a child group into its validity', async () => {
    const form = await mount(
      { validators: [atLeastOne], groups: ['address'] },
      { address: { fields: ['zip'], validators: [() => null] } },
      { fields: { zip: { rules: { required: true } } } },
    );
    await type('phone', '1');
    await form.checkValidity();
    expect(form.getGroupState!('address').valid).toBe(false);
    expect(form.getGroupState!('contact')).toMatchObject({
      errors: [],
      valid: false,
    });
    await type('zip', '050001');
    expect(form.getGroupState!('contact').valid).toBe(true);
  });

  it('follows its own trigger and says nothing once all are disabled', async () => {
    const form = await mount(
      { validators: [atLeastOne], validateOn: 'submit' },
      { other: { fields: ['phone'], validators: [() => 'other'] } },
    );
    await type('phone', '1');
    await type('phone', '');
    expect(getGroupLine()).toBeUndefined();
    form.fields = { phone: { disabled: true }, email: { disabled: true } };
    await form.updateComplete;
    expect(await form.checkValidity()).toBe(true);
  });

  it('counts members added later, and waits for an async answer', async () => {
    const form = await mount({
      asyncValidators: [
        (values) =>
          Promise.resolve(
            Object.keys(values as object).length > 2 ? null : 'few',
          ),
      ],
    });
    await form.checkValidity();
    await updateSettled();
    expect(getGroupLine()).toBe('few');
    getField('fieldset').insertAdjacentHTML(
      'beforeend',
      '<label>Fax <input name="fax"></label>',
    );
    await updateSettled();
    await form.checkValidity();
    await updateSettled();
    expect(getGroupLine()).toBeUndefined();
  });
});
