import { secureRandom, generatePassphrase, generatePassword } from './generator.js';
import type { WarPasswordInputChangeDetail } from './password-input-types.js';
import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseRules } from './password-input-base-rules.js';

/** Clear, reveal, generate and commit actions of the password input. */
export abstract class PasswordInputBaseActions extends PasswordInputBaseRules {
  /**
   * Empties the field and its confirmation.
   * @exception sync-public-contract: public method WarPasswordInput.clear(): callers read value and events right after the call.
   */
  clear(): void {
    const host = getPasswordInputHost(this);
    if (host.blocked || !host.value) return;
    host.value = '';
    host.confirmValue = '';
    host.notice = '';
    host.resetPreview();
    host.setVisibility(false);
    this.emit('input', null);
    this.action('clear');
  }


  /**
   * Reveals the password.
   * @exception sync-public-contract: public method WarPasswordInput.show(): callers read visibility right after the call.
   */
  show(): void {
    const host = getPasswordInputHost(this);
    host.setVisibility(true);
  }


  /**
   * Hides the password.
   * @exception sync-public-contract: public method WarPasswordInput.hide(): callers read visibility right after the call.
   */
  hide(): void {
    const host = getPasswordInputHost(this);
    host.setVisibility(false);
  }


  /**
   * Selects the text of the native field.
   * @exception sync-public-contract: public method WarPasswordInput.select(): the selection must exist when the call returns.
   */
  select(): void {
    this.renderRoot.querySelector('input')?.select();
  }


  /**
   * Fills the field with a new random password or passphrase.
   * @exception sync-public-contract: public method WarPasswordInput.generate(): callers read value and events right after the call.
   */
  generate(): void {
    const host = getPasswordInputHost(this);
    if (host.blocked) return;
    const random = host.random ?? secureRandom;
    host.value =
      host.generator === 'passphrase'
        ? generatePassphrase(host.generatorLength || 5, '-', random)
        : generatePassword(
            host.generatorLength || Math.max(16, host.minLength),
            random,
          );
    host.confirmValue = host.value;
    host.setVisibility(true);
    host.notice = 'passwordGenerated';
    this.emit('input', null);
    this.action('generate');
    this.committed();
  }


  /**
   * Emits the action event for a built-in control.
   * @exception sync-public-contract: called by the public clear() and generate(), which are synchronous, and by the paste handler.
   */
  private action(action: string): void {
    this.emit('action', { action });
  }


  /** Fires the change event after the value is committed. @exception default-path */
  private readonly committed = (): void => {
    const host = getPasswordInputHost(this);
    this.emit<WarPasswordInputChangeDetail>('change', {
      filled: !!host.value,
      valid: !host.validationMessage,
      score: this.score,
    });
  };


  /**
   * Applies the disabled state from the form.
   * @exception sync-public-contract: browser form callback formDisabledCallback runs before any lazy module can download.
   */
  formDisabledCallback(disabled: boolean): void {
    const host = getPasswordInputHost(this);
    host.formDisabled = disabled;
  }


  private readonly formSubmitted = (): void => {
    const host = getPasswordInputHost(this);
    if (host.wipeOnSubmit)
      queueMicrotask(() => {
        host.value = host.confirmValue = '';
        host.setVisibility(false);
      });
  };


  private readonly pageHidden = (): void => {
    const host = getPasswordInputHost(this);
    if (this.ownerDocument.visibilityState === 'hidden')
      host.setVisibility(false);
  };
}
