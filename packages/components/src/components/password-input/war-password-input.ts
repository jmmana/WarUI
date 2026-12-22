import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { passwordInputStyles } from './styles.js';
import { en as passwordInputEnglish } from '@warlockcode/warui-core/i18n/messages/password-input';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { type WarPasswordInputStrengthDetail } from './password-input-types.js';

registerMessages('password-input', 'en', passwordInputEnglish);

import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseFieldProperties } from './password-input-base-field-properties.js';

/**
 * A native password field with optional visibility and entry controls.
 * @tag war-password-input
 * @slot toggle - Decorative content for the visibility button.
 * @fires war-input - The native field value changed. Read the value property as needed.
 * @fires war-visibility-change - Visibility changed through a field interaction.
 * @fires war-change - The edit was committed; the detail has no password.
 * @fires war-strength-change - The strength score changed.
 * @fires war-action - A built-in control was used.
 * @fires war-passkey-request - The passkey button was pressed.
 * @fires war-remember-change - The remember me box changed.
 * @fires war-continue - The first step of a two-step sign-in is complete.
 * @slot prefix - Content before the field.
 * @slot suffix - Content after the field.
 * @slot help - Extra helper content.
 * @csspart label - Field label.
 * @csspart input - Native password field.
 * @csspart hint - Helper message.
 * @csspart error - Error message.
 * @csspart visibility-button - Visibility control.
 * @csspart clear-button - Clear control.
 * @csspart caps-lock-warning - Caps Lock status.
 */
export class WarPasswordInput extends PasswordInputBaseFieldProperties {
  static readonly formAssociated = true;


  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };




  /** Loaded when one of their properties is set; `password-input/full` loads all. */
  static override features = defineFeatures({
    meter: {
      props: { strengthMeter: false },
      load: () => import('./features/meter.js'),
    },
    rules: {
      props: { showRules: false, rulesOnFocus: false },
      load: () => import('./features/rules.js'),
    },
    keyboard: {
      props: { virtualKeyboard: false },
      load: () => import('./features/keyboard.js'),
    },
    extras: {
      props: {
        confirm: false,
        showEstimate: false,
        lastUsed: '',
        rememberMe: false,
        forgotHref: '',
        passkey: false,
        twoStep: false,
        help: '',
      },
      load: () => import('./features/extras.js'),
    },
    lockout: {
      props: { maxAttempts: 0, lockedUntil: 0, retryAfter: 0 },
      load: () => import('./features/lockout.js'),
    },
  });


  static override styles = passwordInputStyles;


  /** Finds the owning form when the element connects. @exception default-path */
  override connectedCallback(): void {
    const host = getPasswordInputHost(this);
    super.connectedCallback();
    host.form = this.closest('form') ?? undefined;
    host.form?.addEventListener('submit', host.formSubmitted);
    this.ownerDocument.addEventListener('visibilitychange', host.pageHidden);
  }


  /** Hides the password and clears timers when the element disconnects. @exception default-path */
  override disconnectedCallback(): void {
    const host = getPasswordInputHost(this);
    super.disconnectedCallback();
    this.visible = false;
    host.resetPreview();
    clearTimeout(host.hideTimer);
    clearTimeout(host.unlockTimer);
    clearInterval(host.countdown);
    host.form?.removeEventListener('submit', host.formSubmitted);
    this.ownerDocument.removeEventListener('visibilitychange', host.pageHidden);
  }


  /** Normalizes the value and applies retry changes before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getPasswordInputHost(this);
    if (typeof this.value !== 'string') this.value = '';
    if (changed.has('retryAfter'))
      host.waiting = Math.max(0, Math.ceil(this.retryAfter || 0));
    if (changed.has('value') || changed.has('breachCheck'))
      void host.runCheck();
    if (changed.has('mode') && this.mode)
      this.autocomplete =
        this.mode === 'sign-up' ? 'new-password' : 'current-password';
    if (host.blocked) {
      this.visible = false;
      host.capsLock = false;
      host.resetPreview();
    }
    if (changed.has('visible') || changed.has('autoHide')) {
      clearTimeout(host.hideTimer);
      if (this.visible && Number.isFinite(this.autoHide) && this.autoHide > 0) {
        host.hideTimer = setTimeout(
          () => host.setVisibility(false),
          this.autoHide,
        );
      }
    }
  }


  /** Syncs the mask scroll and the form after each render. @exception default-path */
  protected override updated(): void {
    const host = getPasswordInputHost(this);
    host.syncMaskScroll();
    host.syncForm();
    const previous = host.estimate.score;
    host.estimate = host.measure();
    if (previous !== host.estimate.score)
      this.emit<WarPasswordInputStrengthDetail>('strength-change', {
        score: host.estimate.score,
        previous,
      });
    const invalid = !!this.value && !!this.validationMessage;
    this.toggleAttribute('data-revealed', this.type === 'text');
    this.toggleAttribute('data-filled', !!this.value);
    this.toggleAttribute('data-invalid', invalid || !!this.error);
    this.toggleAttribute('data-locked', this.locked);
    this.setAttribute('data-strength', String(host.estimate.score));
  }
}

defineWarElement('password-input', WarPasswordInput);

export { type WarPasswordVisibilityDetail, type WarPasswordInputChangeDetail, type WarPasswordInputStrengthDetail, type WarPasswordInputDiagnostics, type WarPasswordInputValidator, type WarPasswordInputBreachCheck } from './password-input-types.js';
