import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseState } from './checkbox-base-state.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Programmatic state, form participation and validation of the checkbox. */
export abstract class CheckboxBaseValidation extends CheckboxBaseState {
  formDisabledCallback(disabled: boolean): void {
    const host = getCheckboxHost(this);
    host.formDisabled = disabled;
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.reset();
  }

  check(): void {
    const host = getCheckboxHost(this);
    host.setState(true, false, 'programmatic');
  }

  uncheck(): void {
    const host = getCheckboxHost(this);
    host.setState(false, false, 'programmatic');
  }

  toggle(): void {
    const host = getCheckboxHost(this);
    host.setState(!host.checked, false, 'programmatic');
  }

  setIndeterminate(value = true): void {
    const host = getCheckboxHost(this);
    host.setState(host.checked, value, 'programmatic');
  }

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

  get validity():
    | ValidityState
    | { valid: boolean; valueMissing: boolean; customError: boolean } {
    const host = getCheckboxHost(this);
    return host.internals?.validity ?? this.computeValidity();
  }

  get validationMessage(): string {
    const host = getCheckboxHost(this);
    return host.internals?.validationMessage || this.currentErrorMessage();
  }

  checkValidity(): boolean {
    const host = getCheckboxHost(this);
    host.validationAttempted = true;
    this.runValidation();
    this.requestUpdate();
    return this.computeValidity().valid;
  }

  reportValidity(): boolean {
    const host = getCheckboxHost(this);
    const valid = this.checkValidity();
    if (!valid) handleInternalsReport(host.internals);
    return valid;
  }

  setCustomValidity(message: string): void {
    const host = getCheckboxHost(this);
    host.customValidityMessage = message;
    this.runValidation();
  }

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
