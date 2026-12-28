/** The submit flow: gate, checks, handler, server errors and busy state. */
import { getSubmitValues } from './form-access.js';
import { createFormCopy } from './form-data.js';
import {
  getAttempt,
  getIntentButton,
  getPayload,
  handleSubmitRequest,
  isSkipped,
  type SubmitAttempt,
} from './form-submit-payload.js';
import { handleNativeSend, renderBusy } from './form-submit-busy.js';
import { SubmitQueue } from './form-submit-queue.js';
import { getEarlyAnswer, isSubmitBlocked } from './form-submit-block.js';
import { handleResetSends } from './form-submit-auto.js';
import { handleAbortSubmit } from './form-submit-lifecycle.js';
import {
  getCheckedResult,
  isConfirmed,
  setStopped,
  SubmitGate,
} from './form-submit-gate.js';
import type { FormController } from './form-controller.js';
import { applySubmitClear } from './form-external.js';
import { createReport } from './form-report.js';
import { applySubmitHandler, getHandler } from './form-submit-handler.js';
import { SubmitRecord } from './form-submit-record.js';
import type { SentSubmission } from './form-submit-retry.js';
import type { RunningSend } from './form-submit-handler.js';
import type { WarFormSubmitDetail, WarFormValues } from './form-types.js';

export class FormSubmission {
  isSubmitting = false;
  /** True while a submit is being checked: its own announcement covers errors. */
  isChecking = false;
  submitCount = 0;
  /** The attempts that passed and were sent. */
  acceptedSubmitCount = 0;
  readonly record = new SubmitRecord();
  /** The last send with a handler, for `retrySubmit()`. */
  last: SentSubmission | undefined;
  /** `submissionId` of the newest send. */
  latestId = 0;
  /** The handlers that run now; more than one only with `allow`. */
  readonly runs = new Set<RunningSend>();
  readonly queue = new SubmitQueue(this);
  #isReplaying = false;
  #isHeld = false;
  #asked: string | undefined; // Read by the next `submit` event, then dropped.
  /** Who the attempt in progress is by. */
  attempt: SubmitAttempt = getAttempt(null);
  #waiting: ((isSent: boolean) => void)[] = [];
  #restore: (() => void) | undefined;

  /** `onBeforeSubmit`, which comes before everything else. */
  readonly gate: SubmitGate;

  constructor(readonly form: FormController) {
    this.gate = new SubmitGate(this);
  }

  /** The form left the page. */
  abort(): void {
    if (this.form.host.abortOnUnmount === false) return;
    handleAbortSubmit(this.form);
    this.resolveWaiting(false);
  }

  /** Calls off what runs and waits; answers what was being sent. */
  handleAbortRunning(): WarFormValues | undefined {
    const runs = [...this.runs];
    this.queue.drop();
    if (!runs.length) return undefined;
    this.runs.clear();
    for (const run of [...runs].reverse()) {
      run.abort.abort();
      run.end({ status: 'aborted' });
      run.done(false);
    }
    this.setBusy(false, runs[0]!.form);
    return runs.at(-1)!.values;
  }

  /** Forgets every attempt, for `reset()`. */
  reset(): void {
    this.submitCount = this.acceptedSubmitCount = 0;
    this.last = undefined;
    this.record.clear();
    handleResetSends(this);
  }

  /** Submits from code; resolves true when the values were accepted. */
  submit(intent?: string): Promise<boolean> {
    const early = getEarlyAnswer(this.form, intent);
    if (early !== undefined) return Promise.resolve(early);
    if (this.#isBusy()) {
      const attempt = getAttempt(null, intent);
      return this.queue.handle(attempt, this.form.form ?? null);
    }
    const done = new Promise<boolean>((resolve) => this.#waiting.push(resolve));
    this.#handleNewAttempt();
    this.queue.supersede();
    this.#handleRequest(intent);
    return done;
  }

  /** True while another submit keeps this one from going. */
  #isBusy(): boolean {
    const isAllowed = this.form.host.duplicateSubmitStrategy === 'allow';
    return this.isChecking || (this.isSubmitting && !isAllowed);
  }

