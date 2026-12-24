/** The life of a submit: gate, state, callbacks and server errors. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarFormSubmitHandler } from './form-types.js';
import type { WarForm } from './war-form.js';
import {
  createMounted,
  emitSubmit,
  getField,
  getLines,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form action="/save">
  <label>Name <input name="name" value="Ana" /></label>
  <label>City <input name="address.city" /></label>
  <button type="submit">Send</button></form>`;

function createDeferred<T = unknown>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((done, failed) => {
    resolve = done;
    reject = failed;
  });
  return { promise, resolve, reject };
}

const createWithHandler = (props: Partial<WarForm>, markup = MARKUP) =>
  createMounted(props, markup);

/** Submits and says whether the browser was stopped from sending. */
async function isStoppedAfterSubmit(element: WarForm) {
  let isStopped = false;
  element.addEventListener('submit', (event) => {
    isStopped = event.defaultPrevented;
    event.preventDefault();
  });
  await emitSubmit();
  return isStopped;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('the submit gate', () => {
  it('calls onSubmit once with the values by name and the event', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    await createWithHandler({ onSubmit });
    await emitSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [values, context] = onSubmit.mock.calls[0]!;
    expect(values).toEqual({ name: 'Ana', address: { city: '' } });
    expect(context.event).toBeInstanceOf(Event);
    expect(context.event?.type).toBe('submit');
  });

  it('gives the same values to a submit from code, to the latest handler', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const element = await createWithHandler({ onSubmit: first });
    element.onSubmit = second;
    await element.submit();
    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls[0]![0]).toEqual({
      name: 'Ana',
      address: { city: '' },
    });
  });

  it('sends nothing but an empty object without fields', async () => {
    const onSubmit = vi.fn();
    await createWithHandler({ onSubmit }, '<form><button>Send</button></form>');
    await emitSubmit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({});
  });

  it('prevents the browser from sending unless it is turned off', async () => {
    expect(
      await isStoppedAfterSubmit(
        await createWithHandler({ onSubmit: vi.fn() }),
      ),
    ).toBe(true);
    const element = await createWithHandler({
      onSubmit: vi.fn(),
      preventDefaultOnSubmit: false,
    });
    expect(await isStoppedAfterSubmit(element)).toBe(false);
  });

  it('warns of a field without a name and leaves it out', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setDevMode(true);
    const onSubmit = vi.fn();
    await createWithHandler(
      { onSubmit },
      '<form><input value="x" /><button>Send</button></form>',
    );
    await emitSubmit();
    expect(onSubmit.mock.calls[0]![0]).toEqual({});
    expect(warn.mock.calls.flat().join(' ')).toContain('without a name');
    setDevMode(false);
    warn.mockRestore();
  });

  it('warns once, and not for disabled fields or those of another component', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setDevMode(true);
    const count = () =>
      warn.mock.calls.flat().join(' ').split('without a name').length - 1;
    const quiet = `<form><input disabled /><fieldset disabled><input /></fieldset>
      <war-other><input /></war-other><button>Send</button></form>`;
    await createWithHandler({ onSubmit: vi.fn() }, quiet);
    await emitSubmit();
    expect(count()).toBe(0);
    await createWithHandler(
      { onSubmit: vi.fn() },
      '<form><input /><button>Send</button></form>',
    );
    await emitSubmit();
    await emitSubmit();
    expect(count()).toBe(1);
    setDevMode(false);
    warn.mockRestore();
  });
});

