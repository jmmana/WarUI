import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseState } from './checkbox-base-state.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Programmatic state, form participation and validation of the checkbox. */
export abstract class CheckboxBaseValidation extends CheckboxBaseState {
  /** @exception sync-public-contract: the browser calls this form-associated callback synchronously. */
  formDisabledCallback(disabled: boolean): void {
    const host = getCheckboxHost(this);
    host.formDisabled = disabled;
    this.requestUpdate();
  }

  /** @exception sync-public-contract: the browser calls this form-associated callback during form.reset(). */
  formResetCallback(): void {
    this.reset();
  }

  /** @exception sync-public-contract: callers read `checked` and count war-change right after check(). */
  check(): void {
    const host = getCheckboxHost(this);
    host.setState(true, false, 'programmatic');
  }

  /** @exception sync-public-contract: callers read `checked` and count war-change right after uncheck(). */
  uncheck(): void {
    const host = getCheckboxHost(this);
    host.setState(false, false, 'programmatic');
  }

  /** @exception sync-public-contract: callers read `checked` and count war-change right after toggle(). */
  toggle(): void {
    const host = getCheckboxHost(this);
    host.setState(!host.checked, false, 'programmatic');
  }

  /** @exception sync-public-contract: callers read `indeterminate` right after the call. */
  setIndeterminate(value = true): void {
    const host = getCheckboxHost(this);
    host.setState(host.checked, value, 'programmatic');
  }

  /** @exception sync-public-contract: called by formResetCallback(), the form reset listener and resetGroup(); state is reset on return. */
  reset(): void {
    const host = getCheckboxHost(this);
    host.error = '';
    host.errorMessage = '';
    host.serverError = '';
    host.customValidityMessage = '';
    host.invalid = false;
    host.validationAttempted = false;
    host.validationError = '';
    host.groupConstraintError = false;
    host.dirty = false;
    host.touched = false;
    host.setState(host.defaultChecked, false, 'reset');
  }

  /** @exception sync-public-contract: a getter must answer at once; forms and callers read it. */
  get validity():
    | ValidityState
    | { valid: boolean; valueMissing: boolean; customError: boolean } {
    const host = getCheckboxHost(this);
    return host.internals?.validity ?? this.computeValidity();
  }

  /** @exception sync-public-contract: a getter must answer at once; forms and callers read it. */
  get validationMessage(): string {
    const host = getCheckboxHost(this);
    return host.internals?.validationMessage || this.currentErrorMessage();
  }

  /** @exception sync-public-contract: returns the result to forms, reportValidity() and the submit listener. */
  checkValidity(): boolean {
    const host = getCheckboxHost(this);
    host.validationAttempted = true;
    this.runValidation();
    this.requestUpdate();
    return this.computeValidity().valid;
  }

  /** @exception sync-public-contract: returns the result to the caller on the same call. */
  reportValidity(): boolean {
    const host = getCheckboxHost(this);
    const valid = this.checkValidity();
    if (!valid) handleInternalsReport(host.internals);
    return valid;
  }

  /** @exception sync-public-contract: callers read `validity` and `validationMessage` right after the call. */
  setCustomValidity(message: string): void {
    const host = getCheckboxHost(this);
    host.customValidityMessage = message;
    this.runValidation();
  }

  /** @exception sync-public-contract: callers count war-form-state-change right after the call. */
  setFormFieldState(state: { dirty?: boolean; touched?: boolean }): void {
    const host = getCheckboxHost(this);
    if (state.dirty !== undefined) host.dirty = state.dirty;
    if (state.touched !== undefined) host.touched = state.touched;
    this.requestUpdate();
    this.emit('form-state-change', {
      dirty: host.dirty,
      touched: host.touched,
    });
  }

  /** Returns the first error message in priority order, or the required message when unchecked. @exception default-path */
  private currentErrorMessage(): string {
    const host = getCheckboxHost(this);
    if (host.serverError) return host.serverError;
    if (host.errorMessage || host.error) return host.errorMessage || host.error;
    if (host.validationError) return host.validationError;
    if (host.customValidityMessage) return host.customValidityMessage;
    return host.required && !host.checked
      ? host.localize.message('checkboxRequired')
      : '';
  }

  /** Computes whether the value is missing or a custom error is set. @exception default-path */
  private computeValidity(): {
    valid: boolean;
    valueMissing: boolean;
    customError: boolean;
  } {
    const host = getCheckboxHost(this);
    const valueMissing = host.required && !host.checked;
    const customError = Boolean(
      host.serverError ||
      host.errorMessage ||
      host.error ||
      host.validationError ||
      host.customValidityMessage,
    );
    return { valid: !valueMissing && !customError, valueMissing, customError };
  }

  /** Pushes the validity state and message to the form internals. @exception default-path */
  private syncValidity(): void {
    const host = getCheckboxHost(this);
    const validity = this.computeValidity();
    setInternalsValidity(
      host.internals,
      validity.valueMissing
        ? { valueMissing: true }
        : validity.customError
          ? { customError: true }
          : {},
      this.currentErrorMessage(),
      this.renderRoot.querySelector('[part="control"]') ?? undefined,
    );
  }

  /** @exception sync-public-contract: run inside checkValidity(), setCustomValidity() and setState(), which return the result. */
  private runValidation(): void {
    const host = getCheckboxHost(this);
    try {
      host.validationError = host.validator?.(host.value, host.checked) || '';
    } catch {
      host.validationError = 'Validation could not be completed.';
    }
    host.invalid = !this.computeValidity().valid;
  }

  /** Returns the error to show, hiding it until the validate-on trigger has happened. @exception default-path */
  private displayedErrorMessage(): string {
    const host = getCheckboxHost(this);
    if (host.error || host.errorMessage || host.serverError)
      return this.currentErrorMessage();
    const shouldShow =
      host.validationAttempted ||
      (host.validateOn === 'change' && host.dirty) ||
      (host.validateOn === 'blur' && host.touched);
    return shouldShow ? this.currentErrorMessage() : '';
  }
}
