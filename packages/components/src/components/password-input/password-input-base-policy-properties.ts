import type { WarPasswordInputRandom } from './generator.js';
import type { WarPasswordInputValidator } from './password-input-types.js';
import type { PropertyDeclarations } from 'lit';
import { PasswordInputBaseStateProperties } from './password-input-base-state-properties.js';

/** Generator, sign-in and attempt properties of the password input. */
export abstract class PasswordInputBasePolicyProperties extends PasswordInputBaseStateProperties {
  static override properties: PropertyDeclarations = {
    generator: {},

    generatorLength: { type: Number, attribute: 'generator-length' },

    random: { attribute: false },

    noPaste: { type: Boolean, attribute: 'no-paste' },

    whitespace: {},

    passkey: { type: Boolean },

    virtualKeyboard: { type: Boolean, attribute: 'virtual-keyboard' },

    rememberMe: { type: Boolean, attribute: 'remember-me' },

    remember: { type: Boolean },

    lastUsed: { attribute: 'last-used' },

    forgotHref: { attribute: 'forgot-href' },

    maxAttempts: { type: Number, attribute: 'max-attempts' },

    attempts: { type: Number },

    lockedUntil: { type: Number, attribute: 'locked-until' },

    retryAfter: { type: Number, attribute: 'retry-after' },

    validators: { attribute: false },

    mode: {},

    wipeOnSubmit: { type: Boolean, attribute: 'wipe-on-submit' },

    caution: { type: Boolean },

    twoStep: { type: Boolean, attribute: 'two-step' },
  };


  declare generator: '' | 'password' | 'passphrase';

  declare generatorLength: number;

  declare random: WarPasswordInputRandom | undefined;

  declare noPaste: boolean;

  declare whitespace: 'allow' | 'trim' | 'reject';

  declare passkey: boolean;

  declare virtualKeyboard: boolean;

  declare rememberMe: boolean;

  declare remember: boolean;

  declare lastUsed: string;

  declare forgotHref: string;

  declare maxAttempts: number;

  declare attempts: number;

  declare lockedUntil: number;

  declare retryAfter: number;

  declare validators: readonly WarPasswordInputValidator[];

  declare mode: '' | 'sign-in' | 'sign-up';

  declare wipeOnSubmit: boolean;

  declare caution: boolean;

  declare twoStep: boolean;

  constructor() {
    super();
    this.generator = '';
    this.generatorLength = 0;
    this.noPaste = false;
    this.whitespace = 'allow';
    this.passkey = false;
    this.virtualKeyboard = false;
    this.rememberMe = false;
    this.remember = false;
    this.lastUsed = '';
    this.forgotHref = '';
    this.maxAttempts = 0;
    this.attempts = 0;
    this.lockedUntil = 0;
    this.retryAfter = 0;
    this.validators = [];
    this.mode = '';
    this.wipeOnSubmit = false;
    this.caution = false;
    this.twoStep = false;
  }

}
