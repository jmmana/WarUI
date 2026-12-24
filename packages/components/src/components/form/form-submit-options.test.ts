/** Dirty sends, intents, lifecycle callbacks and abort. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormSubmitHandler } from './form-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Id <input name="id" value="7" /></label>
  <label>Name <input name="name" value="Ana" /></label>
  <label>City <input name="address.city" value="Lima" /></label>
  <label>Zip <input name="address.zip" value="050" /></label>
  <label>Tag <input name="tags[0]" value="a" /></label>
  <button type="submit" data-intent="draft">Draft</button>
  <button type="submit" name="intent" value="publish">Publish</button></form>`;

const create = (props: Partial<WarForm>) => createMounted(props, MARKUP);
const type = (name: string, value: string) =>
  setTyped(`[name="${name}"]`, value);
const getButton = (name: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent === name)!;
const press = async (name: string) => {
  getButton(name).click();
  await updateSettled();
};

function createDeferred<T = unknown>() {
  let resolve!: (value?: T) => void;
  const promise = new Promise<T | undefined>((done) => (resolve = done));
  return { promise, resolve };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a send of only the changed values', () => {
  it('carries the changed branch and alwaysInclude, and drops a revert', async () => {
    const onSubmit = vi.fn();
    await create({ onSubmit, submitMode: 'dirty', alwaysInclude: ['id'] });
    await type('name', 'Bo');
    await type('address.city', 'Cali');
    await type('tags[0]', 'b');
    await emitSubmit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({
      id: '7',
      name: 'Bo',
      address: { city: 'Cali' },
      tags: ['b'],
    });
    await type('name', 'Ana');
    await type('address.city', 'Lima');
    await type('tags[0]', 'a');
    await emitSubmit();
    expect(onSubmit.mock.calls[1]![0]).toEqual({ id: '7' });
  });

  it('compares as the field says, and can skip a send with nothing', async () => {
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      submitMode: 'dirty',
      emptyDirtySubmit: 'skip',
      fields: { name: { isEqual: 'trimmed' } },
    });
    await type('name', 'Ana ');
    await expect(element.submit()).resolves.toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(element.formState.submitStatus).toBe('idle');
  });
});

describe('who submitted', () => {
  it('gives the intent of the button and of submit(intent)', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    const element = await create({ onSubmit });
    await press('Draft');
    await press('Publish');
    await element.submit('publish');
    await updateSettled();
    const intents = onSubmit.mock.calls.map(([, context]) => context.intent);
    expect(intents).toEqual(['draft', 'publish', 'publish']);
    expect(onSubmit.mock.calls[2]![1].submitter).toBe(getButton('Publish'));
    await element.submit('archive');
    expect(onSubmit.mock.calls[3]![1].intent).toBe('archive');
  });

  it('skips the checks for an intent that says so', async () => {
    const onSubmit = vi.fn();
    await create({
      onSubmit,
      validators: { name: () => 'No' },
      validateForIntent: (intent) => intent !== 'draft',
    });
    await press('Publish');
    expect(onSubmit).not.toHaveBeenCalled();
    await press('Draft');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('marks only the submitter busy when asked', async () => {
    const answer = createDeferred();
    await create({
      onSubmit: () => answer.promise,
      pendingOnSubmitterOnly: true,
    });
    await press('Draft');
    expect(getButton('Draft').getAttribute('aria-disabled')).toBe('true');
    expect(getButton('Publish').hasAttribute('aria-disabled')).toBe(false);
    answer.resolve();
    await updateSettled();
    expect(getButton('Draft').hasAttribute('aria-disabled')).toBe(false);
  });
});

describe('the points of a send', () => {
  const trace = (log: string[]): Partial<WarForm> => ({
    onBeforeSubmit: () => void log.push('before'),
    validators: { name: () => void log.push('check') },
    onSubmitStart: () => log.push('start'),
    onSubmit: () => void log.push('send'),
    onSubmitSuccess: () => log.push('success'),
    onSubmitSettled: ({ status }) => log.push(`settled ${status}`),
  });

  it('come in one order', async () => {
    const log: string[] = [];
    await create(trace(log));
    await emitSubmit();
    expect(log).toEqual([
      'before',
      'check',
      'start',
      'send',
      'success',
      'settled success',
    ]);
  });

  it.each([
    ['false', () => false],
    ['a promise of false', () => Promise.resolve(false)],
    [
      'a throw',
      () => {
        throw new Error('listener');
      },
    ],
  ])(
    'are called off by %s, with nothing counted',
    async (_name, onBeforeSubmit) => {
      const report = vi
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);
      const onSubmit = vi.fn();
      const onSubmitStart = vi.fn();
      const element = await create({ onSubmit, onSubmitStart, onBeforeSubmit });
      await expect(element.submit()).resolves.toBe(false);
      expect(onSubmit).not.toHaveBeenCalled();
      expect(onSubmitStart).not.toHaveBeenCalled();
      expect(element.submitCount).toBe(0);
      expect(element.formState.submitStatus).toBe('idle');
      expect(element.submitting).toBe(false);
      report.mockRestore();
    },
  );

  it('wait for a promise that allows, and send once', async () => {
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      onBeforeSubmit: () => Promise.resolve(true),
    });
    await press('Draft');
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(element.submitCount).toBe(1);
  });

  it('send nothing when the form left while the page was asked', async () => {
    const answer = createDeferred<boolean>();
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      onBeforeSubmit: () => answer.promise,
    });
    await press('Draft');
    element.remove();
    answer.resolve(true);
    await updateSettled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('calling a send off', () => {
  it('aborts the signal, says so and drops the late answer', async () => {
    const answer = createDeferred();
    const onSubmit = vi.fn<WarFormSubmitHandler>(() => answer.promise);
    const onSubmitAbort = vi.fn();
    const onSubmitSuccess = vi.fn();
    const onSubmitSettled = vi.fn();
    const element = await create({
      onSubmit,
      onSubmitAbort,
      onSubmitSuccess,
      onSubmitSettled,
    });
    element.abortSubmit!();
    expect(onSubmitAbort).not.toHaveBeenCalled();
    await emitSubmit();
    element.abortSubmit!();
    expect(onSubmit.mock.calls[0]![1].signal.aborted).toBe(true);
    expect(element.formState.submitStatus).toBe('aborted');
    expect(element.submitting).toBe(false);
    answer.resolve(1);
    await updateSettled();
    expect(onSubmitSuccess).not.toHaveBeenCalled();
    expect(onSubmitAbort).toHaveBeenCalledTimes(1);
    expect(onSubmitSettled.mock.calls).toEqual([
      [{ status: 'aborted' }, expect.any(Object)],
    ]);
    expect(element.formState.submitStatus).toBe('aborted');
  });

  it('takes an AbortError of the handler as an abort, not a failure', async () => {
    const onSubmitError = vi.fn();
    const onSubmitAbort = vi.fn();
    const element = await create({
      onSubmit: () => Promise.reject(new DOMException('stop', 'AbortError')),
      onSubmitError,
      onSubmitAbort,
    });
    await expect(element.submit()).resolves.toBe(false);
    expect(element.formState).toMatchObject({
      submitStatus: 'aborted',
      submitFailed: false,
    });
    expect(element.formState.errors).toEqual({});
    expect(onSubmitError).not.toHaveBeenCalled();
    expect(onSubmitAbort).toHaveBeenCalledTimes(1);
  });

  it('lets the handler finish on leaving the page with abortOnUnmount false', async () => {
    const answer = createDeferred();
    const onSubmitSuccess = vi.fn();
    const element = await create({
      onSubmit: () => answer.promise,
      abortOnUnmount: false,
      onSubmitSuccess,
    });
    await emitSubmit();
    element.remove();
    answer.resolve(1);
    await updateSettled();
    expect(onSubmitSuccess).toHaveBeenCalled();
  });
});
