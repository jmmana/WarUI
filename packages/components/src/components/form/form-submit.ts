/** The submit flow: gate, checks, handler, server errors and busy state. */
import { getValueIdentity } from './form-identity.js';
import { getSubmitValues } from './form-access.js';
import type { FormController } from './form-controller.js';
import { applySubmitClear } from './form-external.js';
import { createReport } from './form-report.js';
import { parseFormErrors } from './form-server-errors.js';
import type { WarFormSubmitDetail } from './form-types.js';

const SUBMIT_BUTTONS =
  'button:not([type]), button[type="submit"], input[type="submit"], input[type="image"], war-button[type="submit"]';

type Button = HTMLElement & { loading?: boolean };

export class FormSubmission {
  isSubmitting = false;
  /** True while a submit is being checked: its own announcement covers errors. */
  isChecking = false;
  submitCount = 0;
  #isReplaying = false;
  #abort: AbortController | undefined;
  #waiting: ((isSent: boolean) => void)[] = [];
  #restore: (() => void) | undefined;

  constructor(readonly form: FormController) {}

  abort(): void {
    this.#abort?.abort();
    this.#resolveWaiting(false);
  }

  /** Submits from code; resolves true when the values were accepted. */
  submit(): Promise<boolean> {
    if (this.isSubmitting || this.isChecking) return Promise.resolve(false);
    const done = new Promise<boolean>((resolve) => this.#waiting.push(resolve));
    const form = this.form.form;
    if (form) form.requestSubmit();
    else this.#handleCheck(null, null);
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
    // A new task: during a submit's own dispatch the browser ignores another.
    setTimeout(() =>
      form.requestSubmit(submitter?.isConnected ? submitter : undefined),
    );
  }

  /** The `submit` event of the form, before the page's own listeners see it. */
  handleSubmit(event: SubmitEvent): void {
    const submitter = event.submitter ?? null;
    const target = event.target as HTMLFormElement;
    if (this.#isReplaying) return this.#handleSend(event, target, submitter);
    const isBusy = this.isSubmitting || this.isChecking;
    if (isBusy || this.form.extras.initial.isLoading) return setStopped(event);
    if (submitter?.hasAttribute('formnovalidate'))
      return this.#handleSend(event, target, submitter);
    this.#handleCheck(event, submitter);
  }

  /** Checks everything; the event goes on only when all answers were immediate. */
  #handleCheck(event: SubmitEvent | null, submitter: HTMLElement | null): void {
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
    this.#setBusy(true, form);
    void this.#getCheckedResult(result).then((isValid) => {
      this.#setBusy(false, form);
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
    );
    const view = await this.form.checks.getView();
    this.isChecking = false;
    await view?.handleInvalidSubmit(this.form, errors, isFocusWanted);
    this.#resolveWaiting(false);
  }

  #handleSend(
    event: SubmitEvent | null,
    form: HTMLFormElement | null,
    submitter: HTMLElement | null,
  ): void {
    if (!this.#isConfirmed()) {
      event?.preventDefault();
      return this.#resolveWaiting(false);
    }
    const detail: WarFormSubmitDetail = {
      values: getSubmitValues(this.form),
      formData: form ? new FormData(form) : undefined,
      submitter,
    };
    if (getHandler(this.form)) {
      // The handler sends the values: the browser must not navigate.
      event?.preventDefault();
      void this.#applyHandler(detail, form);
    } else if (!this.form.emit('form-submit', detail, true)) {
      event?.preventDefault();
      this.#resolveWaiting(true);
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
    this.#resolveWaiting(true);
    if (!event || !form) return;
    setTimeout(() => {
      // A page listener may have taken over, or the answer may open elsewhere.
      if (event.defaultPrevented || form.target || form.method === 'dialog')
        return;
      this.#setBusy(true, form);
      this.form.host.ownerDocument.defaultView?.addEventListener(
        'pageshow',
        () => this.#setBusy(false, form),
        { once: true },
      );
    });
  }

  async #applyHandler(
    detail: WarFormSubmitDetail,
    form: HTMLFormElement | null,
  ): Promise<void> {
    const abort = (this.#abort = new AbortController());
    this.#setBusy(true, form);
    let result: unknown;
    let failure: { error: unknown } | undefined;
    try {
      result = await getHandler(this.form)!(detail.values, {
        formData: detail.formData,
        form,
        submitter: detail.submitter,
        signal: abort.signal,
      });
    } catch (error) {
      failure = { error };
    }
    this.#setBusy(false, form);
    if (abort.signal.aborted) return;
    await this.#handleReport(detail, result, failure);
  }

  /** Shows the server's messages and says how the submit ended. */
  async #handleReport(
    detail: WarFormSubmitDetail,
    result: unknown,
    failure: { error: unknown } | undefined,
  ): Promise<void> {
    const source = (failure ? failure.error : result) as
      { errors?: unknown; fieldErrors?: unknown } | null | undefined;
    let errors = parseFormErrors(source?.errors ?? source?.fieldErrors);
    const isRefused = Object.keys(errors).length > 0;
    if (!failure && !isRefused) {
      this.form.emit('form-success', { values: detail.values, result });
      return this.#resolveWaiting(true);
    }
    if (!isRefused) errors = { '': [this.form.text('formSubmitFailed')] };
    await this.form.checks.setServerErrors(
      source?.errors ?? source?.fieldErrors ?? errors,
      { sentValues: detail.values, isMapped: true },
    );
    this.form.syncState();
    // As shown: an answer about an edited value is not in it.
    errors = this.form.checks.errors;
    this.form.emit('form-server-errors-applied', { errors });
    this.form.emit('form-error', {
      values: detail.values,
      error: failure?.error,
      errors,
    });
    const view = await this.form.checks.getView();
    await view?.handleInvalidSubmit(this.form, errors);
    this.#resolveWaiting(false);
  }

  #resolveWaiting(isSent: boolean): void {
    for (const resolve of this.#waiting.splice(0)) resolve(isSent);
  }
  /** Marks the form and its submit buttons busy, keeping focus where it is. */
  #setBusy(isBusy: boolean, form: HTMLFormElement | null): void {
    this.#restore?.();
    this.#restore = undefined;
    this.isSubmitting = isBusy;
    if (isBusy) {
      const root: ParentNode = form ?? this.form.host;
      const undo = [...root.querySelectorAll<Button>(SUBMIT_BUTTONS)].map(
        setBusyMark,
      );
      form?.setAttribute('aria-busy', 'true');
      this.#restore = () => {
        for (const restore of undo) restore();
        form?.removeAttribute('aria-busy');
      };
    }
    this.form.syncState();
  }
}

const getHandler = (form: FormController) =>
  form.host.onSubmit ?? form.host.submitHandler;

/** Keeps a submit from happening, for the browser and for the page's listeners. */
function setStopped(event: Event): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

function setBusyMark(button: Button): () => void {
  if (button.localName === 'war-button') {
    const wasLoading = button.loading;
    button.loading = true;
    return () => (button.loading = wasLoading ?? false);
  }
  const previous = button.getAttribute('aria-disabled');
  button.setAttribute('aria-disabled', 'true');
  return () => {
    if (previous === null) button.removeAttribute('aria-disabled');
    else button.setAttribute('aria-disabled', previous);
  };
}
