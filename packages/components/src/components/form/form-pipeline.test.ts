import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form>
<input name="second" id="second">
<details><summary>More</summary><input name="first" id="first"></details>
<textarea name="note" id="note">x</textarea>
<button type="submit">Send</button></form>`;

const required = { rules: { required: true } };
/** Submits on fake timers, using less time than any limit set here. */
const emitTimedSubmit = async () => {
  document.querySelector('form')!.requestSubmit();
  await vi.advanceTimersByTimeAsync(5);
};

describe('war-form submit pipeline', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('calls onSubmit once for a valid form and ignores repeats', async () => {
    let finish = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((done) => (finish = done)));
    const form = await createMounted({ onSubmit }, markup);
    await emitSubmit();
    expect(form.submitting).toBe(true);
    const button = form.querySelector('button')!;
    expect(button.getAttribute('aria-disabled')).toBe('true');
    await emitSubmit();
    finish();
    await updateSettled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(form.submitting).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(form.submitCount).toBe(1);
  });

  it('gives onInvalidSubmit the summary and focuses the first in the page', async () => {
    const onSubmit = vi.fn();
    const onInvalidSubmit = vi.fn<(report: unknown, values: unknown) => void>();
    const form = await createMounted(
      {
        onSubmit,
        onInvalidSubmit,
        fields: { first: required, second: required },
        formValidators: [() => 'Fix the whole form.'],
      },
      markup,
    );
    await emitSubmit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onInvalidSubmit).toHaveBeenCalledWith(
      {
        valid: false,
        errors: {
          first: [expect.any(String)],
          second: [expect.any(String)],
          '': ['Fix the whole form.'],
        },
        warnings: {},
        infos: {},
      },
      // The values come second.
      expect.any(Object),
    );
    expect(document.activeElement?.id).toBe('second');
    form.querySelector<HTMLInputElement>('#second')!.value = 'a';
    await emitSubmit();
    // The next one is inside a closed section: it is opened.
    expect(form.querySelector('details')!.open).toBe(true);
    expect(document.activeElement?.id).toBe('first');
  });

  it('leaves focus alone with focusFirstInvalid false', async () => {
    await createMounted(
      { focusFirstInvalid: false, fields: { second: required } },
      markup,
    );
    await emitSubmit();
    expect(document.activeElement?.id).not.toBe('second');
  });

  it('fails an async check that passes submitTimeoutMs', async () => {
    const onSubmit = vi.fn();
    let signal: AbortSignal | undefined;
    const form = await createMounted(
      {
        onSubmit,
        submitTimeoutMs: 10,
        asyncValidators: {
          second: (_value, _context, stop) => {
            signal = stop;
            return new Promise(() => {});
          },
        },
      },
      markup,
    );
    // The limit runs on fake time: a slow machine cannot use it up early.
    vi.useFakeTimers();
    await emitTimedSubmit();
    expect(form.submitting).toBe(true);
    await vi.advanceTimersByTimeAsync(30);
    expect(signal?.aborted).toBe(true);
    expect(form.getFieldState('second').error).toBeTruthy();
    expect(form.submitting).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    form.onAsyncFailure = 'ignore';
    await emitTimedSubmit();
    await vi.advanceTimersByTimeAsync(30);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('checks a value changed during the wait before it is sent', async () => {
    const onSubmit = vi.fn<(values: unknown) => void>();
    const asked: unknown[] = [];
    const answers: (() => void)[] = [];
    await createMounted(
      {
        onSubmit,
        asyncValidators: {
          second: (value) => {
            asked.push(value);
            // The test answers, so the value surely changes during the wait.
            return new Promise<string | null>((done) =>
              answers.push(() => done(value === 'bad' ? 'Taken.' : null)),
            );
          },
        },
      },
      markup,
    );
    await setTyped('#second', 'good');
    await emitSubmit();
    await setTyped('#second', 'better');
    await vi.waitFor(() => {
      for (const answer of answers.splice(0)) answer();
      expect(onSubmit).toHaveBeenCalled();
    });
    await updateSettled();
    expect(asked.at(-1)).toBe('better');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({ second: 'better' });
  });
});
