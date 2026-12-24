/** `onBeforeSubmit`: asked before the checks, it can call a submit off. */
import type { FormController } from './form-controller.js';
import { getPayload } from './form-submit-payload.js';
import type { FormSubmission } from './form-submit.js';
import { handleIsolated } from './form-subscriptions.js';

/** Keeps a submit from happening, for the browser and for the page's listeners. */
export function setStopped(event: Event): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

/** With `confirmWarnings`, a form with warnings is sent only when agreed. */
export function isConfirmed({ host, checks, text }: FormController): boolean {
  if (!host.confirmWarnings || !checks.notes.hasWarnings) return true;
  return !!host.ownerDocument.defaultView?.confirm(text('formConfirmWarnings'));
}

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | undefined)?.then === 'function';

export class SubmitGate {
  /** True while a submit that was allowed is raised again. */
  #isApproved = false;

  constructor(readonly submission: FormSubmission) {}

  get isApproved(): boolean {
    return this.#isApproved;
  }

  /** True lets the attempt go on now. */
  handle(event: SubmitEvent | null, submitter: HTMLElement | null): boolean {
    const { submission } = this;
    const { form } = submission;
    if (this.#isApproved || !form.host.onBeforeSubmit) return true;
    form.readAll();
    // One that throws is reported and calls the submit off.
    const reply: { value: unknown } = { value: false };
    handleIsolated(() => {
      reply.value = form.host.onBeforeSubmit!(getPayload(form));
    });
    const { value } = reply;
    if (!isThenable(value) && value !== false) return true;
    if (event) setStopped(event);
    if (value === false) submission.resolveWaiting(false);
    else this.#handleLater(value, event, submitter);
    return false;
  }

  #handleLater(
    answer: PromiseLike<unknown>,
    event: SubmitEvent | null,
    submitter: HTMLElement | null,
  ): void {
    this.submission.isChecking = true;
    const target = (event?.target as HTMLFormElement | undefined) ?? null;
    void Promise.resolve(answer)
      .catch((error: unknown) => (console.error(error), false))
      // A new task: during a submit's own dispatch the browser ignores another.
      .then((isAllowed) =>
        setTimeout(() => this.#handleAnswer(isAllowed, target, submitter)),
      );
  }

  #handleAnswer(
    isAllowed: unknown,
    target: HTMLFormElement | null,
    submitter: HTMLElement | null,
  ): void {
    const { submission } = this;
    submission.isChecking = false;
    if (isAllowed === false || !submission.form.host.isConnected)
      return submission.resolveWaiting(false);
    this.#isApproved = true;
    try {
      if (target)
        target.requestSubmit(submitter?.isConnected ? submitter : undefined);
      else submission.handleCheck(null, null);
    } finally {
      this.#isApproved = false;
    }
  }
}
