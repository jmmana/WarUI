// MULT-A15: cross-field rules, object options, created values and the schema adapter.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
import { multiSelectSchemaAdapter } from './ms-schema.js';
import { multiSelectRhfProps } from './ms-validation.js';
import { WarMultiSelect } from './war-multi-select.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** A field that records what it gives the form, standing in for the browser. */
async function make(setup: (el: WarMultiSelect) => void = () => {}) {
  const el = new WarMultiSelect();
  const saved = vi.fn<(value: unknown, state?: unknown) => void>();
  Object.defineProperty(el, 'internals', {
    value: { form: null, setFormValue: saved, setValidity: () => undefined },
  });
  el.name = 'tags';
  el.options = ['a', 'b', 'c;d'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  const entries = () => [...((saved.mock.lastCall?.[0] as FormData | null) ?? [])];
  return { el, entries };
}

const part = (el: WarMultiSelect, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

const input = (el: WarMultiSelect) => el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;

async function settle(el: WarMultiSelect, feature = 'errors') {
  await loadFeature(el, feature);
  el.requestUpdate();
  await el.updateComplete;
}

describe('cross-field rules (F15)', () => {
  it('hands validators a frozen form snapshot', async () => {
    let form: object | undefined;
    const { el } = await make((e) => {
      e.siblings = { plan: 'basic' };
      e.validators = [(_values, ctx) => ((form = ctx.form), null)];
    });
    expect(el.errors).toEqual([]);
    expect(form).toEqual({ plan: 'basic' });
    expect(Object.isFrozen(form)).toBe(true);
  });

  it('re-checks when a named field changes', async () => {
    let limit = 2;
    const plan = document.createElement('input');
    plan.name = 'plan';
    document.body.append(plan);
    const { el } = await make((e) => {
      e.value = ['a', 'b'];
      e.validateDeps = ['plan'];
      e.validators = [(v) => (v.length > limit ? { key: 'plan', message: 'Too many' } : null)];
    });
    await settle(el, 'forms');
    const seen = vi.fn();
    el.addEventListener('war-statechange', (e) => seen((e as CustomEvent).detail.invalid));
    limit = 1;
    plan.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen).toHaveBeenLastCalledWith(true);
  });

  it('warns about a dependency cycle', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const first = await make();
    const second = await make((e) => (e.validateDeps = [first.el]));
    await settle(first.el, 'forms');
    first.el.validateDeps = [second.el];
    await first.el.updateComplete;
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('validateDeps cycle'));
  });
});

describe('object options and created values (F17, F18)', () => {
  it('warns once for an option without valueField and takes labelField', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { el } = await make((e) => {
      e.valueField = 'id';
      e.labelField = 'title';
      e.options = [{ id: 1, title: 'One' }, { title: 'Two' }];
    });
    await settle(el, 'forms');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.lastCall![0]).toContain('"id"');
    expect(el.textField).toBe('title');
  });

  it('takes creatable, createPattern and createMaxLength', async () => {
    const { el } = await make((e) => {
      e.setAttribute('creatable', '');
      e.createPattern = '^[a-z]+$';
      e.createMaxLength = 4;
    });
    expect(el.allowCreate).toBe(true);
    expect(el.create('Hello World')).toBe(false);
    expect(el.create('abcde')).toBe(false);
    expect(el.value).toEqual([]);
    expect(el.create('ok')).toBe(true);
    el.errorMessages = { pattern: 'Lowercase only.' };
    el.create('NO');
    await el.updateComplete;
    expect(part(el, 'entry-error')!.textContent?.trim()).toBe('Lowercase only.');
  });

  it('marks the chip of an orphan value', async () => {
    const { el } = await make((e) => {
      e.allowOrphans = false;
      e.value = ['a', 'stale'];
    });
    await settle(el);
    const marked = el.shadowRoot!.querySelectorAll('[part~="chip"][aria-invalid]');
    expect(marked).toHaveLength(1);
    expect(marked[0]!.textContent).toContain('stale');
    expect(el.validity).toBeDefined();
  });
});

describe('schema adapter (F25)', () => {
  const rule = (value: unknown) =>
    (value as string[]).length >= 2
      ? ({ success: true } as const)
      : ({ success: false, error: { issues: [{ message: 'Two.' }, { message: 'More.' }] } } as const);

  it('reports every issue of a sync schema under the schema key', async () => {
    const { el } = await make((e) => (e.schemaAdapter = multiSelectSchemaAdapter({ safeParse: rule })));
    await settle(el, 'forms');
    expect(el.errors).toEqual([
      { key: 'schema', message: 'Two.' },
      { key: 'schema', message: 'More.' },
    ]);
    el.value = ['a', 'b'];
    await el.updateComplete;
    expect(el.errors).toEqual([]);
  });

  it('is pending while an async schema runs and keeps the latest answer', async () => {
    const { el } = await make();
    await loadFeature(el, 'forms');
    el.schemaAdapter = multiSelectSchemaAdapter({ safeParseAsync: async (v) => rule(v) });
    expect(el.errors.map((i) => i.key)).toEqual(['pending']);
    await vi.waitFor(() => expect(el.errors).toHaveLength(2));
    el.value = ['a', 'b'];
    await el.updateComplete;
    await vi.waitFor(() => expect(el.errors).toEqual([]));
  });
});

describe('react-hook-form props (F21)', () => {
  it('passes a plain array and drops the write-back of the value it already holds', () => {
    const onChange = vi.fn();
    const props = multiSelectRhfProps({ name: 'x', value: ['a'], onChange, onBlur: () => {} });
    props.onChange({ detail: { value: ['a'], reason: 'api' } });
    expect(onChange).not.toHaveBeenCalled();
    props.onChange({ detail: { value: [], reason: 'api' } });
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
