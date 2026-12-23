import { AsyncValidation } from './select-async-validate.js';
import { type Item, same, isRecord, str } from './select-model.js';
import { SelectValueSelection } from './select-value-selection.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';


/** Form value, validity and async validation of the select. */
export abstract class SelectValueValidation extends SelectValueSelection {
  /** Async validator that syncs the form and renders when a check settles. */
  protected asyncCheck = new AsyncValidation(() => {
    this.syncForm();
    this.requestUpdate();
  });


  /** Item of the current value, remembered for remote results. */
  protected get selected(): Item | undefined {
    const value = this.getValue();
    const found = this.items.find((item) => this.isSame(item.value, value));
    if (found) return (this.remembered = found);
    // Remote results change with the query; the selection keeps its label.
    return this.remembered && this.isSame(this.remembered.value, value)
      ? this.remembered
      : undefined;
  }


  /** Status text when the stack has no items. */
  protected get empty(): boolean {
    if (this.multiple) return !this.list.length;
    const value = this.getValue();
    return (
      !this.selected &&
      (value === null || value === '' || same(value, this.clearValue))
    );
  }


  /** Validation message of the current state, empty when valid. */
  protected get problem(): string {
    if (this.error) return this.error;
    const value = this.getValue();
    if (this.required && this.empty) return this.text('required');
    if (this.multiple && this.list.length < this.minSelected)
      return this.text('minReached', this.minSelected);
    const context = this.fieldContext();
    for (const validator of this.validators) {
      const message = validator(value, this.selected?.option ?? null, context);
      if (message) return message;
    }
    if (this.asyncCheck.message) return this.asyncCheck.message;
    if (this.asyncCheck.pending && this.asyncBlocks)
      return this.text('validating');
    const check = this.schema?.['~standard'].validate(value);
    if (check && !(check instanceof Promise) && check.issues?.length)
      return check.issues[0]!.message;
    return '';
  }


  /** Values of the other fields of the form, for cross-field rules. */
  protected fieldContext(): { values: Record<string, unknown> } {
    const values: Record<string, unknown> = {};
    const form = this.internals?.form ?? this.closest('form');
    if (form)
      for (const [key, value] of new FormData(form).entries())
        if (key !== this.name) values[key] = value;
    return { values };
  }


  /** Focuses the select when it is the first invalid field; returns whether it was invalid. */
  focusIfInvalid(): boolean {
    if (!this.problem) return false;
    this.renderRoot?.querySelector<HTMLElement>('[part=trigger]')?.focus();
    return true;
  }


  /** What a page-level error summary needs to link to this field. */
  errorSummaryItem(): {
    id: string;
    name: string;
    label: string;
    message: string;
  } | null {
    const message = this.problem;
    if (!message) return null;
    return { id: this.uid, name: this.name, label: this.label, message };
  }


  /** The versioned controlled-field contract: value, name, error and handlers. */
  getFieldContract() {
    return {
      version: 1,
      name: this.name,
      value: this.getValue(),
      error: this.problem,
      onChange: (value: unknown) =>
        (this as unknown as { setValue(v: unknown): void }).setValue(value),
      onBlur: () => this.dispatchEvent(new FocusEvent('blur')),
    };
  }


  /** Reads a selection from a query string or form data, using the element's `name`. */
  static valueFrom(
    source: URLSearchParams | FormData,
    name: string,
    multiple = false,
  ): string | string[] | null {
    const all = source.getAll(name).map(String);
    if (multiple) return all;
    return all[0] ?? null;
  }


  /** Text submitted to a form for one value. */
  protected formText(value: unknown): string {
    if (this.serialize) return this.serialize(value);
    if (value === null || value === undefined) return '';
    return isRecord(value) ? JSON.stringify(value) : str(value);
  }


  /** Value submitted with the form, one entry per value when multiple. */
  protected submission(disabled: boolean): string | FormData | null {
    if (disabled) return null;
    if (!this.multiple) return this.formText(this.getValue());
    const data = new FormData();
    for (const value of this.list) data.append(this.name, this.formText(value));
    return data;
  }


  protected validityFlags(): ValidityStateFlags {
    return !this.error && this.required && this.empty
      ? { valueMissing: true }
      : { customError: true };
  }


  /** Most values a user can pick; 0 means no limit. */
  protected get cap(): number {
    return this.maxSelected;
  }


  protected get asyncBlocks(): boolean {
    return this.asyncPolicy === 'block';
  }


  /** Whether an async validator is running. */
  get asyncPending(): boolean {
    return this.asyncCheck.pending;
  }


  /** Runs the async validators in order and returns the first issue found. */
  protected runAsyncValidators(): void {
    if (!this.asyncValidators.length) return;
    let key: string;
    try {
      key = JSON.stringify(this.getValue()) ?? '';
    } catch {
      key = String(this.getValue());
    }
    if (key === this.asyncKey) return;
    this.asyncKey = key;
    this.asyncCheck.message = '';
    this.asyncCheck.schedule(
      this.getValue(),
      this.asyncValidators,
      this.asyncDebounce,
    );
  }


  /** Sends the current pressed value to the form. */
  protected syncForm(): void {
    this.runAsyncValidators();
    const disabled = this.disabled || this.formDisabled;
    // Skips `serialize` where the method is missing (jsdom): there is no form value to build.
    if (this.internals?.setFormValue)
      setInternalsFormValue(this.internals, this.submission(disabled));
    const message = this.problem;
    const anchor =
      this.renderRoot?.querySelector<HTMLElement>('[part=trigger]') ??
      undefined;
    if (!message) setInternalsValidity(this.internals, {});
    else setInternalsValidity(this.internals, this.validityFlags(), message, anchor);
  }


  /**
   * Emits a cancelable event. Listeners may call `detail.waitUntil(promise)`;
   * resolving to `false`, rejecting or timing out refuses the action.
   */
  protected guard(name: string, detail: object, proceed: () => void): void {
    const waits: PromiseLike<unknown>[] = [];
    Object.defineProperty(detail, 'waitUntil', {
      value: (promise: PromiseLike<unknown>) => waits.push(promise),
      configurable: true,
    });
    if (!this.emit(name, detail, { cancelable: true })) return;
    if (!waits.length) return proceed();
    this.vetoPending = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<boolean>((resolve) => {
      if (this.pendingTimeout > 0)
        timer = setTimeout(() => resolve(false), this.pendingTimeout);
    });
    const done = (allowed: boolean) => {
      clearTimeout(timer);
      this.vetoPending = false;
      if (allowed) proceed();
    };
    void Promise.race([
      Promise.all(waits).then((results) => !results.includes(false)),
      ...(this.pendingTimeout > 0 ? [limit] : []),
    ]).then(done, () => done(false));
  }
}
