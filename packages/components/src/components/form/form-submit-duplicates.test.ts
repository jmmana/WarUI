/** A submit while one is on its way: ignored, queued or allowed. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormSubmitHandler } from './form-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  getField,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form><input name="name" value="a" /><button type="submit">Order</button></form>`;

/** A handler whose every call waits to be answered. */
function createServer() {
  const open: {
    values: Record<string, unknown>;
    answer: (failure?: Error) => void;
  }[] = [];
  const handler: WarFormSubmitHandler = (values) =>
    new Promise((resolve, reject) => {
      open.push({
        values,
        answer: (failure) => (failure ? reject(failure) : resolve(values)),
      });
    });
  return { open, handler };
}

async function create(props: Partial<WarForm>) {
  const server = createServer();
  const onSubmitIgnored = vi.fn();
  const element = await createMounted(
    { onSubmit: server.handler, onSubmitIgnored, ...props },
    MARKUP,
  );
  return { element, server, onSubmitIgnored };
}

const click = () => getField('button').click();
const type = (value: string) => setTyped('[name="name"]', value);
const names = (server: ReturnType<typeof createServer>) =>
  server.open.map((call) => call.values['name']);

/** Five clicks, the name one letter longer before each. */
async function rapidFire() {
  for (const name of ['b', 'bc', 'bcd', 'bcde', 'bcdef']) {
    await type(name);
    click();
  }
  await updateSettled();
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('ignore, the default', () => {
  it('has one in flight and tells each one it drops', async () => {
    const { element, server, onSubmitIgnored } = await create({});
    await rapidFire();
    await expect(element.submit()).resolves.toBe(false);
    expect(names(server)).toEqual(['b']);
    expect(onSubmitIgnored).toHaveBeenCalledTimes(5);
    expect(element.formState.acceptedSubmitCount).toBe(1);
    expect(element.submitCount).toBe(1);
  });

  it('takes two clicks of the same tick as one', async () => {
    const { server, onSubmitIgnored } = await create({});
    click();
    getField<HTMLFormElement>('form').requestSubmit();
    await updateSettled();
    expect(server.open).toHaveLength(1);
    expect(onSubmitIgnored).toHaveBeenCalledTimes(1);
  });

  it('counts only attempts that passed, and none after reset', async () => {
    const { element } = await create({ validators: { name: () => 'No' } });
    click();
    await updateSettled();
    expect([
      element.submitCount,
      element.formState.acceptedSubmitCount,
    ]).toEqual([1, 0]);
    element.validators = {};
    click();
    await updateSettled();
    expect(element.formState.acceptedSubmitCount).toBe(1);
    await element.reset();
    expect(element.formState.acceptedSubmitCount).toBe(0);
  });
});

describe('queueLatest', () => {
  const strategy = { duplicateSubmitStrategy: 'queueLatest' } as const;

  it.each([
    ['success', undefined],
    ['a failure', new Error('down')],
  ])('sends the last one, as it was then, after %s', async (_name, failure) => {
    const { element, server, onSubmitIgnored } = await create(strategy);
    await rapidFire();
    await type('later');
    server.open[0]!.answer(failure);
    await updateSettled();
    await updateSettled();
    expect(names(server)).toEqual(['b', 'bcdef']);
    expect(onSubmitIgnored).toHaveBeenCalledTimes(3);
    server.open[1]!.answer();
    await updateSettled();
    expect(server.open).toHaveLength(2);
    expect(element.formState.acceptedSubmitCount).toBe(2);
    expect(element.formState.submitStatus).toBe('success');
  });

  it('answers submit() when its own send ends', async () => {
    const { element, server } = await create(strategy);
    const first = element.submit();
    await updateSettled();
    const second = element.submit();
    server.open[0]!.answer();
    await expect(first).resolves.toBe(true);
    await updateSettled();
    await updateSettled();
    server.open[1]!.answer(new Error('down'));
    await expect(second).resolves.toBe(false);
  });

  it('does not queue what the checks stop', async () => {
    const onInvalidSubmit = vi.fn();
    const { server } = await create({
      ...strategy,
      onInvalidSubmit,
      validators: { name: (value) => (value ? undefined : 'Say a name') },
    });
    click();
    await updateSettled();
    await type('');
    click();
    await updateSettled();
    server.open[0]!.answer();
    await updateSettled();
    expect(server.open).toHaveLength(1);
    expect(onInvalidSubmit).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['abortSubmit()', (element: WarForm) => element.abortSubmit!()],
    ['reset()', (element: WarForm) => void element.reset()],
    ['leaving the page', (element: WarForm) => element.remove()],
  ])('drops the waiting one on %s', async (_name, stop) => {
    const { element, server } = await create(strategy);
    click();
    await updateSettled();
    const waiting = element.submit();
    stop(element);
    server.open[0]!.answer();
    await expect(waiting).resolves.toBe(false);
    await updateSettled();
    expect(server.open).toHaveLength(1);
  });
});

describe('allow', () => {
  it('sends every one and stays pending until the last ends', async () => {
    const { element, server, onSubmitIgnored } = await create({
      duplicateSubmitStrategy: 'allow',
    });
    await rapidFire();
    expect(server.open).toHaveLength(5);
    expect(onSubmitIgnored).not.toHaveBeenCalled();
    server.open[4]!.answer();
    await updateSettled();
    expect(element.formState.isSubmitting).toBe(true);
    expect(element.formState.submitStatus).toBe('success');
    for (const call of server.open.slice(0, 4)) call.answer(new Error('old'));
    await updateSettled();
    expect(element.formState.isSubmitting).toBe(false);
    // The last one started says how it ended.
    expect(element.formState.submitStatus).toBe('success');
    expect(element.formState.acceptedSubmitCount).toBe(5);
  });

  it('calls all of them off at once', async () => {
    const onSubmitAbort = vi.fn();
    const { element } = await create({
      duplicateSubmitStrategy: 'allow',
      onSubmitAbort,
    });
    await rapidFire();
    element.abortSubmit!();
    expect(element.formState.submitStatus).toBe('aborted');
    expect(element.formState.isSubmitting).toBe(false);
    expect(onSubmitAbort).toHaveBeenCalledTimes(1);
  });
});
