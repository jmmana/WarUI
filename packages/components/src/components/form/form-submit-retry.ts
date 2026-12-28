/** The last send with a handler, and sending it again (FORM-A12-F16). */
import { createFormCopy } from './form-data.js';
import { applySubmitHandler, getHandler } from './form-submit-handler.js';
import { setRetrying } from './form-submit-identity.js';
import type { FormSubmission } from './form-submit.js';
import type { WarFormLastSubmission } from './form-submit-types.js';

/** What it takes to send the same again. */
export interface SentSubmission extends WarFormLastSubmission {
  formData: FormData | undefined;
  submitter: HTMLElement | null;
  form: HTMLFormElement | null;
  sent: WarFormLastSubmission['values'];
  full: WarFormLastSubmission['values'];
  /** False while the transforms have not finished: `values` are the raw ones. */
  isDone: boolean;
  /** The `idempotencyKey` it went with. */
  key: string;
}

/** True after a send that failed, timed out or was called off. */
export function isRetryable({ last, record, runs }: FormSubmission): boolean {
  const { status } = record;
  return !!last && !runs.size && (status === 'error' || status === 'aborted');
}

/** `lastSubmission` of the element: copies, so the kept ones stay as sent. */
export function getLastSubmission({
  last,
}: FormSubmission): WarFormLastSubmission | undefined {
  if (!last) return undefined;
  const { values, rawValues, intent } = last;
  return {
    values: createFormCopy(values),
    rawValues: createFormCopy(rawValues),
    intent,
  };
}

/**
 * `retrySubmit()`: with `retryPayload` `current` a new submit of the form, with
 * `previous` the same values again, unchecked. True when they were accepted.
 */
export function handleRetry(submission: FormSubmission): Promise<boolean> {
  const { form, last } = submission;
  if (!isRetryable(submission) || !getHandler(form))
    return Promise.resolve(false);
  setRetrying(submission);
  if (form.host.retryPayload !== 'previous')
    return submission.submit(last!.intent);
  // Being checked already: the one at hand goes first.
  if (submission.isChecking) {
    form.host.onSubmitIgnored?.(last!.values);
    return Promise.resolve(false);
  }
  submission.acceptedSubmitCount++;
  const { values, formData, submitter, intent, sent, full } = last!;
  return new Promise((done) => {
    const detail = { values: createFormCopy(values), formData, submitter };
    void applySubmitHandler(submission, detail, {
      form: last!.form,
      event: null,
      intent,
      sent,
      full,
      done,
      // Transforms that never finished run again.
      rawValues: last!.isDone ? last!.rawValues : undefined,
    });
  });
}
