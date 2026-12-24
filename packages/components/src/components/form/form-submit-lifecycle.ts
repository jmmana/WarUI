/** The points of a send that the page hears of, and the way to call it off. */
import type { FormController } from './form-controller.js';
import { handleIsolated } from './form-subscriptions.js';
import type { WarFormSubmitSettled, WarFormValues } from './form-types.js';

/** `onSubmitSettled` always comes last for a send that started. */
export function handleSettled(
  { host }: FormController,
  outcome: WarFormSubmitSettled,
  values: WarFormValues,
): void {
  handleIsolated(() => host.onSubmitSettled?.(outcome, values));
}

/** Tells the page that a send was called off. */
export function handleAborted(
  form: FormController,
  values: WarFormValues,
): void {
  handleIsolated(() => form.host.onSubmitAbort?.(values));
  handleSettled(form, { status: 'aborted' }, values);
}

/** `abortSubmit()` of the element: with nothing running it does nothing. */
export function handleAbortSubmit(form: FormController): void {
  const values = form.submission.handleAbortRunning();
  if (values) handleAborted(form, values);
}
