import type { PropertyDeclarations } from 'lit';
import { PinInputBaseLocaleProperties } from './pin-input-base-locale-properties.js';

/** Submission, state, validation and accessibility properties of the pin input.
 *
 * @attr {boolean} auto-submit - Submits the parent form when the code is complete.
 * @attr {WarPinInputState} state - `idle` (default), `verifying`, `success` or `error`.
 * @attr {WarPinInputErrorBehavior} error-behavior - What an `error` state does: `none`, `shake`, `clear` or `shake-clear`.
 * @attr {number} attempts - Maximum failed attempts before lockout; 0 (default) is unlimited.
 * @attr {number} resend-in - Seconds before the resend button enables; 0 hides the button.
 * @attr {number} expires-in - Seconds until the code expires; 0 disables the countdown.
 * @attr {boolean} success-animation - Pops the boxes when the state becomes `success`.
 * @attr {string} error - Error message shown under the code.
 * @attr {string} hint - Helper text shown under the code.
 * @attr {number} mismatch-index - Zero-based box flagged as probably wrong; -1 (default) none.
 * @attr {WarPinInputValidateOn} validate-on - When `error` shows: `complete` (default), `input`, `blur` or `submit`.
 * @attr {WarPinInputPattern} pattern - Preset for a use case: `otp` (6 digits), `pin` (4 masked digits), `verify` (6 digits as 3-3), `key` (16 upper-case characters as 4-4-4-4) or `pairing` (6 upper-case characters). Attributes you set win over the preset.
 * @attr {WarPinInputSize} size - `sm`, `md` (default) or `lg`.
 * @attr {WarPinInputShape} shape - `rounded` (default), `square` or `circle`.
 * @attr {string} default-value - Initial code and the value restored by a form reset.
 * @attr {string} alternative - Label of an alternative-method button (passkey, biometrics); empty hides it.
 * @attr {string} announce - Screen-reader verbosity: `off`, `errors` (default, only the visible messages) or `all` (progress too).
 * @attr {string} text-alternative - `off` (default), `hidden` or `visible` text form of the boxes.
 * @attr {boolean} keyboard-alternatives - Shows Paste and Clear buttons so no gesture is needed.
 */
export abstract class PinInputBaseStateProperties extends PinInputBaseLocaleProperties {
  static override properties: PropertyDeclarations = {
    autoSubmit: { attribute: 'auto-submit', type: Boolean, reflect: true },

    state: { reflect: true },

    errorBehavior: { attribute: 'error-behavior', reflect: true },

    attempts: { type: Number, reflect: true },

    resendIn: { attribute: 'resend-in', type: Number, reflect: true },

    expiresIn: { attribute: 'expires-in', type: Number, reflect: true },

    successAnimation: {
      attribute: 'success-animation',
      type: Boolean,
      reflect: true,
    },

    error: { reflect: true },

    hint: { reflect: true },

    mismatchIndex: { attribute: 'mismatch-index', type: Number, reflect: true },

    validateOn: { attribute: 'validate-on', reflect: true },

    verify: { attribute: false },

    pattern: { reflect: true },

    size: { reflect: true },

    shape: { reflect: true },

    defaultValue: { attribute: 'default-value' },

    alternative: { reflect: true },

    hostLabel: { attribute: 'aria-label' },

    labelledBy: { attribute: 'aria-labelledby' },

    describedBy: { attribute: 'aria-describedby' },

    announce: { reflect: true },

    textAlternative: { attribute: 'text-alternative', reflect: true },

    keyboardAlternatives: {
      attribute: 'keyboard-alternatives',
      type: Boolean,
      reflect: true,
    },
  };


  declare autoSubmit: boolean;

  declare state: 'idle' | 'verifying' | 'success' | 'error';

  declare errorBehavior: 'none' | 'shake' | 'clear' | 'shake-clear';

  declare attempts: number;

  declare resendIn: number;

  declare expiresIn: number;

  declare successAnimation: boolean;

  declare error: string;

  declare hint: string;

  declare mismatchIndex: number;

  declare validateOn: 'complete' | 'input' | 'blur' | 'submit';

  /** Async check run when the code completes; resolves true or false. */
  declare verify: ((value: string) => Promise<boolean>) | undefined;

  declare pattern: 'otp' | 'pin' | 'verify' | 'key' | 'pairing' | undefined;

  declare size: 'sm' | 'md' | 'lg';

  declare shape: 'rounded' | 'square' | 'circle';

  declare defaultValue: string | undefined;

  declare alternative: string;


  declare hostLabel: string | null;

  declare labelledBy: string | null;

  declare describedBy: string | null;

  declare announce: 'off' | 'errors' | 'all';

  declare textAlternative: 'off' | 'hidden' | 'visible';

  declare keyboardAlternatives: boolean;

  constructor() {
    super();
    this.autoSubmit = false;
    this.state = 'idle';
    this.errorBehavior = 'none';
    this.attempts = 0;
    this.resendIn = 0;
    this.expiresIn = 0;
    this.successAnimation = false;
    this.error = '';
    this.hint = '';
    this.mismatchIndex = -1;
    this.validateOn = 'complete';
    this.verify = undefined;
    this.pattern = undefined;
    this.size = 'md';
    this.shape = 'rounded';
    this.defaultValue = undefined;
    this.alternative = '';
    this.hostLabel = null;
    this.labelledBy = null;
    this.describedBy = null;
    this.announce = 'errors';
    this.textAlternative = 'off';
    this.keyboardAlternatives = false;
  }

}
