/** The number and the key of each send, and answers that come too late (F21). */
import { createFormCopy } from './form-data.js';
import { isSameValue } from './form-identity.js';
import { handleIsolated } from './form-subscriptions.js';
import type { FormSubmission } from './form-submit.js';
import type { Attempt } from './form-submit-handler.js';
import type { SubmitOutcome } from './form-submit-record.js';
import type { WarFormSubmitDetail, WarFormValues } from './form-types.js';

/** The sends that `retrySubmit()` asked for and that have not started. */
const retries = new WeakSet<FormSubmission>();

/** Marks the next send as a retry of the last one. */
export function setRetrying(submission: FormSubmission): void {
  retries.add(submission);
}

const createKey = (): string =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/**
 * Records the attempt before its transforms, so one that fails there can go
 * again. A retry of the same values keeps the key; anything else gets one.
 */
export function setAttempt(
  submission: FormSubmission,
  { values, formData, submitter }: WarFormSubmitDetail,
  { form, intent, sent, full, rawValues: done }: Attempt,
  rawValues: WarFormValues,
) {
  const { last } = submission;
  const isRetry = retries.delete(submission);
  const isAgain = isRetry && !!last && isSameValue(last.rawValues, rawValues);
  const key = isAgain ? last.key : createKey();
  const record = {
    ...{ rawValues, intent, formData, submitter, form, sent, full },
    key,
  };
  const kept = { values: createFormCopy(values), isDone: !!done };
  submission.last = { ...record, ...kept };
  return record;
}

/**
 * With `resultPolicy` `latestWins`, an answer of a send that a newer one has
 * passed changes nothing: it only goes to `onStaleResult`. True when it did.
 */
export function handleStale(
  submission: FormSubmission,
  submissionId: number,
  { status, result, error }: SubmitOutcome,
  values: WarFormValues,
): boolean {
  const { host } = submission.form;
  if (host.resultPolicy !== 'latestWins') return false;
  if (submissionId >= submission.latestId) return false;
  const stale = { submissionId, status, result, error };
  handleIsolated(() => host.onStaleResult?.(stale, values));
  return true;
}
