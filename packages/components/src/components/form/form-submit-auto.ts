/** Sending again by itself after a failure, with a growing wait (FORM-A12-F17). */
import type { FormController } from './form-controller.js';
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

/** Says once which attempt comes, and waits for its time. */
async function handleWait(
  form: FormController,
  run: RunningSend,
  attempt: number,
  total: number,
): Promise<void> {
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
    const abort = total > 1 ? createAttemptAbort(run.abort) : run.abort;
    const own = total > 1 ? { ...context, signal: abort.signal } : context;
    try {
      return await getTimed(send(run.values, own), submitTimeout, abort);
    } catch (error) {
      const isLast = attempt >= total || run.abort.signal.aborted;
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
