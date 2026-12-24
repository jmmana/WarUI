/**
 * A submit asked for while one is on its way: ignored, or kept as the one
 * follow-up of `duplicateSubmitStrategy="queueLatest"`.
 */
import { getSubmitValues } from './form-access.js';
import { createFormCopy } from './form-data.js';
import { createReport } from './form-report.js';
import { applySubmitHandler, getHandler } from './form-submit-handler.js';
import { getPayload, type SubmitAttempt } from './form-submit-payload.js';
import type { FormSubmission } from './form-submit.js';
import { handleIsolated } from './form-subscriptions.js';
import type { WarFormValues } from './form-types.js';

/** The values of the last such attempt, as they were then. */
interface Queued {
  attempt: SubmitAttempt;
  form: HTMLFormElement | null;
  full: WarFormValues;
  sent: WarFormValues;
  values: WarFormValues;
  isValid: boolean | Promise<boolean>;
  done: (isSent: boolean) => void;
}

export class SubmitQueue {
  #next: Queued | undefined;

  constructor(readonly submission: FormSubmission) {}

  /** Answers whether these values get sent after all. */
  handle(
    attempt: SubmitAttempt,
    form: HTMLFormElement | null,
  ): Promise<boolean> {
    const controller = this.submission.form;
    controller.readAll();
    const sent = getSubmitValues(controller);
    const values = getPayload(controller, sent);
    const isQueued =
      controller.host.duplicateSubmitStrategy === 'queueLatest' &&
      getHandler(controller) !== undefined;
    if (!isQueued) {
      this.#handleIgnored(values);
      return Promise.resolve(false);
    }
    // Only the latest one waits: the one before it is not sent.
    this.supersede();
    const isValid = this.#handleCheck();
    if (isValid === false) return Promise.resolve(false);
    const full = createFormCopy(controller.values.current);
    return new Promise((done) => {
      this.#next = { attempt, form, full, sent, values, isValid, done };
    });
  }

  /** A later attempt takes the place of the waiting one. */
  supersede(): void {
    const next = this.#next;
    if (!next) return;
    this.drop();
    this.#handleIgnored(next.values);
  }

  /** Forgets the waiting one: aborted, reset or gone. */
  drop(): void {
    this.#next?.done(false);
    this.#next = undefined;
  }

  /** Sends the waiting one, once nothing else is on its way. */
  async run(): Promise<void> {
    const next = this.#next;
    if (!next) return;
    this.#next = undefined;
    const { submission } = this;
    const { host } = submission.form;
    if (!(await next.isValid) || !host.isConnected) return next.done(false);
    submission.acceptedSubmitCount++;
    const { attempt, form, full, sent, values, done } = next;
    const { submitter, intent } = attempt;
    const formData = form ? new FormData(form) : undefined;
    const detail = { values, formData, submitter };
    const context = { form, event: null, intent, sent, full, done };
    await applySubmitHandler(submission, detail, context);
  }

  /** The checks of an attempt that will wait; what is wrong is said now. */
  #handleCheck(): boolean | Promise<boolean> {
    const controller = this.submission.form;
    const { values, checks } = controller;
    this.submission.submitCount++;
    for (const group of controller.groups) values.touched.add(group.path);
    const result = checks.run();
    if (result !== false) return result;
    const { errors } = checks;
    controller.emit('form-invalid', { errors });
    handleIsolated(() =>
      controller.host.onInvalidSubmit?.(
        createReport(errors, checks.notes.found),
        controller.getValues(),
      ),
    );
    return false;
  }

  #handleIgnored(values: WarFormValues): void {
    const { host } = this.submission.form;
    handleIsolated(() => host.onSubmitIgnored?.(values));
  }
}
