import { list } from './password-input-converters.js';
import type { WarPasswordInputEstimator } from './strength.js';
import type { WarPasswordInputBreachCheck } from './password-input-types.js';
import type { PropertyDeclarations } from 'lit';
import { PasswordInputBasePolicyProperties } from './password-input-base-policy-properties.js';

/** Entry, strength and policy properties of the password input. */
export abstract class PasswordInputBaseStrengthProperties extends PasswordInputBasePolicyProperties {
  static override properties: PropertyDeclarations = {
    allowCopy: { type: Boolean, attribute: 'allow-copy' },

    clearable: { type: Boolean },

    capsLockWarning: { type: Boolean, attribute: 'caps-lock-warning' },

    disabled: { type: Boolean, reflect: true },

    readonly: { type: Boolean, reflect: true },

    reason: {},

    strengthMeter: { type: Boolean, attribute: 'strength-meter' },

    meterStyle: { attribute: 'meter-style' },

    estimator: { attribute: false },

    showRules: { type: Boolean, attribute: 'show-rules' },

    rulesOnFocus: { type: Boolean, attribute: 'rules-on-focus' },

    requireClasses: { attribute: 'require-classes' },

    policy: {},

    checkCommon: { type: Boolean, attribute: 'check-common' },

    blocklist: { attribute: false },

    breachCheck: { attribute: false },

    checkPatterns: { type: Boolean, attribute: 'check-patterns' },

    personalData: { attribute: 'personal-data', converter: list },

    showEstimate: { type: Boolean, attribute: 'show-estimate' },

    confirm: { type: Boolean },
  };


  declare allowCopy: boolean;

  declare clearable: boolean;

  declare capsLockWarning: boolean;

  declare disabled: boolean;

  declare readonly: boolean;

  declare reason: string;

  declare strengthMeter: boolean;

  declare meterStyle: 'bar' | 'segments' | 'text';

  declare estimator: WarPasswordInputEstimator | undefined;

  declare showRules: boolean;

  declare rulesOnFocus: boolean;

  declare requireClasses: string;

  declare policy: '' | 'nist' | 'classic' | 'strict';

  declare checkCommon: boolean;

  declare blocklist: readonly string[] | ReadonlySet<string>;

  declare breachCheck: WarPasswordInputBreachCheck | undefined;

  declare checkPatterns: boolean;

  declare personalData: string[];

  declare showEstimate: boolean;

  declare confirm: boolean;

  constructor() {
    super();
    this.allowCopy = false;
    this.clearable = false;
    this.capsLockWarning = false;
    this.disabled = false;
    this.readonly = false;
    this.reason = '';
    this.strengthMeter = false;
    this.meterStyle = 'bar';
    this.showRules = false;
    this.rulesOnFocus = false;
    this.requireClasses = '';
    this.policy = '';
    this.checkCommon = false;
    this.blocklist = [];
    this.checkPatterns = false;
    this.personalData = [];
    this.showEstimate = false;
    this.confirm = false;
  }

}
