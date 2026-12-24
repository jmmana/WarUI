/**
 * A submit asked for while another is being checked or is on its way: ignored,
 * or kept to be sent later, as `duplicateSubmitStrategy` says.
 */
import { getSubmitValues } from './form-access.js';
import { createFormCopy } from './form-data.js';
import { createReport } from './form-report.js';
import { applySubmitHandler, getHandler } from './form-submit-handler.js';
import { isConfirmed } from './form-submit-gate.js';
import {
  getPayload,
  isSkipped,
  type SubmitAttempt,
} from './form-submit-payload.js';
import type { FormSubmission } from './form-submit.js';
import { handleIsolated } from './form-subscriptions.js';
import type { WarFormValues } from './form-types.js';

interface Snapshot {
  full: WarFormValues;
  sent: WarFormValues;
  values: WarFormValues;
}

interface Queued {
  attempt: SubmitAttempt;
  form: HTMLFormElement | null;
  /** The values when it was asked for. */
  asked: Snapshot;
  /**
   * Asked while the one before was on its way: checked then, and those values
   * go. Not there for one asked during the checks: it is checked and sent
   * with the values as they are once it can go.
   */
  isValid?: boolean | Promise<boolean>;
  done: (isSent: boolean) => void;
}

export class SubmitQueue {
  /** At most one with `queueLatest`; with `allow`, every one in turn. */
  #list: Queued[] = [];

  constructor(readonly submission: FormSubmission) {}

  /** Answers whether these values get sent after all. */
  handle(
    attempt: SubmitAttempt,
    form: HTMLFormElement | null,
  ): Promise<boolean> {
    const controller = this.submission.form;
    const asked = this.#getSnapshot();
    const strategy = controller.host.duplicateSubmitStrategy ?? 'ignore';
    if (strategy === 'ignore' || !getHandler(controller)) {
      this.#handleIgnored(asked.values);
      return Promise.resolve(false);
    }
    // Only the latest one waits: the one before it is not sent.
    this.supersede();
    // Checks already running are left alone: this one is checked later.
    const isValid = this.submission.isChecking
      ? undefined
      : this.#handleChecks();
    if (isValid === false) return Promise.resolve(false);
    return new Promise((done) => {
      this.#list.push({ attempt, form, asked, isValid, done });
    });
  }

  /** With `queueLatest`, a later attempt takes the place of the waiting one. */
  supersede(): void {
    if (this.submission.form.host.duplicateSubmitStrategy === 'allow') return;
    for (const next of this.#list.splice(0)) {
      next.done(false);
      this.#handleIgnored(next.asked.values);
    }
  }

  /** Forgets the waiting ones: aborted, reset or gone. */
  drop(): void {
    for (const next of this.#list.splice(0)) next.done(false);
  }

  /** Sends what waits, as far as the strategy lets it go now. */
  async run(): Promise<void> {
    const { submission } = this;
    const { host } = submission.form;
    const next = this.#list[0];
    const isAllowed = host.duplicateSubmitStrategy === 'allow';
    if (!next || submission.isChecking) return;
    if (submission.runs.size && !isAllowed) return;
    // Others asked meanwhile wait their turn.
    submission.isChecking = true;
    const isWanted =
      (await (next.isValid ?? this.#handleChecks())) &&
      (await this.#isApproved()) &&
      host.isConnected;
    submission.isChecking = false;
    // Dropped or replaced meanwhile: whoever did it has answered it.
    if (this.#list[0] === next) {
      this.#list.shift();
      if (isWanted) this.#handleSend(next);
      else next.done(false);
    }
    return this.run();
  }

  #handleSend({ attempt, form, asked, isValid, done }: Queued): void {
    const controller = this.submission.form;
    if (!isConfirmed(controller)) return done(false);
    const { full, sent, values } =
      isValid === undefined ? this.#getSnapshot() : asked;
    if (isSkipped(controller, values)) return done(true);
    this.submission.acceptedSubmitCount++;
    const { submitter, intent } = attempt;
    const formData = form ? new FormData(form) : undefined;
    const detail = { values, formData, submitter };
    const context = { form, event: null, intent, sent, full, done };
    void applySubmitHandler(this.submission, detail, context);
  }

  #getSnapshot(): Snapshot {
    const controller = this.submission.form;
    controller.readAll();
    const sent = getSubmitValues(controller);
    const values = getPayload(controller, sent);
    return { full: createFormCopy(controller.values.current), sent, values };
  }

  /** `onBeforeSubmit`, asked before every send. */
  async #isApproved(): Promise<boolean> {
    const controller = this.submission.form;
    const { host } = controller;
    if (!host.onBeforeSubmit) return true;
    try {
      const values = getPayload(controller);
      return (await host.onBeforeSubmit(values)) !== false;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  /** The checks of one that waits; what is wrong is said when they answer. */
  #handleChecks(): boolean | Promise<boolean> {
    const controller = this.submission.form;
    const { values, checks } = controller;
    this.submission.submitCount++;
    for (const group of controller.groups) values.touched.add(group.path);
    const result = checks.run();
    if (result === false) this.#handleInvalid();
    else if (result !== true)
      void result.then((isValid) => isValid || this.#handleInvalid());
    return result;
  }

  #handleInvalid(): void {
    const controller = this.submission.form;
    const { errors, notes } = controller.checks;
    controller.emit('form-invalid', { errors });
    handleIsolated(() =>
      controller.host.onInvalidSubmit?.(
        createReport(errors, notes.found),
        controller.getValues(),
      ),
    );
  }

  #handleIgnored(values: WarFormValues): void {
    const { host } = this.submission.form;
    handleIsolated(() => host.onSubmitIgnored?.(values));
  }
}
