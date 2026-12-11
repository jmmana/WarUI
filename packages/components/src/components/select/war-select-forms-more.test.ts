import { afterEach, describe, expect, it } from 'vitest';
import { WarSelect } from './war-select.js';
import { $, create, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('WarSelect form contracts', () => {
  it('SELE-A15-F21 validates with a standard schema', async () => {
    const el = await create({
      value: 'apple',
      schema: {
        '~standard': {
          validate: (v: unknown) =>
            v === 'apple' ? { issues: [{ message: 'No apples' }] } : {},
        },
      },
    });
    expect(el.errorSummaryItem()?.message).toBe('No apples');
    el.setValue('cherry');
    await settle(el);
    expect(el.errorSummaryItem()).toBeNull();
  });

  it('SELE-A15-F22 hands sibling values to validators and revalidates', async () => {
    const form = document.createElement('form');
    const country = document.createElement('input');
    country.name = 'country';
    country.value = 'mx';
    form.append(country);
    document.body.append(form);
    const el = await create(
      {
        name: 'state',
        value: 'apple',
        dependsOn: ['country'],
        validators: [
          (
            _v: unknown,
            _o: unknown,
            ctx: { values: Record<string, unknown> },
          ) => (ctx.values.country === 'us' ? 'Not a US state' : null),
        ],
      },
      form,
    );
    expect(el.errorSummaryItem()).toBeNull();
    country.value = 'us';
    country.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.errorSummaryItem()?.message).toBe('Not a US state');
  });

  it('SELE-A15-F23 rejects an invalid created value', async () => {
    const el = await create({
      creatable: true,
      searchable: true,
      createValidator: (t: string) => (t.includes('@') ? null : 'Not an email'),
    });
    el.show();
    await settle(el);
    el.search('nobody');
    await settle(el);
    $<HTMLInputElement>(el, 'search').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await settle(el);
    expect(
      el.shadowRoot!.querySelector('[role=status]')!.textContent,
    ).toContain('Not an email');
  });

  it('SELE-A15-F25 reads values from URLSearchParams and FormData', () => {
    const params = new URLSearchParams('tag=a&tag=b&one=x');
    expect(WarSelect.valueFrom(params, 'tag', true)).toEqual(['a', 'b']);
    const data = new FormData();
    data.append('one', 'x');
    expect(WarSelect.valueFrom(data, 'one')).toBe('x');
    expect(WarSelect.valueFrom(data, 'none')).toBeNull();
  });

  it('SELE-A15-F18 focuses the invalid field and offers summary metadata', async () => {
    const el = await create({
      required: true,
      value: null,
      name: 'pick',
      label: 'Pick',
    });
    expect(el.focusIfInvalid()).toBe(true);
    expect(el.errorSummaryItem()).toMatchObject({
      name: 'pick',
      label: 'Pick',
    });
  });

  it('SELE-A15-F19 exposes a versioned field contract', async () => {
    const el = await create({ name: 'f', value: 'apple' });
    const field = el.getFieldContract();
    expect(field).toMatchObject({
      version: 1,
      name: 'f',
      value: 'apple',
      error: '',
    });
    field.onChange('cherry');
    expect(el.value).toBe('cherry');
  });
});
