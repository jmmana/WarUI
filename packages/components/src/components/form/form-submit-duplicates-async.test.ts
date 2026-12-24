/** Duplicate submits while the first one is still in its async checks. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<form><input name="name" value="a" /><button type="submit">Order</button></form>`;
const later = (ms = 40) => new Promise((done) => setTimeout(done, ms));
const type = (value: string) => setTyped('[name="name"]', value);

/** An async check that refuses `bad`, and a server that records what it gets. */
async function create(props: Partial<WarForm> = {}) {
  const sent: unknown[] = [];
  const onSubmitIgnored = vi.fn();
  const onInvalidSubmit = vi.fn();
  const element = await createMounted(
    {
      onSubmit: (values) => void sent.push(values['name']),
      onSubmitIgnored,
      onInvalidSubmit,
      validators: {
        name: async (value) => {
          await later(20);
          return value === 'bad' ? 'No' : undefined;
        },
      },
      ...props,
    },
    MARKUP,
  );
  return { element, sent, onSubmitIgnored, onInvalidSubmit };
}

/** What a `submit()` answered, or `open` when it never did. */
const answer = (submit: Promise<boolean>) =>
  Promise.race([submit, later(400).then(() => 'open')]);

async function settle() {
  await later(150);
  await updateSettled();
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('queueLatest while the first is being checked', () => {
  const strategy = { duplicateSubmitStrategy: 'queueLatest' } as const;

  it('sends the waiting one when the first turns out invalid', async () => {
    const { element, sent } = await create(strategy);
    await type('bad');
    const first = element.submit();
    await type('good');
    const second = element.submit();
    await expect(answer(first)).resolves.toBe(false);
    await expect(answer(second)).resolves.toBe(true);
    expect(sent).toEqual(['good']);
  });

  it('answers both when both are invalid', async () => {
    const { element, sent, onInvalidSubmit } = await create(strategy);
    await type('bad');
    const first = element.submit();
    const second = element.submit();
    await expect(answer(first)).resolves.toBe(false);
    await expect(answer(second)).resolves.toBe(false);
    expect(sent).toEqual([]);
    expect(onInvalidSubmit).toHaveBeenCalledTimes(2);
  });

  it('sends it when onBeforeSubmit stops the first', async () => {
    const onBeforeSubmit = vi.fn().mockReturnValue(true);
    onBeforeSubmit.mockReturnValueOnce(Promise.resolve(false));
    const { element, sent } = await create({ ...strategy, onBeforeSubmit });
    const first = element.submit();
    const second = element.submit();
    await expect(answer(first)).resolves.toBe(false);
    await expect(answer(second)).resolves.toBe(true);
    expect(sent).toEqual(['a']);
  });

  it('sends the first and the last', async () => {
    const { element, sent, onSubmitIgnored } = await create(strategy);
    const first = element.submit();
    const second = element.submit();
    const third = element.submit();
    await expect(answer(first)).resolves.toBe(true);
    await expect(answer(second)).resolves.toBe(false);
    await expect(answer(third)).resolves.toBe(true);
    expect(sent).toHaveLength(2);
    expect(onSubmitIgnored).toHaveBeenCalledTimes(1);
  });
});

describe('allow while the first is being checked', () => {
  it('sends every one', async () => {
    const { element, sent, onSubmitIgnored } = await create({
      duplicateSubmitStrategy: 'allow',
    });
    const all = [element.submit(), element.submit(), element.submit()];
    for (const one of all) await expect(answer(one)).resolves.toBe(true);
    expect(sent).toHaveLength(3);
    expect(onSubmitIgnored).not.toHaveBeenCalled();
    expect(element.formState.acceptedSubmitCount).toBe(3);
  });
});

describe('a waiting one with an async check', () => {
  const strategy = { duplicateSubmitStrategy: 'queueLatest' } as const;

  /** The first is on its way, held by the server, and one more is asked. */
  async function createWaiting(name: string) {
    let finish!: () => void;
    const sent: unknown[] = [];
    const made = await create({
      ...strategy,
      onSubmit: (values) => {
        sent.push(values['name']);
        return new Promise<void>((done) => (finish = done));
      },
    });
    void made.element.submit();
    await settle();
    await type(name);
    const second = made.element.submit();
    return { ...made, sent, second, finish: () => finish() };
  }

  it('says that it is invalid, and sends nothing more', async () => {
    const made = await createWaiting('bad');
    await settle();
    expect(made.onInvalidSubmit).toHaveBeenCalledTimes(1);
    made.finish();
    await expect(answer(made.second)).resolves.toBe(false);
    expect(made.sent).toEqual(['a']);
  });

  it.each([
    ['abortSubmit()', (element: WarForm) => element.abortSubmit!()],
    ['reset()', (element: WarForm) => void element.reset()],
  ])('is dropped by %s while still unanswered', async (_name, stop) => {
    const made = await createWaiting('good');
    made.finish();
    await later(0);
    stop(made.element);
    await expect(answer(made.second)).resolves.toBe(false);
    await settle();
    expect(made.sent).toEqual(['a']);
  });
});
