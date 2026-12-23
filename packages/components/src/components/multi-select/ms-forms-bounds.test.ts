// MULT-A15: the count limits, the error link and the mapped form texts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
import { WarMultiSelect } from './war-multi-select.js';

afterEach(() => document.body.replaceChildren());

/** A field that records the flags and the entries it gives the form. */
async function make(setup: (el: WarMultiSelect) => void) {
  const el = new WarMultiSelect();
  const saved = vi.fn<(value: unknown) => void>();
  const flags = vi.fn<(flags: ValidityStateFlags) => void>();
  Object.defineProperty(el, 'internals', {
    value: { form: null, setFormValue: saved, setValidity: flags },
  });
  el.name = 'tags';
  el.options = ['a', 'b', 'c', 'd'];
  setup(el);
  document.body.append(el);
  await loadFeature(el, 'errors');
  el.requestUpdate();
  await el.updateComplete;
  const set = async (value: string[]) => {
    el.value = value;
    await el.updateComplete;
    return flags.mock.lastCall![0];
  };
  const entries = () => [
    ...((saved.mock.lastCall?.[0] as FormData | null) ?? []),
  ];
  return { el, set, entries };
}

describe('count limits (F04)', () => {
  it('flags the values below, at and above the limits', async () => {
    const { el, set } = await make((e) => {
      e.minSelected = 2;
      e.maxSelected = 3;
      e.maxBehavior = 'flag';
    });
    expect(await set(['a'])).toMatchObject({
      rangeUnderflow: true,
      rangeOverflow: false,
    });
    expect(el.validationMessage).toContain('2');
    expect(await set(['a', 'b'])).toEqual({});
    expect(await set(['a', 'b', 'c'])).toEqual({});
    expect(await set(['a', 'b', 'c', 'd'])).toMatchObject({
      rangeOverflow: true,
    });
  });

  it('asks an empty field for a value only when it is required', async () => {
    const { el, set } = await make((e) => (e.minSelected = 2));
    expect(await set([])).toEqual({});
    el.required = true;
    await el.updateComplete;
    expect(await set([])).toEqual({ valueMissing: true });
  });
});

describe('error link (F05)', () => {
  it('describes the input with the error while it shows', async () => {
    const { el } = await make((e) => {
      e.required = true;
      e.validateOn = 'change';
    });
    const input = () => el.shadowRoot!.querySelector('[part=input]')!;
    el.markAsTouched();
    await el.updateComplete;
    const error = el.shadowRoot!.querySelector('[part~="error"]')!;
    expect(input().getAttribute('aria-describedby')).toContain(error.id);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    el.errorPlacement = 'none';
    await el.updateComplete;
    expect(input().hasAttribute('aria-describedby')).toBe(false);
    expect(input().getAttribute('aria-invalid')).toBe('true');
  });
});

describe('mapped form texts (F17)', () => {
  it('submits what submitValue returns and keeps the values', async () => {
    const { el, entries } = await make((e) => {
      e.value = ['a', 'b'];
      e.submitValue = (_item, value) => `id-${String(value)}`;
    });
    expect(entries()).toEqual([
      ['tags', 'id-a'],
      ['tags', 'id-b'],
    ]);
    expect(el.value).toEqual(['a', 'b']);
  });
});

describe('invalid entries (F18)', () => {
  it('keeps the typed text of a rejected entry and flags an orphan value', async () => {
    const { el, set } = await make((e) => {
      e.allowCreate = true;
      e.createPattern = '^[a-z]+$';
      e.allowOrphans = false;
      e.validateOn = 'change';
    });
    const input =
      el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    input.value = 'Hello World';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await el.updateComplete;
    expect(el.value).toEqual([]);
    expect(input.value).toBe('Hello World');
    expect(await set(['stale'])).toMatchObject({ patternMismatch: true });
  });
});
