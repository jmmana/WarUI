/**
 * The methods of async checks. They come with the form code: before it there
 * is no check to stop, ask again or forget.
 */
import { getGroupState } from './form-field-groups.js';
import type { FormController } from './form-controller.js';
import { parseCanonicalPath } from './form-path.js';
import { handleCancelRetry } from './form-submit-auto.js';
import { getBlockedReason, getSubmitButtonProps } from './form-submit-block.js';
import { getChangedSinceSubmit } from './form-submit-lock.js';
import { handleAbortSubmit } from './form-submit-lifecycle.js';
import {
  getLastSubmission,
  handleRetry,
  isRetryable,
} from './form-submit-retry.js';
import { getValidationState } from './form-validation-state.js';

/** Adds the async methods and the form-level errors to the element. */
export function setAsyncMethods(form: FormController): void {
  const { remote } = form.checks;
  const getPath = (field: string) => parseCanonicalPath(field) ?? field;
  Object.defineProperty(form.host, 'errors', {
    configurable: true,
    get: () => form.checks.errors[''] ?? [],
  });
  Object.defineProperty(form.host, 'state', {
    configurable: true,
    get: () => getValidationState(form),
  });
  Object.defineProperty(form.host, 'canRetry', {
    configurable: true,
    get: () => isRetryable(form.submission),
  });
  Object.defineProperty(form.host, 'lastSubmission', {
    configurable: true,
    get: () => getLastSubmission(form.submission),
  });
  Object.defineProperty(form.host, 'retryAttempt', {
    configurable: true,
    get: () => form.submission.record.retryAttempt,
  });
  Object.defineProperty(form.host, 'nextRetryAt', {
    configurable: true,
    get: () => form.submission.record.nextRetryAt,
  });
  Object.defineProperty(form.host, 'submitBlockedReason', {
    configurable: true,
    get: () => getBlockedReason(form),
  });
  Object.defineProperty(form.host, 'changedSinceSubmit', {
    configurable: true,
    get: () => getChangedSinceSubmit(form),
  });
  Object.assign(form.host, {
    getSubmitButtonProps: () => getSubmitButtonProps(form),
    retrySubmit: () => handleRetry(form.submission),
    cancelRetry: () => handleCancelRetry(form, () => handleAbortSubmit(form)),
    getGroupState: (name: string) => getGroupState(form, name),
    // Here too: before the form code there is no send to call off.
    abortSubmit: () => handleAbortSubmit(form),
    retry: async (field: string) => form.checks.retry(getPath(field)),
    cancelPendingValidation: (field?: string) =>
      remote.cancel(field === undefined ? undefined : [getPath(field)]),
    clearAsyncCache: (field?: string) =>
      remote.cache.clear(field === undefined ? undefined : getPath(field)),
  });
}