  #handleRequest(intent: string | undefined): void {
    const form = this.form.form;
    if (!form) {
      this.attempt = getAttempt(null, intent);
      if (this.gate.handle(null, null)) this.handleCheck(null, null);
      return;
    }
    const button = intent ? getIntentButton(form, intent) : undefined;
    this.#asked = intent;
    handleSubmitRequest(form, button ?? null);
    this.#asked = undefined;
  }

  /** A reset of the form goes to the starting values, not the browser's. */
  handleReset(event: Event): void {
    if (event.target !== this.form.host.formElement) return;
    event.preventDefault();
    this.form.writes.reset();
  }

  /** Raises again a submit that was held while the form code arrived. */
  replay(form: HTMLFormElement, submitter: HTMLElement | null): void {
    // Several clicks before the code arrived are one send.
    if (this.#isHeld) return;
    this.#isHeld = true;
    // A new task: during a submit's own dispatch the browser ignores another.
    setTimeout(() => {
      this.#isHeld = false;
      handleSubmitRequest(form, submitter);
    });
  }

  /** The `submit` event of the form, before the page's own listeners see it. */
  handleSubmit(event: SubmitEvent): void {
    const submitter = event.submitter ?? null;
    const target = event.target as HTMLFormElement;
    if (this.#isReplaying) return this.#handleSend(event, target);
    const asked = this.#asked;
    this.#asked = undefined;
    if (this.form.extras.initial.isLoading) return setStopped(event);
    if (isSubmitBlocked(this.form, event)) return;
    if (this.#isBusy()) {
      setStopped(event);
      return void this.queue.handle(getAttempt(submitter, asked), target);
    }
    this.#handleNewAttempt();
    // Allowed by `onBeforeSubmit` and raised again: still the same attempt.
    if (!this.gate.isApproved) {
      this.queue.supersede();
      this.attempt = getAttempt(submitter, asked);
    }
    if (!this.gate.handle(event, submitter)) return;
    const { host } = this.form;
    if (
      submitter?.hasAttribute('formnovalidate') ||
      host.validateForIntent?.(this.attempt.intent) === false
    )
      return this.#handleSend(event, target);
    this.handleCheck(event, submitter);
  }

  /** A new attempt does not show how the one before it ended. */
  #handleNewAttempt(): void {
    const { status } = this.record;
    // With `allow`, one still on its way keeps what it will answer.
    if (status === 'idle' || status === 'pending') return;
    this.record.clear();
    this.form.syncState();
  }

  /** Checks everything; the event goes on only when all answers were immediate. */
  handleCheck(event: SubmitEvent | null, submitter: HTMLElement | null): void {
    const { values, checks } = this.form;
    this.form.readAll();
    this.submitCount++;
    for (const group of this.form.groups) values.touched.add(group.path);
    applySubmitClear(this.form);
    this.isChecking = true;
    const result = checks.run();
    const form = (event?.target as HTMLFormElement | undefined) ?? null;
    if (result === true) {
      this.isChecking = false;
      return this.#handleSend(event, form);
    }
    if (event) setStopped(event);
    if (result === false) return void this.#handleFailure();
    this.setBusy(true, form, this.attempt.submitter);
    void getCheckedResult(this.form, result).then((isValid) => {
      this.setBusy(false, form);
      if (!isValid) return this.#handleFailure();
      // A new task: during the first submit's own dispatch the browser ignores another.
      setTimeout(() => {
        this.isChecking = false;
        // A form that left the page raises no event: this is the end of it.
        if (form && !form.isConnected) this.resolveWaiting(false);
        else if (form) this.#emitReplay(form, submitter);
        else this.#handleSend(null, null);
      });
    });
  }

  /** Raises the real submit again, now that the checks have passed. */
  #emitReplay(form: HTMLFormElement, submitter: HTMLElement | null): void {
    this.#isReplaying = true;
    try {
      handleSubmitRequest(form, submitter);
    } finally {
      this.#isReplaying = false;
    }
  }

  async #handleFailure(): Promise<void> {
    const errors = this.form.checks.errors;
    const isFocusWanted = this.form.emit('form-invalid', { errors }, true);
    this.form.host.onInvalidSubmit?.(
      createReport(errors, this.form.checks.notes.found),
      this.form.getValues(),
    );
    const view = await this.form.checks.getView();
    this.isChecking = false;
    await view?.handleInvalidSubmit(this.form, errors, isFocusWanted);
    this.resolveWaiting(false);
  }

  #handleSend(event: SubmitEvent | null, form: HTMLFormElement | null): void {
    const { submitter, intent } = this.attempt;
    if (!isConfirmed(this.form)) {
      event?.preventDefault();
      return this.resolveWaiting(false);
    }
    const sent = getSubmitValues(this.form);
    const detail: WarFormSubmitDetail = {
      values: getPayload(this.form, sent),
      formData: form ? new FormData(form) : undefined,
      submitter,
    };
    if (isSkipped(this.form, detail.values)) {
      event?.preventDefault();
      return this.resolveWaiting(true);
    }
    this.acceptedSubmitCount++;
    if (getHandler(this.form)) {
      // The handler sends the values: the browser does not navigate, unless asked.
      if (this.form.host.preventDefaultOnSubmit !== false)
        event?.preventDefault();
      const full = createFormCopy(this.form.values.current);
      const done = this.takeWaiting();
      const attempt = { form, event, intent, sent, full, done };
      void applySubmitHandler(this, detail, attempt);
      // With `allow`, one asked during the checks goes right behind.
      void this.queue.run();
      return;
    }
    this.form.syncState();
    if (!this.form.emit('form-submit', detail, true)) {
      event?.preventDefault();
      this.resolveWaiting(true);
    } else handleNativeSend(this, event, form);
  }

  /** The end of an attempt that sent nothing through the handler. */
  resolveWaiting(isSent: boolean): void {
    this.takeWaiting()(isSent);
    void this.queue.run();
  }

  /** Who waits for the attempt at hand; answers them when its send ends. */
  takeWaiting(): (isSent: boolean) => void {
    const waiting = this.#waiting.splice(0);
    return (isSent) => {
      for (const resolve of waiting) resolve(isSent);
    };
  }

  /** Marks the form and its submit buttons busy, keeping focus where it is. */
  setBusy(
    isBusy: boolean,
    form: HTMLFormElement | null,
    submitter?: HTMLElement | null,
  ): void {
    this.#restore?.();
    this.isSubmitting = isBusy;
    this.#restore = isBusy
      ? renderBusy(this.form.host, form, submitter)
      : undefined;
    this.form.syncState();
  }
}
