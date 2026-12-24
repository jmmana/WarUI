/** Shared by the submit lifecycle examples: a slow server and what the panel shows. */
import type { WarForm } from '@warlockcode/warui';

export const sleep = (ms: number) =>
  new Promise<void>((done) => setTimeout(done, ms));

/** The submit keys of `formState`, for the panel. */
export function getSubmitState(form: WarForm) {
  const state = form.formState;
  return {
    submitStatus: state.submitStatus,
    isSubmitting: state.isSubmitting,
    submitSucceeded: state.submitSucceeded,
    submitFailed: state.submitFailed,
    submitErrorKind: state.submitErrorKind,
    submitResult: state.submitResult,
  };
}
