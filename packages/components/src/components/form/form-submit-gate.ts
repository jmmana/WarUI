/** `onBeforeSubmit`: asked before the checks, it can call a submit off. */
import type { FormController } from './form-controller.js';
import { getValueIdentity } from './form-identity.js';
import { getPayload, handleSubmitRequest } from './form-submit-payload.js';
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

/**
 * The answer of the checks. A value changed meanwhile is checked again, so
 * what is sent was checked. `submitTimeoutMs` covers the whole wait: from
 * then on every async check of this submit counts as late.
 */
export async function getCheckedResult(
  form: FormController,
  first: Promise<boolean>,
): Promise<boolean> {
  const { checks, host } = form;
  const limit = host.submitTimeoutMs;
  const timer = limit
    ? setTimeout(() => checks.remote.expire(), limit)
    : undefined;
  const read = () => getValueIdentity(form.values.current);
  let seen = read();
  let isValid = await first;
  const isChanged = () => seen === undefined || read() !== seen;
  for (let turn = 0; !isValid && turn < 3 && isChanged(); turn++) {
    if (Object.keys(checks.errors).length) break;
    seen = read();
    isValid = await checks.run();
  }
  clearTimeout(timer);
  checks.remote.isLate = false;
  return isValid;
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
      if (target) handleSubmitRequest(target, submitter);
      else submission.handleCheck(null, null);
    } finally {
      this.#isApproved = false;
    }
  }
}
