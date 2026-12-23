import { type MultiSelectIssue, type MultiSelectServerErrors } from './ms-validation.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { guarded } from './multi-select-validation.js';
import { getErrors, applyRevalidate, setErrors, clearErrors, validity, validationMessage, checkValidity, emitValidity, getErrorsVisible } from './multi-select-validation.js';
import { handleInvalid, setCustomMessage, getSelectedItems } from './multi-select-validation.js';
import { MultiSelectBaseUpdateCycle } from './multi-select-base-update-cycle.js';

export class MultiSelectBaseValidation extends MultiSelectBaseUpdateCycle {
  /** Runs a developer callback and keeps a throw from breaking the field (A24-F25). */
  guarded<A extends unknown[], R>(name: string, fn: ((...args: A) => R) | undefined, fallback: R, ...args: A): R { return guarded<A, R>(getMultiSelectHost(this), name, fn, fallback, ...args); }

  /** All current issues: built-in rules, custom validators and server errors. */
  get errors(): MultiSelectIssue[] { return getErrors(getMultiSelectHost(this)); }

  /** Re-runs validation now, for dependencies the component cannot observe (A15-F15). */
  revalidate(): void { applyRevalidate(getMultiSelectHost(this)); }

  /** Applies server-side errors; they clear on the next value change. */
  setErrors(errors: MultiSelectServerErrors | null | undefined): void { setErrors(getMultiSelectHost(this), errors); }

  clearErrors(): void { clearErrors(getMultiSelectHost(this)); }

  /** A non-empty message makes the field invalid until it is set to ''. */
  setCustomValidity(message: string): void { setCustomMessage(getMultiSelectHost(this), message); }

  /** False when the browser leaves the field out of validation. */
  get willValidate(): boolean { return getMultiSelectHost(this).internals?.willValidate ?? true; }

  /** The option objects of the selected values, in selection order. */
  getSelectedItems(): unknown[] { return getSelectedItems(getMultiSelectHost(this)); }

  get validity(): ValidityState { return validity(getMultiSelectHost(this)); }

  get validationMessage(): string { return validationMessage(getMultiSelectHost(this)); }

  checkValidity(): boolean { return checkValidity(getMultiSelectHost(this)); }

  reportValidity(): boolean { return emitValidity(getMultiSelectHost(this)); }

  private get errorsVisible(): boolean {
    const host = getMultiSelectHost(this);
    return !host.disabled && !host.isFormDisabled && getErrorsVisible(host);
  }

  private readonly handleInvalidEvent = (event: Event): void => {
    const host = getMultiSelectHost(this);
    // The field shows the message itself, so the browser's bubble would repeat it.
    if (host.showErrors && host.errorPlacement !== 'none') event.preventDefault();
    handleInvalid(host);
  };
}
