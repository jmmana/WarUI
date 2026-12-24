/** Transforms, the timeout and sending again (FORM-A12 F10, F15, F16). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarFormSubmitHandler } from './form-types.js';
import { SubmitTimeoutError } from './exports.js';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value=" Ana " /></label>
  <label>Age <input name="age" value="7" /></label>
  <button type="submit">Send</button></form>`;

const RAW = { name: ' Ana ', age: '7' };

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('transforms', () => {
  it('runs the steps in order on a copy and keeps the raw values', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>();
    const element = await createMounted(
      {
        onSubmit,
        transformValues: (values) => {
          values.name = String(values.name).trim();
          return values;
        },
        transformPipeline: [
          (values) =>
            Promise.resolve({ ...values, name: `${String(values.name)}!` }),
          () => undefined,
          (values) => ({ ...values, age: Number(values.age) }),
        ],
      },
      MARKUP,
    );
    expect(await element.submit()).toBe(true);
    await updateSettled();
    const [values, context] = onSubmit.mock.calls[0]!;
    expect(values).toEqual({ name: 'Ana!', age: 7 });
    expect(context.rawValues).toEqual(RAW);
    expect(element.formState.values).toEqual(RAW);
  });

  it('starts the handler at once when no step is async', async () => {
    const onSubmit = vi.fn();
    await createMounted(
      { onSubmit, transformValues: (values) => values },
      MARKUP,
    );
    document.querySelector<HTMLButtonElement>('button')!.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('ends in failure when a step throws', async () => {
    const onSubmit = vi.fn();
    const onSubmitError = vi.fn();
    const element = await createMounted(
      {
        onSubmit,
        onSubmitError,
        transformValues: () => {
          throw new Error('bad date');
        },
      },
      MARKUP,
    );
    await emitSubmit();
    await updateSettled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(element.formState.submitStatus).toBe('error');
    expect(onSubmitError.mock.calls[0]![0]).toHaveProperty(
      'message',
      'bad date',
    );
  });
});

describe('submitTimeout', () => {
  it('aborts the signal and ends as a timeout', async () => {
    let signal: AbortSignal | undefined;
    const onSubmitError = vi.fn();
    const element = await createMounted(
      {
        submitTimeout: 20,
        onSubmitError,
        onSubmit: (_values, context) => {
          signal = context.signal;
          return new Promise(() => {});
        },
      },
      MARKUP,
    );
    await element.submit();
    await updateSettled();
    expect(signal?.aborted).toBe(true);
    expect(element.formState.submitStatus).toBe('error');
    expect(element.formState.submitErrorKind).toBe('timeout');
    expect(onSubmitError.mock.calls[0]![0]).toBeInstanceOf(SubmitTimeoutError);
    expect(element.formState.errors['']?.join(' ')).toContain('too long');
    expect(element.canRetry).toBe(true);
  });

  it('leaves a handler that answers in time, and 0 sets no limit', async () => {
    const element = await createMounted(
      {
        submitTimeout: 500,
        onSubmit: () => new Promise((done) => setTimeout(done, 5, 'ok')),
      },
      MARKUP,
    );
    await element.submit();
    expect(element.formState.submitResult).toBe('ok');
    element.submitTimeout = 0;
    await element.submit();
    expect(element.formState.submitStatus).toBe('success');
  });
});

describe('retrySubmit', () => {
  async function createFailing(retryPayload: 'current' | 'previous') {
    const onSubmit = vi.fn<WarFormSubmitHandler>().mockRejectedValueOnce('no');
    const element = await createMounted({ onSubmit, retryPayload }, MARKUP);
    expect(element.canRetry).toBe(false);
    await element.submit();
    await updateSettled();
    expect(element.canRetry).toBe(true);
    await setTyped('[name="name"]', 'Eva');
    return { element, onSubmit };
  }

  it('sends the failed values again with `previous`', async () => {
    const { element, onSubmit } = await createFailing('previous');
    expect(await element.retrySubmit!()).toBe(true);
    expect(onSubmit.mock.calls[1]![0]).toEqual(onSubmit.mock.calls[0]![0]);
    expect(element.formState.submitStatus).toBe('success');
    expect(element.canRetry).toBe(false);
  });

  it('sends the values of now with `current`', async () => {
    const { element, onSubmit } = await createFailing('current');
    expect(await element.retrySubmit!()).toBe(true);
    expect(onSubmit.mock.calls[1]![0]).toEqual({ name: 'Eva', age: '7' });
    expect(element.lastSubmission?.values).toEqual({ name: 'Eva', age: '7' });
  });

  it('does not send twice, nor after a reset', async () => {
    const { element, onSubmit } = await createFailing('previous');
    onSubmit.mockImplementation(() => new Promise(() => {}));
    void element.retrySubmit!();
    expect(await element.retrySubmit!()).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(2);
    element.abortSubmit!();
    expect(element.canRetry).toBe(true);
    await element.reset();
    expect(element.canRetry).toBe(false);
    expect(element.lastSubmission).toBeUndefined();
  });
});
