/** Trying again by itself and answers that come too late (FORM-A12 F17, F21). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getRetryDelay } from './form-submit-auto.js';
import type { WarFormSubmitHandler } from './form-types.js';
import { createMounted, setTyped, updateSettled } from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <button type="submit">Send</button></form>`;

const fail = () => Promise.reject(new Error('offline'));
const POLICY = { maxAttempts: 4, baseDelay: 100, jitter: false };

/** Sends on fake timers; the promise says whether it was accepted. */
async function createSending(props: object) {
  const element = await createMounted(props, MARKUP);
  vi.useFakeTimers();
  const sent = element.submit();
  await vi.advanceTimersByTimeAsync(0);
  return { element, sent };
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('retryPolicy', () => {
  it('waits twice as long each time, never past maxDelay', () => {
    const policy = { baseDelay: 100, maxDelay: 500, jitter: false };
    const delays = [0, 1, 2, 3, 9].map((n) => getRetryDelay(policy, n));
    expect(delays).toEqual([100, 200, 400, 500, 500]);
    for (let turn = 0; turn < 50; turn++) {
      const delay = getRetryDelay({ baseDelay: 100 }, 1);
      expect(delay).toBeGreaterThanOrEqual(100);
      expect(delay).toBeLessThanOrEqual(200);
    }
  });

  it('stays pending, says the attempt and ends with the answer', async () => {
    const onSubmit = vi
      .fn<WarFormSubmitHandler>()
      .mockImplementationOnce(fail)
      .mockImplementationOnce(fail)
      .mockResolvedValue('saved');
    const onSubmitError = vi.fn();
    const { element, sent } = await createSending({
      onSubmit,
      onSubmitError,
      retryPolicy: POLICY,
    });
    expect(element.formState.submitStatus).toBe('pending');
    expect(element.formState.retryAttempt).toBe(2);
    expect(element.retryAttempt).toBe(2);
    expect(element.nextRetryAt).toBe(Date.now() + 100);
    await vi.advanceTimersByTimeAsync(99);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(element.retryAttempt).toBe(3);
    await vi.advanceTimersByTimeAsync(200);
    expect(await sent).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(3);
    expect(element.formState.submitStatus).toBe('success');
    expect(element.retryAttempt).toBeUndefined();
    expect(onSubmitError).not.toHaveBeenCalled();
    const keys = onSubmit.mock.calls.map(([, c]) => c.idempotencyKey);
    expect(new Set(keys).size).toBe(1);
  });

  it.each([
    ['shouldRetry says no', { shouldRetry: () => false }, fail],
    [
      'the server refuses',
      {},
      () =>
        Promise.reject(
          Object.assign(new Error('no'), { errors: { name: 'x' } }),
        ),
    ],
    ['one attempt', { retryPolicy: { maxAttempts: 1 } }, fail],
  ])('does not try again when %s', async (_name, props, answer) => {
    const onSubmit = vi.fn(answer);
    const { element } = await createSending({
      onSubmit,
      retryPolicy: POLICY,
      ...props,
    });
    await vi.advanceTimersByTimeAsync(5000);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(element.formState.submitStatus).toBe('error');
  });

  it('gives each attempt its own time limit', async () => {
    const signals: AbortSignal[] = [];
    const { element } = await createSending({
      onSubmit: (_values: unknown, { signal }: { signal: AbortSignal }) => {
        signals.push(signal);
        return new Promise(() => {});
      },
      submitTimeout: 50,
      retryPolicy: { maxAttempts: 2, baseDelay: 100, jitter: false },
    });
    await vi.advanceTimersByTimeAsync(200);
    expect(signals.map((signal) => signal.aborted)).toEqual([true, true]);
    expect(element.formState.submitErrorKind).toBe('timeout');
  });

  it('cancelRetry ends in aborted and sends no more', async () => {
    const onSubmit = vi.fn(fail);
    const { element, sent } = await createSending({
      onSubmit,
      retryPolicy: POLICY,
    });
    expect(element.cancelRetry!()).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await sent).toBe(false);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(element.formState.submitStatus).toBe('aborted');
    expect(element.cancelRetry!()).toBe(false);
  });
});

describe('submissionId and idempotencyKey', () => {
  it('keeps the key for a retry and makes one for anything new', async () => {
    const onSubmit = vi.fn<WarFormSubmitHandler>().mockImplementation(fail);
    const element = await createMounted({ onSubmit }, MARKUP);
    await element.submit();
    await element.retrySubmit!();
    await setTyped('[name="name"]', 'Eva');
    await element.retrySubmit!();
    await element.submit();
    const seen = onSubmit.mock.calls.map(([, context]) => context);
    const keys = seen.map((context) => context.idempotencyKey);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
    expect(keys[3]).not.toBe(keys[2]);
    expect(seen.map((context) => context.submissionId)).toEqual([1, 2, 3, 4]);
  });
});

describe('resultPolicy latestWins', () => {
  it.each(['resolves', 'rejects'])(
    'drops an older answer that %s',
    async (way) => {
      let endFirst = () => {};
      const first = new Promise<string>((resolve, reject) => {
        endFirst = () =>
          way === 'resolves' ? resolve('old') : reject(new Error('old'));
      });
      const onSubmit = vi
        .fn<WarFormSubmitHandler>()
        .mockReturnValueOnce(first)
        .mockResolvedValue('new');
      const onStaleResult = vi.fn();
      const onSubmitSuccess = vi.fn();
      const onSubmitError = vi.fn();
      const element = await createMounted(
        {
          onSubmit,
          onStaleResult,
          onSubmitSuccess,
          onSubmitError,
          resultPolicy: 'latestWins',
          duplicateSubmitStrategy: 'allow',
          afterSuccess: 'keep',
        },
        MARKUP,
      );
      const slow = element.submit();
      await element.submit();
      endFirst();
      await slow;
      await updateSettled();
      expect(onStaleResult.mock.calls[0]![0]).toMatchObject({
        submissionId: 1,
        status: way === 'resolves' ? 'success' : 'error',
      });
      expect(onSubmitSuccess).toHaveBeenCalledTimes(1);
      expect(onSubmitError).not.toHaveBeenCalled();
      expect(element.formState.submitResult).toBe('new');
      expect(element.formState.errors).toEqual({});
    },
  );
});
