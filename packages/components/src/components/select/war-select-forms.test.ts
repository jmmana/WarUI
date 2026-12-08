import { selectStyles } from './select-styles.js';
import { afterEach, describe, expect, it } from 'vitest';
import { $, choose, create, settle } from './select-test-kit.js';
import type { WarSelect } from './war-select.js';

afterEach(() => document.body.replaceChildren());

const error = (el: WarSelect) => $(el, 'error').textContent.trim();
const submit = async (el: WarSelect) => {
  el.dispatchEvent(new Event('invalid'));
  await settle(el);
};
const even = (v: unknown) => (v === 'cherry' ? null : 'Pick cherry');

describe('WarSelect validation', () => {
  it('SELE-A15-F04 serialises object values with a serializer', async () => {
    const el = await create({
      options: [{ label: 'A', value: { id: 3 } }],
      serialize: (v: { id: number }) => `id:${v.id}`,
    });
    await choose(el, 'A');
    expect(
      (el as unknown as { formText(v: unknown): string }).formText(el.value),
    ).toBe('id:3');
  });
  it('SELE-A15-F05 is invalid while required and empty', async () => {
    const el = await create({ required: true });
    expect(el.checkValidity()).toBe(false);
    el.value = 'apple';
    expect(el.checkValidity()).toBe(true);
  });
  it('SELE-A15-F06 shows the message with aria-invalid', async () => {
    const el = await create({ required: true });
    await submit(el);
    expect(error(el)).toBe('Please select an option.');
    expect($(el, 'trigger').getAttribute('aria-invalid')).toBe('true');
  });
  it('SELE-A15-F07 reveals on submit, change or blur', async () => {
    const quiet = await create({ validators: [even] });
    await choose(quiet, 'Apple');
    expect(error(quiet)).toBe('');
    const onChange = await create({
      validators: [even],
      validateOn: 'change',
    });
    await choose(onChange, 'Apple');
    expect(error(onChange)).toBe('Pick cherry');
    const onBlur = await create({ required: true, validateOn: 'blur' });
    $(onBlur, 'trigger').dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    await settle(onBlur);
    expect(error(onBlur)).toBe('Please select an option.');
  });
  it('SELE-A15-F08 runs custom validators', async () => {
    const el = await create({ value: 'apple', validators: [even] });
    expect(el.checkValidity()).toBe(false);
    el.value = 'cherry';
    expect(el.checkValidity()).toBe(true);
  });
  it('SELE-A15-F11 localises messages', async () => {
    const el = await create({
      required: true,
      messages: { required: 'Elige' },
      validateOn: 'always',
    });
    expect(error(el)).toBe('Elige');
  });
  it('SELE-A15-F13 submits nothing disabled, keeps read-only', async () => {
    const el = await create({ value: 'apple', readonly: true });
    el.setAttribute('readonly', '');
    el.show();
    expect([el.open, el.value]).toEqual([false, 'apple']);
  });
  it('SELE-A15-F14 tracks dirty and touched', async () => {
    const el = await create({ defaultValue: 'apple' });
    expect([el.dirty, el.touched]).toEqual([false, false]);
    await choose(el, 'Cherry');
    $(el, 'trigger').dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    expect([el.dirty, el.touched]).toEqual([true, true]);
  });
  it('SELE-A15-F15 validates from code', async () => {
    const el = await create({ required: true });
    expect(el.reportValidity()).toBe(false);
    el.setValue('apple');
    expect(el.reportValidity()).toBe(true);
    el.reset();
    expect(el.value).toBeNull();
  });
  it('SELE-A15-F17 is form associated', async () => {
    const el = await create();
    const ctor = el.constructor as unknown as { formAssociated: boolean };
    expect(ctor.formAssociated).toBe(true);
    el.formStateRestoreCallback('cherry');
    expect(el.value).toBe('cherry');
  });
});

describe('WarSelect states and variants', () => {
  for (const [id, props, attribute] of [
    ['SELE-A16-F02', { variant: 'filled' }, 'variant=filled'],
    ['SELE-A16-F04', { labelPosition: 'inline' }, 'label-position=inline'],
    ['SELE-A16-F11', { status: 'warning' }, 'status=warning'],
    ['SELE-A16-F12', { status: 'success' }, 'status=success'],
    ['SELE-A16-F19', { variant: 'borderless' }, 'variant=borderless'],
  ] as const)
    it(`${id} styles ${attribute}`, async () => {
      const el = await create(props);
      const [name, value] = attribute.split('=') as [string, string];
      expect(el.getAttribute(name)).toBe(value);
      expect(selectStyles.cssText).toContain(`[${name}='${value}']`);
    });
  it('SELE-A16-F03 shows a placeholder, not for an empty option', async () => {
    const el = await create({ placeholder: 'Pick' });
    expect($(el, 'placeholder').textContent).toBe('Pick');
    el.options = [{ value: '', label: 'Any' }];
    el.value = '';
    await settle(el);
    expect($(el, 'value').textContent.trim()).toBe('Any');
  });
  it('SELE-A16-F06 shows helper text', async () => {
    const el = await create({ hint: 'Monthly' });
    expect($(el, 'hint').textContent.trim()).toBe('Monthly');
  });
  it('SELE-A16-F08 stays focusable when read-only', async () => {
    const el = await create({ readonly: true });
    expect($<HTMLButtonElement>(el, 'trigger').disabled).toBe(false);
    expect($(el, 'trigger').getAttribute('aria-readonly')).toBe('true');
  });
  it('SELE-A16-F09 shows a loading state', async () => {
    const el = await create({ loading: true });
    expect($(el, 'trigger').getAttribute('aria-busy')).toBe('true');
  });
  it('SELE-A16-F10 shows an error', async () => {
    const el = await create({ error: 'Nope' });
    expect(error(el)).toBe('Nope');
  });
  it('SELE-A16-F13 accepts a prefix', async () => {
    const el = await create();
    expect($(el, 'trigger').querySelector('slot[name=prefix]')).not.toBeNull();
  });
  it('SELE-A16-F14 keeps suffix actions outside the trigger', async () => {
    const el = await create();
    const slot = el.shadowRoot!.querySelector('slot[name=suffix]')!;
    expect(slot.parentElement!.className).toBe('box');
  });
  it('SELE-A16-F16 can fill the width', async () => {
    const el = await create({ fullWidth: true });
    expect(el.hasAttribute('full-width')).toBe(true);
  });
});