describe('the submit state', () => {
  it('reports a callback of the page that throws, and stops nothing else', async () => {
    const report = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const thrown = new Error('page code');
    const fail = () => {
      throw thrown;
    };
    const element = await createWithHandler({
      onSubmit: () => 1,
      onSubmitSuccess: fail,
    });
    await expect(element.submit()).resolves.toBe(true);
    element.onSubmit = () => ({ errors: { '': 'No' } });
    element.onSubmitError = fail;
    await expect(element.submit()).resolves.toBe(false);
    await updateSettled();
    expect(
      report.mock.calls.filter(([error]) => error === thrown),
    ).toHaveLength(2);
    report.mockRestore();
  });

  it('goes idle, pending, success and keeps what the handler answered', async () => {
    const answer = createDeferred();
    const onSubmitSuccess = vi.fn();
    const element = await createWithHandler({
      onSubmit: () => answer.promise,
      onSubmitSuccess,
    });
    expect(element.formState.submitStatus).toBe('idle');
    await emitSubmit();
    expect(element.formState.submitStatus).toBe('pending');
    expect(element.formElement!.getAttribute('aria-busy')).toBe('true');
    answer.resolve({ id: 7 });
    await updateSettled();
    expect(element.formState).toMatchObject({
      submitStatus: 'success',
      submitSucceeded: true,
      submitFailed: false,
      submitResult: { id: 7 },
      isSubmitting: false,
    });
    expect(element.formElement!.hasAttribute('aria-busy')).toBe(false);
    expect(onSubmitSuccess).toHaveBeenCalledWith(
      { id: 7 },
      element.getValues(),
    );
  });

  it('succeeds with no answer, and never shows a sync handler as busy', async () => {
    const element = await createWithHandler({ onSubmit: () => undefined });
    await emitSubmit();
    expect(element.formState.submitStatus).toBe('success');
    expect(element.formState.submitResult).toBeUndefined();
    expect(element.formElement!.hasAttribute('aria-busy')).toBe(false);
  });

  it('forgets success at the next change only with clearSuccessOnChange', async () => {
    const element = await createWithHandler({ onSubmit: () => 1 });
    await emitSubmit();
    await setTyped('input[name="name"]', 'Bo');
    expect(element.formState.submitSucceeded).toBe(true);
    element.clearSuccessOnChange = true;
    await setTyped('input[name="name"]', 'Cy');
    expect(element.formState.submitSucceeded).toBe(false);
    expect(element.formState.submitStatus).toBe('success');
  });

  it('keeps the reason of a failure, the values and the dirty state', async () => {
    const onSubmitError = vi.fn();
    const element = await createWithHandler({
      onSubmit: () => {
        // Any value can be thrown, not only an Error.
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw 'offline';
      },
      onSubmitError,
    });
    await setTyped('input[name="name"]', 'Bo');
    await emitSubmit();
    expect(element.formState).toMatchObject({
      submitStatus: 'error',
      submitErrorKind: 'exception',
      submitError: 'offline',
      submitFailed: true,
      submitSucceeded: false,
      isDirty: true,
    });
    expect(element.getValue('name')).toBe('Bo');
    expect(onSubmitError).toHaveBeenCalledWith('offline', element.getValues());
  });

  it('applies the messages the handler answers, by path, until the field changes', async () => {
    const answer = {
      errors: { 'address.city': 'Unknown city', other: 'Try later' },
    };
    const onSubmitError = vi.fn();
    const element = await createWithHandler({
      onSubmit: () => answer,
      onSubmitError,
    });
    await emitSubmit();
    expect(element.formState.submitErrorKind).toBe('server-errors');
    expect(element.formState.submitError).toBe(answer);
    expect(getLines().join(' ')).toContain('Unknown city');
    expect(element.formState.errors['']).toEqual(['Try later']);
    expect(document.activeElement).toBe(getField('input[name="address.city"]'));
    expect(onSubmitError).toHaveBeenCalledWith(answer, element.getValues());
    await setTyped('input[name="address.city"]', 'Lima');
    expect(element.formState.errors['address.city']).toBeUndefined();
  });

  it('does not show an earlier result for a submit the rules stop', async () => {
    const onSubmit = vi.fn(() => 'saved');
    const onInvalidSubmit = vi.fn();
    const element = await createWithHandler({ onSubmit, onInvalidSubmit });
    await emitSubmit();
    element.validators = {
      name: (value) => (value ? undefined : 'Say a name'),
    };
    await setTyped('input[name="name"]', '');
    await emitSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(element.formState).toMatchObject({
      submitStatus: 'idle',
      submitSucceeded: false,
      submitFailed: false,
      submitResult: undefined,
      submitCount: 2,
    });
    expect(onInvalidSubmit.mock.calls[0]![1]).toEqual(element.getValues());
  });

  it('is idle again after reset, also for an answer that comes late', async () => {
    const answer = createDeferred();
    const element = await createWithHandler({ onSubmit: () => answer.promise });
    await emitSubmit();
    void element.reset();
    await updateSettled();
    // The handler still runs: nothing may be sent again yet.
    expect(element.formState.submitStatus).toBe('pending');
    answer.resolve(1);
    await updateSettled();
    expect(element.formState).toMatchObject({
      submitStatus: 'idle',
      submitSucceeded: false,
      submitResult: undefined,
      submitCount: 0,
    });
  });

  it('says aborted when the form leaves the page, and reports nothing', async () => {
    const answer = createDeferred();
    const onSubmitSuccess = vi.fn();
    const element = await createWithHandler({
      onSubmit: () => answer.promise,
      onSubmitSuccess,
    });
    await emitSubmit();
    element.remove();
    answer.resolve(1);
    await updateSettled();
    expect(element.formState.submitStatus).toBe('aborted');
    expect(onSubmitSuccess).not.toHaveBeenCalled();
  });
});
