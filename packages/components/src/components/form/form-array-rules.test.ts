import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const row = (at: number) => `<input name="guests[${at}].email" id="g${at}">`;
const markup = `<form><fieldset data-war-array="guests" id="guests">
<legend>Guests</legend>${row(0)}${row(1)}${row(2)}</fieldset>
<button type="submit">Send</button></form>`;

const guests = [
  { id: 'a', email: 'a@b.co' },
  { id: 'b', email: 'bad' },
  { id: 'c', email: 'a@b.co' },
];

const list = {
  itemKey: 'id',
  itemLabel: 'Guest',
  itemRules: { email: { required: true, email: true } },
  rules: { minItems: 1, maxItems: 2, unique: 'email' },
};

type Form = Awaited<ReturnType<typeof createMounted>>;

/** Rows drawn from the values, as a page does with `fieldArray()`. */
function renderRows(form: Form): void {
  const set = form.querySelector('fieldset')!;
  const count = (form.getValue('guests') as unknown[]).length;
  for (const input of set.querySelectorAll('input')) {
    const at = Number(/\d+/.exec(input.name));
    if (at >= count) input.remove();
  }
}

async function mount(extra = {}) {
  const form = await createMounted(
    {
      fields: { guests: list },
      initialValues: { guests: structuredClone(guests) },
      validateOn: 'change',
      ...extra,
    },
    markup,
  );
  await updateSettled();
  return form;
}

const getErrors = (form: Form) => form.getErrors();

describe('war-form rows', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    setDevMode(false);
  });

  it('checks rows and the list, saying the row', async () => {
    const form = await mount();
    await emitSubmit();
    const errors = getErrors(form);
    expect(errors['guests[1].email']![0]).toMatch(/^Guest 2: /);
    expect(errors['guests[2].email']).toEqual([
      'Guest 3: Each item must be different.',
    ]);
    expect(errors['guests[0].email']).toBeUndefined();
    expect(errors['guests']).toEqual(['Add no more than 2 items.']);
    const container = form.querySelector('#guests')!;
    expect(
      container.querySelector(':scope > [data-war-error]')!.textContent,
    ).toBe('Add no more than 2 items.');
    // The other row changes: the one that repeated it is checked again.
    await setTyped('#g0', 'z@b.co');
    expect(getErrors(form)['guests[2].email']).toBeUndefined();
  });

  it('keeps each error with its row when rows move or leave', async () => {
    const seen = vi.fn<(event: Event) => void>();
    const form = await mount();
    form.addEventListener('war-form-field-validated', seen);
    await emitSubmit();
    const wrong = getErrors(form)['guests[1].email']!;
    expect(
      seen.mock.calls
        .map(
          ([event]) =>
            (event as CustomEvent<{ path: string; itemKey?: string }>).detail,
        )
        .find((detail) => detail.path === 'guests[1].email')!.itemKey,
    ).toBe('b');
    await form.fieldArray('guests').move(1, 0);
    const moved = wrong.map((text) => text.replace('Guest 2', 'Guest 1'));
    expect(getErrors(form)['guests[0].email']).toEqual(moved);
    await form.fieldArray('guests').remove(0);
    renderRows(form);
    await updateSettled();
    expect(Object.values(getErrors(form)).flat()).not.toContain(moved[0]);
    expect(form.getFieldState('guests[0].email').errors).toEqual([]);
  });

  it('follows itemKey when the whole list is set', async () => {
    const form = await mount();
    await emitSubmit();
    const wrong = getErrors(form)['guests[1].email']!;
    await form.setValue('guests', [guests[1], guests[0], guests[2]], {
      validate: false,
    });
    expect(getErrors(form)['guests[0].email']).toEqual(wrong);
  });

  it('cancels the check of a removed row and restarts a moved one', async () => {
    const signals: [string, AbortSignal][] = [];
    const ask = (value: unknown, _: unknown, signal: AbortSignal) => {
      signals.push([String(value), signal]);
      return new Promise(() => {});
    };
    const form = await mount({
      fields: {
        guests: { itemKey: 'id' },
        'guests[].email': { asyncValidators: [ask] },
      },
    });
    await setTyped('#g0', 'x@b.co');
    await form.fieldArray('guests').move(0, 1);
    await updateSettled();
    expect(signals[0]![1].aborted).toBe(true);
    expect(signals.at(-1)![0]).toBe('x@b.co');
    expect(signals.at(-1)![1].aborted).toBe(false);
    await form.fieldArray('guests').remove(1);
    await updateSettled();
    expect(signals.at(-1)![1].aborted).toBe(true);
    expect(form.pending).toBe(false);
  });

  it('asks for a row when the last one leaves, and warns about bad keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setDevMode(true);
    const form = await mount();
    for (let at = 0; at < 3; at++) await form.fieldArray('guests').remove(0);
    renderRows(form);
    await updateSettled();
    expect(getErrors(form)['guests']).toEqual(['Add at least 1 items.']);
    await form.setValue('guests', [{ id: 'x' }, { id: 'x' }]);
    await form.setValue('guests', [{ id: 'x' }, { id: 'x' }, { id: 'y' }]);
    expect(warn.mock.calls.flat().join(' ')).toContain('unique "id"');
  });
});
