/** The submit flow: gate, checks, handler, server errors and busy state. */
import { getValueIdentity } from './form-identity.js';
import { getSubmitValues } from './form-access.js';
import {
  getIntent,
  getIntentButton,
  getPayload,
  isSkipped,
} from './form-submit-payload.js';
import { renderBusy } from './form-submit-busy.js';
import { setStopped, SubmitGate } from './form-submit-gate.js';
import type { FormController } from './form-controller.js';
import { applySubmitClear } from './form-external.js';
import { createReport } from './form-report.js';
import { applySubmitHandler, getHandler } from './form-submit-handler.js';
import { SubmitRecord } from './form-submit-record.js';
import type { RunningSend } from './form-submit-handler.js';
import type { WarFormSubmitDetail, WarFormValues } from './form-types.js';

export class FormSubmission {
  isSubmitting = false;
  /** True while a submit is being checked: its own announcement covers errors. */
  isChecking = false;
  submitCount = 0;
  readonly record = new SubmitRecord();
  /** The handler that runs now. */
  running: RunningSend | undefined;
  #isReplaying = false;
  #isHeld = false;
  #intent: string | undefined;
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
    this.handleAbortRunning();
    this.resolveWaiting(false);
  }

  /** Calls off the running handler; answers what it was sending. */
  handleAbortRunning(): WarFormValues | undefined {
    const run = this.running;
    if (!run) return undefined;
    this.running = undefined;
    run.abort.abort();
    run.end({ status: 'aborted' });
    this.setBusy(false, run.form);
    this.resolveWaiting(false);
    return run.values;
  }

  /** Forgets every attempt, for `reset()`. */
  reset(): void {
    this.submitCount = 0;
    this.record.clear();
  }

  /** Submits from code; resolves true when the values were accepted. */
  submit(intent?: string): Promise<boolean> {
    if (this.isSubmitting || this.isChecking) return Promise.resolve(false);
    const done = new Promise<boolean>((resolve) => this.#waiting.push(resolve));
    this.#handleNewAttempt();
    const form = this.form.form;
    const button = form && intent ? getIntentButton(form, intent) : undefined;
    this.#intent = intent;
    if (form) form.requestSubmit(button);
    else if (this.gate.handle(null, null)) this.handleCheck(null, null);
    return done;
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
      form.requestSubmit(submitter?.isConnected ? submitter : undefined);
    });
  }

  /** The `submit` event of the form, before the page's own listeners see it. */
  handleSubmit(event: SubmitEvent): void {
    const submitter = event.submitter ?? null;
    const target = event.target as HTMLFormElement;
    if (this.#isReplaying) return this.#handleSend(event, target, submitter);
    const isBusy = this.isSubmitting || this.isChecking;
    if (isBusy || this.form.extras.initial.isLoading) return setStopped(event);
    this.#handleNewAttempt();
    if (!this.gate.handle(event, submitter)) return;
    const { host } = this.form;
    if (
      submitter?.hasAttribute('formnovalidate') ||
      host.validateForIntent?.(getIntent(submitter, this.#intent)) === false
    )
      return this.#handleSend(event, target, submitter);
    this.handleCheck(event, submitter);
  }

  /** A new attempt does not show how the one before it ended. */
  #handleNewAttempt(): void {
    if (this.record.status === 'idle') return;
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
      return this.#handleSend(event, form, submitter);
    }
    if (event) setStopped(event);
    if (result === false) return void this.#handleFailure();
    this.setBusy(true, form);
    void this.#getCheckedResult(result).then((isValid) => {
      this.setBusy(false, form);
      if (!isValid) return this.#handleFailure();
      // A new task: during the first submit's own dispatch the browser ignores another.
      setTimeout(() => {
        this.isChecking = false;
        if (form) this.#emitReplay(form, submitter);
        else this.#handleSend(null, null, submitter);
      });
    });
  }

  /**
   * The answer of the checks. A value changed meanwhile is checked again, so
   * what is sent was checked. `submitTimeoutMs` covers the whole wait: from
   * then on every async check of this submit counts as late.
   */
  async #getCheckedResult(first: Promise<boolean>): Promise<boolean> {
    const { checks, host } = this.form;
    const limit = host.submitTimeoutMs;
    const timer = limit
      ? setTimeout(() => checks.remote.expire(), limit)
      : undefined;
    const read = () => getValueIdentity(this.form.values.current);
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

  /** Raises the real submit again, now that the checks have passed. */
  #emitReplay(form: HTMLFormElement, submitter: HTMLElement | null): void {
    this.#isReplaying = true;
    try {
      const isNative =
        submitter && 'form' in submitter && submitter.form === form;
      form.requestSubmit(isNative ? submitter : undefined);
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

  #handleSend(
    event: SubmitEvent | null,
    form: HTMLFormElement | null,
    submitter: HTMLElement | null,
  ): void {
    if (!this.#isConfirmed()) {
      event?.preventDefault();
      return this.resolveWaiting(false);
    }
    const sent = getSubmitValues(this.form);
    const detail: WarFormSubmitDetail = {
      values: getPayload(this.form, sent),
      formData: form ? new FormData(form) : undefined,
      submitter,
    };
    const intent = getIntent(submitter, this.#intent);
    this.#intent = undefined;
    if (isSkipped(this.form, detail.values)) {
      event?.preventDefault();
      return this.resolveWaiting(true);
    }
    if (getHandler(this.form)) {
      // The handler sends the values: the browser does not navigate, unless asked.
      if (this.form.host.preventDefaultOnSubmit !== false)
        event?.preventDefault();
      void applySubmitHandler(this, detail, { form, event, intent, sent });
    } else if (!this.form.emit('form-submit', detail, true)) {
      event?.preventDefault();
      this.resolveWaiting(true);
    } else this.#handleNativeSend(event, form);
  }

  /** With `confirmWarnings`, a form with warnings is sent only when agreed. */
  #isConfirmed(): boolean {
    const { host, checks, text } = this.form;
    if (!host.confirmWarnings || !checks.notes.hasWarnings) return true;
    return !!host.ownerDocument.defaultView?.confirm(
      text('formConfirmWarnings'),
    );
  }

  /** Leaves the browser to send the form, and blocks a second click meanwhile. */
  #handleNativeSend(
    event: SubmitEvent | null,
    form: HTMLFormElement | null,
  ): void {
    this.resolveWaiting(true);
    if (!event || !form) return;
    setTimeout(() => {
      // A page listener may have taken over, or the answer may open elsewhere.
      if (event.defaultPrevented || form.target || form.method === 'dialog')
        return;
      this.setBusy(true, form);
      this.form.host.ownerDocument.defaultView?.addEventListener(
        'pageshow',
        () => this.setBusy(false, form),
        { once: true },
      );
    });
  }

  resolveWaiting(isSent: boolean): void {
    for (const resolve of this.#waiting.splice(0)) resolve(isSent);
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
