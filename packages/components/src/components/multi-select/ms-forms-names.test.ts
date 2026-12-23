// MULT-A15: the issue's property names, the form states and the form extras.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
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

describe('submission formats (F02)', () => {
  it('submitFormat and submitDelimiter drive the entries', async () => {
    const { el, entries } = await make((e) => (e.value = ['a', 'b']));
    expect(el.submitFormat).toBe('repeat');
    expect(entries()).toEqual([['tags', 'a'], ['tags', 'b']]);
    el.submitFormat = 'delimited';
    el.submitDelimiter = ';';
    await el.updateComplete;
    expect(entries()).toEqual([['tags', 'a;b']]);
    el.setAttribute('submit-format', 'json');
    await el.updateComplete;
    expect(JSON.parse(entries()[0]![1] as string)).toEqual(['a', 'b']);
    el.submitFormat = 'repeat';
    await el.updateComplete;
    expect(entries()).toHaveLength(2);
  });

  it('gives an empty selection one empty text only for submitFormat delimited', async () => {
    const asked = await make((e) => (e.submitFormat = 'delimited'));
    expect(asked.entries()).toEqual([['tags', '']]);
    const old = await make((e) => (e.serializeMode = 'delimited'));
    expect(old.entries()).toEqual([]);
    const json = await make((e) => (e.submitFormat = 'json'));
    expect(json.entries()).toEqual([['tags', '[]']]);
    expect((await make()).entries()).toEqual([]);
  });
});

describe('counter and messages (F04, F05)', () => {
  it('counts on every change and describes the input', async () => {
    const { el } = await make((e) => {
      e.showCounter = true;
      e.maxSelected = 2;
    });
    await settle(el);
    const counter = part(el, 'counter')!;
    expect(counter.textContent?.trim()).toBe('0 of 2 selected');
    expect(input(el).getAttribute('aria-describedby')).toBe(counter.id);
    el.select('a');
    await el.updateComplete;
    expect(part(el, 'counter')!.textContent?.trim()).toBe('1 of 2 selected');
  });

  it('gives errorTemplate the key, message and params', async () => {
    const template = vi.fn().mockReturnValue('custom');
    const { el } = await make((e) => {
      e.maxSelected = 1;
      e.value = ['a', 'b'];
      e.validateOn = 'change';
      e.errorTemplate = template;
    });
    el.markAsTouched();
    await settle(el);
    expect(template.mock.lastCall![1]).toEqual({
      key: 'max',
      message: 'Select at most 1 options.',
      params: { count: 2, min: undefined, max: 1 },
    });
  });

  it('falls back to the message when the template throws, and shows all on request', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { el } = await make((e) => {
      e.maxSelected = 1;
      e.value = ['a', 'b'];
      e.errorTemplate = () => {
        throw new Error('boom');
      };
    });
    el.setCustomValidity('Also <b>this</b>');
    el.markAsTouched();
    await settle(el);
    expect(part(el, 'error')!.textContent?.trim()).toBe('Select at most 1 options.');
    el.errorTemplate = undefined;
    el.showAllErrors = true;
    await el.updateComplete;
    expect(part(el, 'error')!.querySelectorAll('div')).toHaveLength(2);
    expect(part(el, 'error')!.querySelector('b')).toBeNull();
  });
});

describe('states, validate and reset (F06, F07, F08)', () => {
  it('validate() returns the outcome', async () => {
    const { el } = await make((e) => (e.required = true));
    expect(el.validate()).toMatchObject({ valid: false, pending: false, errors: [{ key: 'required' }] });
    el.select('a');
    expect(el.validate()).toEqual({ valid: true, pending: false, errors: [] });
  });

  it('compares order only with dirtyCompare order', async () => {
    const { el } = await make((e) => (e.value = ['a', 'b']));
    el.value = ['b', 'a'];
    await el.updateComplete;
    expect(el.dirty).toBe(false);
    el.dirtyCompare = 'order';
    await el.updateComplete;
    expect(el.dirty).toBe(true);
    expect(el.hasAttribute('data-dirty')).toBe(true);
  });

  it('reports the previous and the next state', async () => {
    const { el } = await make();
    const seen = vi.fn();
    el.addEventListener('war-statechange', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    el.markAsTouched();
    expect(seen.mock.lastCall![0]).toMatchObject({
      touched: true,
      previous: { touched: false },
      next: { touched: true },
    });
  });

  it('reset() clears the text, closes, and reports a change only when there is one', async () => {
    const { el } = await make((e) => {
      e.value = ['a'];
      e.defaultValue = ['a'];
    });
    const changed = vi.fn();
    el.addEventListener('war-change', changed);
    el.show();
    input(el).value = 'b';
    input(el).dispatchEvent(new Event('input'));
    await el.updateComplete;
    el.reset();
    await el.updateComplete;
    expect(changed).not.toHaveBeenCalled();
    expect(el.hasAttribute('data-open')).toBe(false);
    expect(input(el).value).toBe('');
    el.select('b');
    changed.mockClear();
    el.reset();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(el.value).toEqual(['a']);
    expect(el.dirty).toBe(false);
  });

  it('resets to resetValue or to setInitialValue, which keeps the selection', async () => {
    const { el } = await make((e) => (e.defaultValue = ['a']));
    el.setInitialValue(['b']);
    expect(el.value).toEqual([]);
    expect(el.dirty).toBe(true);
    el.reset();
    expect(el.value).toEqual(['b']);
    el.resetValue = ['c;d'];
    el.formResetCallback();
    expect(el.value).toEqual(['c;d']);
    expect(el.pristine).toBe(true);
  });

  it('drops a running async check on reset', async () => {
    let answer!: (issue: { key: string; message: string }) => void;
    const { el } = await make((e) => {
      e.asyncValidators = [() => new Promise((resolve) => (answer = resolve))];
    });
    el.select('a');
    await vi.waitFor(() => expect(answer).toBeTypeOf('function'));
    el.reset();
    answer({ key: 'late', message: 'Late' });
    await el.updateComplete;
    expect(el.errors.map((i) => i.key)).not.toContain('late');
  });
});

describe('outside errors (F21)', () => {
  it('shows the field invalid without blocking the rules', async () => {
    const { el } = await make();
    el.invalid = true;
    await el.updateComplete;
    expect(part(el, 'error')!.querySelector('slot[name=error]')).not.toBeNull();
    expect(input(el).getAttribute('aria-invalid')).toBe('true');
    expect(el.hasAttribute('data-user-invalid')).toBe(true);
    expect(el.validate().valid).toBe(true);
  });
});
