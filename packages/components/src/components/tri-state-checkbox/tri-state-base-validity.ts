import type { WarTriState } from './tri-state-types.js';
import { defaultOrder } from './tri-state-values.js';
import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseState } from './tri-state-base-state.js';

/** Validity, form value and focus handling of the tri-state checkbox. */
export abstract class TriStateBaseValidity extends TriStateBaseState {
  /** Validity flags computed from required, validator and custom errors. @exception default-path */
  get validity(): { valueMissing: boolean; customError: boolean; valid: boolean } {
    const host = getTriStateHost(this);
    const state = host.getState();
    const valueMissing =
      host.required &&
      (state === 'unchecked' ||
        (state === 'indeterminate' && !host.allowIndeterminateAsValid));
    const customError =
      host.invalid || !!host.customMessage || !!this.validatorMessage();
    return { valueMissing, customError, valid: !valueMissing && !customError };
  }

  /** Stays in the core because the public API reads validationMessage synchronously. @exception sync-public-contract */
  get validationMessage(): string {
    const host = getTriStateHost(this);
    const v = this.validity;
    if (v.valid) return '';
    if (host.customMessage) return host.customMessage;
    const fromValidator = this.validatorMessage();
    if (fromValidator) return fromValidator;
    if (host.invalid && host.errorMessage) return host.errorMessage;
    return (
      host.errorMessage || host.localize.message('triStateRequired')
    );
  }

  /** Returns the message of the custom validator for the current state. @exception default-path */
  private validatorMessage(): string {
    const host = getTriStateHost(this);
    if (typeof host.validator !== 'function') return '';
    const result = host.validator(host.getState());
    if (result === true || result == null || result === '') return '';
    return typeof result === 'string' ? result : 'Invalid value';
  }

  /** Recorded transitions while `trackHistory` is on. @exception sync-public-contract */
  getStateHistory(): readonly {
    from: WarTriState;
    to: WarTriState;
    at: number;
    source: string;
  }[] {
    return [...this.history];
  }

  clearStateHistory(): void {
    this.history = [];
    this.requestUpdate();
  }

  /** Stays in the core because the public API reads focus synchronously. @exception sync-public-contract */
  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.focus(options);
  }

  /** Stays in the core because the public API reads blur synchronously. @exception sync-public-contract */
  override blur(): void {
    this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.blur();
  }

  /** Stays in the core because the public API reads checkValidity synchronously. @exception sync-public-contract */
  checkValidity(): boolean {
    const valid = this.validity.valid;
    if (!valid) this.emitInvalid('programmatic');
    return valid;
  }

  /** Stays in the core because the public API reads reportValidity synchronously. @exception sync-public-contract */
  reportValidity(): boolean {
    const host = getTriStateHost(this);
    const valid = this.validity.valid;
    if (!valid) {
      host.errorShown = true;
      this.emitInvalid('report');
      this.shadowRoot?.querySelector<HTMLElement>('[part=control]')?.focus();
    }
    return valid;
  }

  /** Stays in the core because the public API reads setCustomValidity synchronously. @exception sync-public-contract */
  setCustomValidity(message: string): void {
    const host = getTriStateHost(this);
    host.customMessage = message ?? '';
    this.requestUpdate();
  }

  /** Emits the invalid event for the public `checkValidity()` and `reportValidity()` methods. @exception sync-public-contract */
  private emitInvalid(source: string): void {
    const host = getTriStateHost(this);
    this.emit('invalid', {
      state: host.getState(),
      validity: this.validity,
      validationMessage: this.validationMessage,
      source,
    });
  }

  /** Stays in the core because the public API reads getFormSnapshot synchronously. @exception sync-public-contract */
  getFormSnapshot(): Record<string, unknown> {
    const host = getTriStateHost(this);
    return {
      name: host.name,
      state: host.getState(),
      value: host.value,
      dirty: host.dirty,
      touched: host.touched,
      required: host.required,
      valid: this.validity.valid,
      validationMessage: this.validationMessage,
    };
  }

  /** Stays in the core because the public API reads toJSON synchronously. @exception sync-public-contract */
  toJSON(): Record<string, unknown> {
    return this.getFormSnapshot();
  }

  /** Stays in the core because the public API reads formStateRestoreCallback synchronously. @exception sync-public-contract */
  formStateRestoreCallback(restored: string | File | FormData | null): void {
    const host = getTriStateHost(this);
    const value = typeof restored === 'string' ? restored : '';
    const state = ([...defaultOrder] as string[]).find(
      (s) => host.valueFor(s as WarTriState) === value || s === value,
    );
    if (state) host.setState(state as WarTriState);
  }

  /** Returns the form value for the current state, or null when disabled. @exception default-path */
  private formValue(): string | null {
    const host = getTriStateHost(this);
    if (host.disabled || host.formDisabled) return null;
    const state = host.getState();
    if (state === 'indeterminate' && !host.submitWhenIndeterminate) return null;
    if (state === 'unchecked' && !host.submitWhenUnchecked) return null;
    return host.value;
  }

  /** Tells whether the error message is shown. @exception default-path */
  private showError(): boolean {
    const host = getTriStateHost(this);
    return host.invalid || host.errorShown;
  }
}
