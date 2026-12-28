/** Sending again by itself after a failure, with a growing wait (FORM-A12-F17). */
import type { FormController } from './form-controller.js';
import { createFormCopy } from './form-data.js';
import { getFocused, handleAborted } from './form-submit-lifecycle.js';
import type { FormSubmission } from './form-submit.js';
import { getAnnouncement, isSpoken } from './form-submit-announce.js';
import type { RunningSend } from './form-submit-handler.js';
import { getTimed, SubmitTimeoutError } from './form-submit-send.js';
import type {
  WarFormRetryPolicy,
  WarFormSubmitContext,
  WarFormValues,
} from './form-types.js';

/** `min(maxDelay, baseDelay * 2^n)`; with `jitter`, between half of it and all. */
export function getRetryDelay(
  { baseDelay = 1000, maxDelay = 30_000, jitter = true }: WarFormRetryPolicy,
  retries: number,
): number {
  const delay = Math.min(maxDelay, baseDelay * 2 ** retries);
  return jitter ? delay / 2 + (Math.random() * delay) / 2 : delay;
}

/** A refusal and a call that was called off are never sent again. */
function isRetryWanted(
  form: FormController,
  error: unknown,
  attempt: number,
): boolean {
  const known = error as
    { name?: string; errors?: unknown; fieldErrors?: unknown } | undefined;
  const refused = known?.errors ?? known?.fieldErrors;
  if (refused && Object.keys(refused).length) return false;
  if (known?.name === 'AbortError' && !(error instanceof SubmitTimeoutError))
    return false;
  return form.host.shouldRetry?.(error, attempt) ?? true;
}

/** Waits; rejects when the send is called off meanwhile. */
function setDelay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    // Called off before the wait began: no event would say so again.
    signal.throwIfAborted();
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason as Error);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    signal.addEventListener('abort', stop, { once: true });
  });
}

/** The sends that wait for their next attempt, and those a `reset()` passed. */
const waiting = new WeakSet<AbortController>();
const passed = new WeakSet<AbortController>();

/**
 * For `reset()`: a send that waits to try again is called off; an attempt that
 * runs ends on its own, and is the last one.
 */
export function handleResetSends(submission: FormSubmission): void {
  const { form, runs } = submission;
  submission.queue.drop();
  for (const run of [...runs]) {
    passed.add(run.abort);
    if (!waiting.has(run.abort)) continue;
    const focused = getFocused(form.host.ownerDocument);
    runs.delete(run);
    run.abort.abort();
    run.end({ status: 'aborted' });
    run.done(false);
    submission.setBusy(runs.size > 0, run.form);
    handleAborted(form, run.values, focused);
  }
}

/** Says once which attempt comes, and waits for its time. */
async function handleWait(
  form: FormController,
  run: RunningSend,
  attempt: number,
  total: number,
): Promise<void> {
  // `shouldRetry` may have called the send off.
  run.abort.signal.throwIfAborted();
  waiting.add(run.abort);
  const ms = getRetryDelay(form.host.retryPolicy!, attempt - 2);
  const { submission } = form;
  // With `allow`, only the newest send says where it stands.
  const isNewest = () => run.id === submission.latestId;
  if (isNewest()) {
    submission.record.setRetry(attempt, Date.now() + ms);
    if (isSpoken(form))
      form.polite.announce(
        getAnnouncement(form, 'retrying', { attempt, total }),
      );
    form.syncState();
  }
  await setDelay(ms, run.abort.signal);
  waiting.delete(run.abort);
  if (!isNewest()) return;
  submission.record.setRetry(attempt);
  form.syncState();
}

/** A signal of one attempt: its time limit ends it alone. */
function createAttemptAbort(run: AbortController): AbortController {
  const own = new AbortController();
  const stop = () => own.abort(run.signal.reason);
  run.signal.addEventListener('abort', stop, { once: true });
  return own;
}

/**
 * Calls the handler, again after each failure that `retryPolicy` and
 * `shouldRetry` allow. `submitTimeout` counts for each attempt on its own.
 */
export async function getAnswered(
  form: FormController,
  run: RunningSend,
  context: WarFormSubmitContext,
  send: (values: WarFormValues, context: WarFormSubmitContext) => unknown,
): Promise<unknown> {
  const { retryPolicy, submitTimeout } = form.host;
  const total = retryPolicy ? (retryPolicy.maxAttempts ?? 3) : 1;
  for (let attempt = 1; ; attempt++) {
    run.abort.signal.throwIfAborted();
    const abort = total > 1 ? createAttemptAbort(run.abort) : run.abort;
    const own = total > 1 ? { ...context, signal: abort.signal } : context;
    // What a handler does to its values does not reach the next attempt.
    const values = total > 1 ? createFormCopy(run.values) : run.values;
    try {
      return await getTimed(send(values, own), submitTimeout, abort);
    } catch (error) {
      const isOver = run.abort.signal.aborted || passed.has(run.abort);
      const isLast = attempt >= total || isOver;
      if (isLast || !isRetryWanted(form, error, attempt)) throw error;
    }
    await handleWait(form, run, attempt + 1, total);
  }
}

/** `cancelRetry()`: true when a send that was trying again is called off. */
export function handleCancelRetry(
  form: FormController,
  abort: () => unknown,
): boolean {
  if (form.submission.record.retryAttempt === undefined) return false;
  abort();
  return true;
}
