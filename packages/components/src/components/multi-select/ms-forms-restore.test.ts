// MULT-A15-F20: what the browser hands back after a navigation restores the same values.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

afterEach(() => document.body.replaceChildren());

/** A field that records what it gives the form, standing in for the browser. */
async function make(setup: (el: WarMultiSelect) => void) {
  const el = new WarMultiSelect();
  const saved = vi.fn<(value: unknown, state?: unknown) => void>();
  Object.defineProperty(el, 'internals', {
    value: { form: null, setFormValue: saved, setValidity: () => undefined },
  });
  el.name = 'country';
  el.options = ['Austria', 'Belgium', 'Brazil, south'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  // By the form's rules the state is the submitted value unless one is given.
  const getState = () => {
    const [value, state] = saved.mock.lastCall!;
    return state === undefined ? value : state;
  };
  return { el, getState };
}

const picked = ['Austria', 'Brazil, south'];

describe('state restore', () => {
  for (const mode of ['multiple', 'json', 'delimited'] as const) {
    it(`brings back every value in ${mode} mode`, async () => {
      const first = await make((el) => {
        el.serializeMode = mode;
        el.value = picked;
      });
      const second = await make((el) => (el.serializeMode = mode));
      second.el.formStateRestoreCallback(first.getState());
      expect(second.el.value).toEqual(picked);
    });

    it(`brings back the values, not the mapped texts, in ${mode} mode`, async () => {
      const code = (el: WarMultiSelect) => {
        el.serializeMode = mode;
        el.submitValue = (_item, value) => String(value).slice(0, 2);
      };
      const first = await make((el) => {
        code(el);
        el.value = picked;
      });
      const second = await make(code);
      second.el.formStateRestoreCallback(first.getState());
      expect(second.el.value).toEqual(picked);
    });

    it(`restores an empty field as empty in ${mode} mode`, async () => {
      const first = await make((el) => (el.serializeMode = mode));
      const second = await make((el) => (el.serializeMode = mode));
      second.el.formStateRestoreCallback(first.getState());
      expect(second.el.value).toEqual([]);
    });
  }

  it('keeps numbers as numbers', async () => {
    const numbers = (el: WarMultiSelect) => (el.options = [1, 2, 3] as never);
    const first = await make((el) => {
      numbers(el);
      el.value = [1, 3] as never;
    });
    const second = await make(numbers);
    second.el.formStateRestoreCallback(first.getState());
    expect(second.el.value).toEqual([1, 3]);
  });

  it('restores without a change event or a visible error', async () => {
    const { el } = await make((el) => (el.required = true));
    const changed = vi.fn();
    el.addEventListener('change', changed);
    el.formStateRestoreCallback(JSON.stringify(picked));
    await el.updateComplete;
    expect(changed).not.toHaveBeenCalled();
    expect(el.shadowRoot?.querySelector('[aria-invalid="true"]')).toBeNull();
  });
});
