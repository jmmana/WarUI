import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form><input name="a" id="a"><button type="submit">Send</button></form>`;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
// A browser's File has no keys of its own; this test DOM's one does.
const file = (name: string) => {
  const made = new File(['x'], name);
  for (const key of Object.keys(made))
    Object.defineProperty(made, key, { enumerable: false });
  return made;
};
const judge = (value: unknown) =>
  (value as File | undefined)?.name === 'bad' ? 'Refused.' : null;

describe('war-form values that are not text', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('never reuses the answer about one file for another', async () => {
    const ask = vi.fn((value: unknown) => Promise.resolve(judge(value)));
    const form = await createMounted(
      { asyncValidators: { doc: ask }, asyncCache: { ttlMs: 60000 } },
      markup,
    );
    await form.setValue('doc', file('good'));
    expect((await form.validate()).errors).toEqual({});
    await form.setValue('doc', file('bad'));
    expect((await form.validate()).errors).toEqual({ doc: ['Refused.'] });
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('checks the second file after its pause', async () => {
    const form = await createMounted(
      { validators: { doc: judge }, validateOn: 'change', debounceMs: 10 },
      markup,
    );
    await form.setValue('doc', file('good'));
    await sleep(30);
    await form.setValue('doc', file('bad'));
    await sleep(30);
    expect(form.getFieldState('doc').error).toBe('Refused.');
  });

  it('checks and sends a form that holds a BigInt and a circular object', async () => {
    const onSubmit = vi.fn();
    const loop: Record<string, unknown> = { id: 1 };
    loop['self'] = loop;
    const form = await createMounted(
      {
        onSubmit,
        validators: { big: () => null },
        asyncValidators: { loop: () => Promise.resolve(null) },
        debounceMs: 5,
        validateOn: 'change',
      },
      markup,
    );
    await form.setValue('big', 10n);
    await form.setValue('loop', loop);
    await sleep(20);
    expect((await form.validate()).errors).toEqual({});
    await setTyped('#a', 'x');
    await emitSubmit();
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps submitTimeoutMs over the checks of a value changed meanwhile', async () => {
    const onSubmit = vi.fn();
    const form = await createMounted(
      {
        onSubmit,
        submitTimeoutMs: 30,
        onAsyncFailure: 'ignore',
        asyncValidators: { a: () => new Promise(() => {}) },
      },
      markup,
    );
    await setTyped('#a', 'one');
    await emitSubmit();
    await form.setValue('a', 'two', { validate: false });
    await sleep(150);
    await updateSettled();
    expect(form.submitting).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('freezes no object of the app while a validator reads it', async () => {
    const made = file('good');
    const form = await createMounted({ validators: { doc: judge } }, markup);
    await form.setValue('doc', made);
    await form.validate();
    expect(Object.isFrozen(made)).toBe(false);
  });
});

class Money {
  constructor(public amount: number) {}
}

describe('war-form dirty state of values that are not plain data', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it.each([
    ['File', file('a'), file('b')],
    ['Map', new Map([[1, 2]]), new Map([[1, 3]])],
    ['Set', new Set([1]), new Set([2])],
    ['class instance', new Money(1), new Money(2)],
  ])('sees one %s replaced by another', async (_name, first, second) => {
    // With `fields` set, the dirty state is read path by path.
    const form = await createMounted(
      { initialValues: { doc: first, list: [first] }, fields: { doc: {} } },
      markup,
    );
    expect(form.isDirty).toBe(false);
    await form.setValue('doc', second);
    expect(form.isDirty).toBe(true);
    expect(form.getDirtyValues()['doc']).toBe(second);
    await form.setValue('doc', first);
    expect(form.isDirty).toBe(false);
    await form.setValue('list', [second]);
    const items = form.getDirtyValues({ arrayPolicy: 'items' })['list'];
    expect((items as unknown[])[0]).toBe(second);
  });

  it.each([
    ['given', (values: object) => values],
    ['loaded', (values: object) => () => Promise.resolve(values)],
  ])(
    'keeps its own copy of an instance %s as the start',
    async (_how, wrap) => {
      const mine = new Money(1);
      const form = await createMounted(
        { initialValues: wrap(mine) as never },
        markup,
      );
      await sleep(20);
      expect(form.getValue('amount')).toBe(1);
      await form.setValue('amount', 2);
      expect([form.isDirty, mine.amount]).toEqual([true, 1]);
      expect(form.getDirtyValues()).toEqual({ amount: 2 });
    },
  );
});
