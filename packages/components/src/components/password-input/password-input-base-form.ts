import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseCheck } from './password-input-base-check.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Form validity, reset and form syncing of the password input. */
export abstract class PasswordInputBaseForm extends PasswordInputBaseCheck {
  /** Returns the input type, text while visible and password otherwise. @exception default-path */
  get type(): 'password' | 'text' {
    const host = getPasswordInputHost(this);
    return host.visible && !host.blocked ? 'text' : 'password';
  }


  /**
   * Focuses the native field.
   * @exception sync-public-contract: public method WarPasswordInput.focus(): focus must move when the call returns.
   */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector('input')?.focus(options);
  }


  /** Message of the first failed constraint, or an empty string when valid. @exception default-path */
  get validationMessage(): string {
    const host = getPasswordInputHost(this);
    if (host.blocked) return '';
    if (host.error) return host.error;
    const length = host.value.length;
    if (host.required && !length) return host.text('passwordRequired');
    if (!length) return '';
    if (length < host.minLength) return host.text('passwordTooShort');
    if (host.maxLength > 0 && length > host.maxLength)
      return host.text('passwordTooLong');
    if (host.whitespace === 'reject' && /\s/u.test(host.value))
      return host.text('passwordSpaces');
    if (this.rules.some((rule) => !rule.met)) return host.text('passwordUnmet');
    for (const validator of host.validators) {
      const message = validator(host.value);
      if (message) return message;
    }
    if (host.confirm && host.confirmValue !== host.value)
      return host.text('passwordMismatch');
    return '';
  }


  /**
   * Returns whether the value satisfies every constraint.
   * @exception sync-public-contract: public method WarPasswordInput.checkValidity() returns its result to the caller at once.
   */
  checkValidity(): boolean {
    this.syncForm();
    return !this.validationMessage;
  }


  /**
   * Same as checkValidity, and lets the browser show the message.
   * @exception sync-public-contract: public method WarPasswordInput.reportValidity() returns its result to the caller at once.
   */
  reportValidity(): boolean {
    const host = getPasswordInputHost(this);
    const valid = this.checkValidity();
    if (!valid) handleInternalsReport(host.internals);
    return valid;
  }


  /**
   * Restores the initial value on form reset.
   * @exception sync-public-contract: browser form callback formResetCallback runs before any lazy module can download.
   */
  formResetCallback(): void {
    const host = getPasswordInputHost(this);
    host.value = host.confirmValue = host.notice = '';
    host.visible = false;
  }


  /** Sends the value and validity to the form. @exception default-path */
  private syncForm(): void {
    const host = getPasswordInputHost(this);
    setInternalsFormValue(host.internals, host.disabled ? null : host.value);
    const message = this.validationMessage;
    const length = host.value.length;
    setInternalsValidity(
      host.internals,
      message
        ? {
            customError: true,
            valueMissing: host.required && !length,
            tooShort: !!length && length < host.minLength,
            tooLong: host.maxLength > 0 && length > host.maxLength,
          }
        : {},
      message,
      this.renderRoot.querySelector('input') ?? undefined,
    );
  }
}
