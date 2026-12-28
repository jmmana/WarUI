/** What a send offers on the element. It comes with the form code. */
import type { FormController } from './form-controller.js';
import { handleCancelRetry } from './form-submit-auto.js';
import { getBlockedReason, getSubmitButtonProps } from './form-submit-block.js';
import { handleAbortSubmit } from './form-submit-lifecycle.js';
import { getChangedSinceSubmit } from './form-submit-lock.js';
import { getSubmissionHistory } from './form-submit-history.js';
import { renderEnterHint } from './form-submit-hint.js';
import { renderEnhanced } from './form-submit-native.js';
import { renderSubmitShortcut } from './form-submit-shortcut.js';
import {
  getLastSubmission,
  handleRetry,
  isRetryable,
} from './form-submit-retry.js';

/** A property that shows on the page as soon as it is set, not at the next change. */
function setFollowed(
  form: FormController,
  name: string,
  render: (form: FormController) => void,
): void {
  const host = form.host as unknown as Record<string, unknown>;
  let value = host[name];
  Object.defineProperty(host, name, {
    configurable: true,
    enumerable: true,
    get: () => value,
    set: (next: unknown) => {
      value = next;
      render(form);
    },
  });
}

/** Adds the reads and the methods of a send. */
export function setSubmitMethods(form: FormController): void {
  const { submission } = form;
  const reads: Record<string, () => unknown> = {
    canRetry: () => isRetryable(submission),
    lastSubmission: () => getLastSubmission(submission),
    isOptimistic: () => !!submission.record.optimisticValues,
    optimisticValues: () => submission.record.optimisticValues,
    retryAttempt: () => submission.record.retryAttempt,
    nextRetryAt: () => submission.record.nextRetryAt,
    submitProgress: () => submission.record.submitProgress,
    isEnhanced: () => form.host.enhance !== false,
    submitBlockedReason: () => getBlockedReason(form),
    changedSinceSubmit: () => getChangedSinceSubmit(form),
  };
  for (const [name, get] of Object.entries(reads))
    Object.defineProperty(form.host, name, { configurable: true, get });
  Object.assign(form.host, {
    getSubmissionHistory: () => getSubmissionHistory(form),
    getSubmitButtonProps: () => getSubmitButtonProps(form),
    retrySubmit: () => handleRetry(submission),
    cancelRetry: () => handleCancelRetry(form, () => handleAbortSubmit(form)),
    // Before the form code there is no send to call off.
    abortSubmit: () => handleAbortSubmit(form),
  });
  setFollowed(form, 'enhance', renderEnhanced);
  setFollowed(form, 'enterKeySubmit', renderEnterHint);
  setFollowed(form, 'enterSubmitHint', renderEnterHint);
  setFollowed(form, 'submitShortcut', renderSubmitShortcut);
  setFollowed(form, 'submitShortcutScope', renderSubmitShortcut);
}
