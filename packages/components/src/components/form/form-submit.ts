/** The submit flow: gate, checks, handler, server errors and busy state. */
import type { FormController } from './form-controller.js';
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
    this.#finish(false);
  }

  /** Submits from code; resolves true when the values were accepted. */
  submit(): Promise<boolean> {
    if (this.isSubmitting || this.isChecking) return Promise.resolve(false);
    const done = new Promise<boolean>((resolve) => this.#waiting.push(resolve));
    const form = this.form.form;
    if (form) form.requestSubmit();
    else this.#check(null, null);
    return done;
  }

  /** The `submit` event of the form, before the page's own listeners see it. */
  handleSubmit(event: SubmitEvent): void {
    const submitter = event.submitter ?? null;
    const target = event.target as HTMLFormElement;
    if (this.#isReplaying) return this.#send(event, target, submitter);
    if (this.isSubmitting || this.isChecking) return setStopped(event);
    if (submitter?.hasAttribute('formnovalidate')) return this.#send(event, target, submitter);
    this.#check(event, submitter);
  }

  /** Checks everything; the event goes on only when all answers were immediate. */
  #check(event: SubmitEvent | null, submitter: HTMLElement | null): void {
    const { values, checks } = this.form;
    this.form.readAll();
    this.submitCount++;
    for (const group of this.form.groups) values.touched.add(group.path);
    checks.clearServerErrors();
    this.isChecking = true;
    const result = checks.run();
    const form = (event?.target as HTMLFormElement | undefined) ?? null;
    if (result === true) {
      this.isChecking = false;
      return this.#send(event, form, submitter);
    }
    if (event) setStopped(event);
    if (result === false) return void this.#fail();
    this.#setBusy(true, form);
    void result.then((isValid) => {
      this.#setBusy(false, form);
      if (!isValid) return this.#fail();
      // A new task: during the first submit's own dispatch the browser ignores another.
      setTimeout(() => {
        this.isChecking = false;
        if (form) this.#replay(form, submitter);
        else this.#send(null, null, submitter);
      });
    });
  }

  /** Raises the real submit again, now that the checks have passed. */
  #replay(form: HTMLFormElement, submitter: HTMLElement | null): void {
    this.#isReplaying = true;
    try {
      const isNative = submitter && 'form' in submitter && submitter.form === form;
      form.requestSubmit(isNative ? submitter : undefined);
    } finally {
      this.#isReplaying = false;
    }
  }

  async #fail(): Promise<void> {
    const errors = this.form.checks.errors;
    this.form.emit('form-invalid', { errors });
    const view = await this.form.checks.getView();
    this.isChecking = false;
    await view?.handleInvalidSubmit(this.form, errors);
    this.#finish(false);
  }

  #send(
    event: SubmitEvent | null,
    form: HTMLFormElement | null,
    submitter: HTMLElement | null,
  ): void {
    const detail: WarFormSubmitDetail = {
      values: this.form.getValues(),
      formData: form ? new FormData(form) : undefined,
      submitter,
    };
    if (this.form.host.submitHandler) {
      // The handler sends the values: the browser must not navigate.
      event?.preventDefault();
      void this.#runHandler(detail, form);
    } else if (!this.form.emit('form-submit', detail, true)) {
      event?.preventDefault();
      this.#finish(true);
    } else this.#sendNatively(event, form);
  }

  /** Leaves the browser to send the form, and blocks a second click meanwhile. */
  #sendNatively(event: SubmitEvent | null, form: HTMLFormElement | null): void {
    this.#finish(true);
    if (!event || !form) return;
    setTimeout(() => {
      // A page listener may have taken over, or the answer may open elsewhere.
      if (event.defaultPrevented || form.target || form.method === 'dialog') return;
      this.#setBusy(true, form);
      this.form.host.ownerDocument.defaultView?.addEventListener(
        'pageshow',
        () => this.#setBusy(false, form),
        { once: true },
      );
    });
  }

  async #runHandler(detail: WarFormSubmitDetail, form: HTMLFormElement | null): Promise<void> {
    const abort = (this.#abort = new AbortController());
    this.#setBusy(true, form);
    let result: unknown;
    let failure: { error: unknown } | undefined;
    try {
      result = await this.form.host.submitHandler!(detail.values, {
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
    await this.#report(detail, result, failure);
  }

  /** Shows the server's messages and says how the submit ended. */
  async #report(
    detail: WarFormSubmitDetail,
    result: unknown,
    failure: { error: unknown } | undefined,
  ): Promise<void> {
    const source = (failure ? failure.error : result) as
      | { errors?: unknown; fieldErrors?: unknown }
      | null
      | undefined;
    let errors = parseFormErrors(source?.errors ?? source?.fieldErrors);
    const isRefused = Object.keys(errors).length > 0;
    if (!failure && !isRefused) {
      this.form.emit('form-success', { values: detail.values, result });
      return this.#finish(true);
    }
    if (!isRefused) errors = { '': [this.form.text('formSubmitFailed')] };
    await this.form.checks.setServerErrors(errors);
    this.form.syncState();
    this.form.emit('form-error', { values: detail.values, error: failure?.error, errors });
    const view = await this.form.checks.getView();
    await view?.handleInvalidSubmit(this.form, errors);
    this.#finish(false);
  }

  #finish(isSent: boolean): void {
    for (const resolve of this.#waiting.splice(0)) resolve(isSent);
  }

  /** Marks the form and its submit buttons busy, keeping focus where it is. */
  #setBusy(isBusy: boolean, form: HTMLFormElement | null): void {
    this.#restore?.();
    this.#restore = undefined;
    this.isSubmitting = isBusy;
    if (isBusy) {
      const root: ParentNode = form ?? this.form.host;
      const undo = [...root.querySelectorAll<Button>(SUBMIT_BUTTONS)].map(setBusyMark);
      form?.setAttribute('aria-busy', 'true');
      this.#restore = () => {
        for (const restore of undo) restore();
        form?.removeAttribute('aria-busy');
      };
    }
    this.form.syncState();
  }
}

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
