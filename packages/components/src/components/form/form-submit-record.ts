/** How the last attempt to send ended, as `formState` reports it. */
import type {
  WarFormSubmitErrorKind,
  WarFormSubmitStatus,
  WarFormValues,
} from './form-types.js';

/** What a finished handler leaves behind. */
export interface SubmitOutcome {
  status: 'success' | 'error' | 'aborted';
  errorKind?: WarFormSubmitErrorKind;
  result?: unknown;
  error?: unknown;
}

export class SubmitRecord {
  status: WarFormSubmitStatus = 'idle';
  isSucceeded = false;
  /** The attempt that comes or runs, when the send is trying again. */
  retryAttempt: number | undefined;
  /** When it starts, as `Date.now()` counts; unset while it runs. */
  nextRetryAt: number | undefined;
  /** 0 to 1 once the handler reports it. */
  submitProgress: number | null = null;
  /** The newest guess of `onOptimistic` that is not confirmed. */
  optimisticValues: WarFormValues | undefined;
  #errorKind: WarFormSubmitErrorKind | undefined;
  #result: unknown;
  #error: unknown;
  #attempt = 0;
  /** The attempt of the last handler that started. */
  #latest = 0;

  /** The submit keys of `formState`. */
  getFields() {
    return {
      submitStatus: this.status,
      submitErrorKind: this.#errorKind,
      submitResult: this.#result,
      submitError: this.#error,
      submitSucceeded: this.isSucceeded,
      submitFailed: this.status === 'error',
      ...(this.optimisticValues && { isOptimistic: true }),
      ...(this.submitProgress !== null && {
        submitProgress: this.submitProgress,
      }),
      ...(this.retryAttempt && {
        retryAttempt: this.retryAttempt,
        nextRetryAt: this.nextRetryAt,
      }),
    };
  }

  setRetry(attempt?: number, at?: number): void {
    this.retryAttempt = attempt;
    this.nextRetryAt = at;
  }

  /** Forgets how the last attempt ended; a running handler stays pending. */
  clear(): void {
    this.#attempt++;
    this.setRetry();
    this.submitProgress = null;
    if (this.status !== 'pending') this.status = 'idle';
    this.isSucceeded = false;
    this.#errorKind = this.#result = this.#error = undefined;
  }

  /**
   * A handler starts; answers what records how it ends, and says false when
   * `reset()` came meanwhile.
   */
  start(): (outcome: SubmitOutcome) => boolean {
    this.clear();
    this.status = 'pending';
    const attempt = (this.#latest = this.#attempt);
    return (outcome) => {
      // Cleared meanwhile, by `reset()`: the answer is not reported.
      if (attempt !== this.#attempt) {
        // A later handler owns the record; else `reset()` came.
        if (attempt === this.#latest) this.status = 'idle';
        return false;
      }
      this.setRetry();
      this.status = outcome.status;
      this.isSucceeded = outcome.status === 'success';
      this.#errorKind = outcome.errorKind;
      this.#result = outcome.result;
      this.#error = outcome.error;
      return true;
    };
  }
}
