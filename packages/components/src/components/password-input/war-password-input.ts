import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { passwordInputStyles } from './styles.js';
import type { PasswordView } from './panels.js';
import {
  generatePassphrase,
  generatePassword,
  secureRandom,
  type WarPasswordInputRandom,
} from './generator.js';
import {
  classCheck,
  crackTime,
  estimatePassword,
  hasPersonal,
  hasRepeat,
  hasSequence,
  isCommon,
  passwordPolicies,
  type WarPasswordInputClass,
  type WarPasswordInputEstimate,
  type WarPasswordInputEstimator,
  type WarPasswordInputRule,
} from './strength.js';
import { en as passwordInputEnglish } from '@warlockcode/warui-core/i18n/messages/password-input';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

registerMessages('password-input', 'en', passwordInputEnglish);

export interface WarPasswordVisibilityDetail {
  visible: boolean;
}

/** State of the field. It never carries the password. */
export interface WarPasswordInputChangeDetail {
  filled: boolean;
  valid: boolean;
  score: number;
}

export interface WarPasswordInputStrengthDetail {
  score: number;
  previous: number;
}

export interface WarPasswordInputDiagnostics {
  filled: boolean;
  valid: boolean;
  score: number;
  visible: boolean;
  locked: boolean;
  check: 'idle' | 'checking' | 'ok' | 'found' | 'failed';
  unmet: readonly string[];
}

/** Returns an error message, or an empty string when the value is accepted. */
export type WarPasswordInputValidator = (value: string) => string;

/** Resolves `true` when the value appears in a breach list. */
export type WarPasswordInputBreachCheck = (value: string) => Promise<boolean>;

const list = {
  fromAttribute: (text: string | null) =>
    (text ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
};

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
export class WarPasswordInput extends WarElement {
  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = {
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    minLength: { type: Number, attribute: 'minlength' },
    maxLength: { type: Number, attribute: 'maxlength' },
    hint: {},
    error: {},
    accessibleName: { attribute: 'aria-label' },
    value: { attribute: false },
    label: {},
    autocomplete: {},
    revealable: { type: Boolean },
    visible: { type: Boolean },
    revealMode: { attribute: 'reveal-mode' },
    autoHide: { type: Number, attribute: 'auto-hide' },
    showLastChar: { type: Number, attribute: 'show-last-char' },
    maskChar: { attribute: 'mask-char' },
    showLabel: { attribute: 'show-label' },
    hideLabel: { attribute: 'hide-label' },
    revealOnFocus: { type: Boolean, attribute: 'reveal-on-focus' },
    revealShortcut: { attribute: 'reveal-shortcut' },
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
    help: {},
    density: { reflect: true },
    vertical: { type: Boolean, reflect: true },
    textDirection: { attribute: 'text-direction' },
    messages: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    ruleOrder: { attribute: 'rule-order' },
    clock: { attribute: false },
    capsLock: { state: true },
    confirmValue: { state: true },
    check: { state: true },
    notice: { state: true },
    waiting: { state: true },
    focused: { state: true },
    shift: { state: true },
    helpOpen: { state: true },
    formDisabled: { state: true },
    lastCharacter: { state: true },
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
  });

  static override styles = passwordInputStyles;

  declare value: string;
  declare name: string;
  declare required: boolean;
  declare minLength: number;
  declare maxLength: number;
  declare hint: string;
  declare error: string;
  declare accessibleName: string;
  declare label: string;
  declare autocomplete: string;
  declare revealable: boolean;
  declare visible: boolean;
  declare revealMode: 'toggle' | 'hold';
  declare autoHide: number;
  declare showLastChar: number;
  declare maskChar: string;
  declare showLabel: string;
  declare hideLabel: string;
  declare revealOnFocus: boolean;
  declare revealShortcut: string;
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
  declare help: string;
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare vertical: boolean;
  declare textDirection: 'ltr' | 'rtl' | 'auto';
  declare messages: Readonly<Record<string, string>>;
  declare numberingSystem: string;
  declare ruleOrder: 'policy' | 'alphabetical';
  declare clock: (() => number) | undefined;
  declare private confirmValue: string;
  declare private check: WarPasswordInputDiagnostics['check'];
  declare private notice: string;
  declare private waiting: number;
  declare private focused: boolean;
  declare private shift: boolean;
  declare private helpOpen: boolean;
  declare private formDisabled: boolean;
  private estimate: WarPasswordInputEstimate = { score: 0, bits: 0 };
  private checkRequest = 0;
  private countdown?: ReturnType<typeof setInterval>;
  private unlockTimer?: ReturnType<typeof setTimeout>;
  private form?: HTMLFormElement;
  declare private capsLock: boolean;
  declare private lastCharacter: string;

  private readonly localize = new LocalizeController(this);
  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();
  private hideTimer?: ReturnType<typeof setTimeout>;
  private characterTimer?: ReturnType<typeof setTimeout>;
  private touch = false;
  private capsDismissed = false;
  private restoringFocus = false;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.name = '';
    this.required = false;
    this.minLength = 0;
    this.maxLength = 0;
    this.hint = '';
    this.error = '';
    this.accessibleName = '';
    this.autocomplete = 'current-password';
    this.revealable = false;
    this.visible = false;
    this.revealMode = 'toggle';
    this.autoHide = 0;
    this.showLastChar = 0;
    this.maskChar = '';
    this.showLabel = '';
    this.hideLabel = '';
    this.revealOnFocus = false;
    this.revealShortcut = '';
    this.allowCopy = false;
    this.clearable = false;
    this.capsLockWarning = false;
    this.disabled = false;
    this.readonly = false;
    this.reason = '';
    this.capsLock = false;
    this.lastCharacter = '';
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
    this.help = '';
    this.density = 'comfortable';
    this.vertical = false;
    this.textDirection = 'ltr';
    this.messages = {};
    this.numberingSystem = '';
    this.ruleOrder = 'policy';
    this.confirmValue = '';
    this.check = 'idle';
    this.notice = '';
    this.waiting = 0;
    this.focused = false;
    this.shift = false;
    this.helpOpen = false;
    this.formDisabled = false;
  }

  private get blocked(): boolean {
    return this.disabled || this.readonly || this.formDisabled;
  }

  private now(): number {
    return this.clock?.() ?? Date.now();
  }

  /** Whether attempts, a lock time or a rate limit currently stop sign-in. */
  get locked(): boolean {
    return (
      this.waiting > 0 ||
      this.lockedUntil > this.now() ||
      (this.maxAttempts > 0 && this.attempts >= this.maxAttempts)
    );
  }

  private text(key: string, values: Record<string, string | number> = {}) {
    const override = this.messages?.[key];
    if (typeof override === 'string')
      return override.replace(/\{(\w+)\}/g, (all, name: string) =>
        String(values[name] ?? all),
      );
    const locale = this.numberingSystem
      ? `${this.localize.locale}-u-nu-${this.numberingSystem}`
      : this.localize.locale;
    const formatted = Object.fromEntries(
      Object.entries(values).map(([name, value]) => [
        name,
        typeof value === 'number' && name !== 'count'
          ? new Intl.NumberFormat(locale).format(value)
          : value,
      ]),
    );
    const message = this.localize.message(key, formatted);
    if (!this.numberingSystem) return message;
    const digits = new Intl.NumberFormat(locale, { useGrouping: false });
    return message.replace(/[0-9]/g, (digit) => digits.format(Number(digit)));
  }

  /** Requirements of the current value, from the policy and the properties. */
  get rules(): WarPasswordInputRule[] {
    const preset = this.policy ? passwordPolicies[this.policy] : undefined;
    const value = this.value;
    const length = [...value].length;
    const rules: WarPasswordInputRule[] = [];
    const min = this.minLength || preset?.minLength || 0;
    if (min > 0) rules.push({ id: 'length', met: length >= min, count: min });
    if (this.maxLength > 0)
      rules.push({
        id: 'max',
        met: length <= this.maxLength,
        count: this.maxLength,
      });
    const classes = new Set([
      ...(preset?.classes ?? []),
      ...(this.requireClasses
        .split(/[\s,]+/)
        .filter(Boolean) as WarPasswordInputClass[]),
    ]);
    for (const id of ['lower', 'upper', 'number', 'symbol'] as const)
      if (classes.has(id)) rules.push({ id, met: classCheck(value, id) });
    if (this.checkCommon || preset?.common || this.breachCheck)
      rules.push({
        id: 'common',
        met:
          !!value &&
          !isCommon(value, this.blocklist) &&
          this.check !== 'found' &&
          this.check !== 'checking',
      });
    if (this.checkPatterns || preset?.patterns)
      rules.push(
        { id: 'repeated', met: !!value && !hasRepeat(value) },
        { id: 'sequence', met: !!value && !hasSequence(value) },
      );
    if (this.personalData.length)
      rules.push({
        id: 'personal',
        met: !!value && !hasPersonal(value, this.personalData),
      });
    return rules;
  }

  private ruleText(rule: WarPasswordInputRule): string {
    const name = rule.id[0]!.toUpperCase() + rule.id.slice(1);
    return this.text(`passwordRule${name}`, { count: rule.count ?? 0 });
  }

  private measure(): WarPasswordInputEstimate {
    try {
      const result = (this.estimator ?? estimatePassword)(this.value);
      if (Number.isFinite(result.score) && Number.isFinite(result.bits))
        return {
          score: Math.min(4, Math.max(0, Math.round(result.score))),
          bits: Math.max(0, Math.round(result.bits)),
        };
    } catch {
      // A broken estimator must not break the field; the error is not logged
      // because it may quote the password.
    }
    return estimatePassword(this.value);
  }

  /** Current score from 0 to 4. */
  get score(): number {
    return this.measure().score;
  }

  /** State snapshot for tests and support. It never contains the password. */
  diagnostics(): WarPasswordInputDiagnostics {
    return {
      filled: !!this.value,
      valid: !this.validationMessage,
      score: this.score,
      visible: this.type === 'text',
      locked: this.locked,
      check: this.check,
      unmet: this.rules.filter((rule) => !rule.met).map((rule) => rule.id),
    };
  }

  /** Empties the field and its confirmation. */
  clear(): void {
    if (this.blocked || !this.value) return;
    this.value = '';
    this.confirmValue = '';
    this.notice = '';
    this.resetPreview();
    this.setVisibility(false);
    this.emit('input', null);
    this.action('clear');
  }

  show(): void {
    this.setVisibility(true);
  }

  hide(): void {
    this.setVisibility(false);
  }

  select(): void {
    this.renderRoot.querySelector('input')?.select();
  }

  /** Fills the field with a new random password or passphrase. */
  generate(): void {
    if (this.blocked) return;
    const random = this.random ?? secureRandom;
    this.value =
      this.generator === 'passphrase'
        ? generatePassphrase(this.generatorLength || 5, '-', random)
        : generatePassword(
            this.generatorLength || Math.max(16, this.minLength),
            random,
          );
    this.confirmValue = this.value;
    this.setVisibility(true);
    this.notice = 'passwordGenerated';
    this.emit('input', null);
    this.action('generate');
    this.committed();
  }

  private action(action: string): void {
    this.emit('action', { action });
  }

  private readonly committed = (): void => {
    this.emit<WarPasswordInputChangeDetail>('change', {
      filled: !!this.value,
      valid: !this.validationMessage,
      score: this.score,
    });
  };

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  private readonly formSubmitted = (): void => {
    if (this.wipeOnSubmit)
      queueMicrotask(() => {
        this.value = this.confirmValue = '';
        this.setVisibility(false);
      });
  };

  private readonly pageHidden = (): void => {
    if (this.ownerDocument.visibilityState === 'hidden')
      this.setVisibility(false);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.form = this.closest('form') ?? undefined;
    this.form?.addEventListener('submit', this.formSubmitted);
    this.ownerDocument.addEventListener('visibilitychange', this.pageHidden);
    if (this.hasUpdated) this.startTimers();
  }

  private startTimers(): void {
    clearInterval(this.countdown);
    clearTimeout(this.unlockTimer);
    if (this.waiting > 0)
      this.countdown = setInterval(() => {
        this.waiting--;
        if (this.waiting <= 0) clearInterval(this.countdown);
      }, 1000);
    const left = this.lockedUntil - this.now();
    if (left > 0 && left < 2 ** 31)
      this.unlockTimer = setTimeout(() => this.requestUpdate(), left);
  }

  private async runCheck(): Promise<void> {
    const request = ++this.checkRequest;
    if (!this.breachCheck || !this.value) {
      this.check = 'idle';
      return;
    }
    this.check = 'checking';
    try {
      const found = await this.breachCheck(this.value);
      if (request === this.checkRequest) this.check = found ? 'found' : 'ok';
    } catch {
      if (request === this.checkRequest) this.check = 'failed';
    }
  }

  get type(): 'password' | 'text' {
    return this.visible && !this.blocked ? 'text' : 'password';
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector('input')?.focus(options);
  }

  /** Message of the first failed constraint, or an empty string when valid. */
  get validationMessage(): string {
    if (this.blocked) return '';
    if (this.error) return this.error;
    const length = this.value.length;
    if (this.required && !length) return this.text('passwordRequired');
    if (!length) return '';
    if (length < this.minLength) return this.text('passwordTooShort');
    if (this.maxLength > 0 && length > this.maxLength)
      return this.text('passwordTooLong');
    if (this.whitespace === 'reject' && /\s/u.test(this.value))
      return this.text('passwordSpaces');
    if (this.rules.some((rule) => !rule.met)) return this.text('passwordUnmet');
    for (const validator of this.validators) {
      const message = validator(this.value);
      if (message) return message;
    }
    if (this.confirm && this.confirmValue !== this.value)
      return this.text('passwordMismatch');
    return '';
  }

  /** Returns whether the value satisfies every constraint. */
  checkValidity(): boolean {
    this.syncForm();
    return !this.validationMessage;
  }

  /** Same as checkValidity, and lets the browser show the message. */
  reportValidity(): boolean {
    const valid = this.checkValidity();
    if (!valid) this.internals?.reportValidity?.();
    return valid;
  }

  formResetCallback(): void {
    this.value = this.confirmValue = this.notice = '';
    this.visible = false;
  }

  private syncForm(): void {
    this.internals?.setFormValue?.(this.disabled ? null : this.value);
    const message = this.validationMessage;
    const length = this.value.length;
    this.internals?.setValidity?.(
      message
        ? {
            customError: true,
            valueMissing: this.required && !length,
            tooShort: !!length && length < this.minLength,
            tooLong: this.maxLength > 0 && length > this.maxLength,
          }
        : {},
      message,
      this.renderRoot.querySelector('input') ?? undefined,
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.visible = false;
    this.resetPreview();
    clearTimeout(this.hideTimer);
    clearTimeout(this.unlockTimer);
    clearInterval(this.countdown);
    this.form?.removeEventListener('submit', this.formSubmitted);
    this.ownerDocument.removeEventListener('visibilitychange', this.pageHidden);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (typeof this.value !== 'string') this.value = '';
    if (changed.has('retryAfter'))
      this.waiting = Math.max(0, Math.ceil(this.retryAfter || 0));
    if (changed.has('value') || changed.has('breachCheck'))
      void this.runCheck();
    if (changed.has('mode') && this.mode)
      this.autocomplete =
        this.mode === 'sign-up' ? 'new-password' : 'current-password';
    if (this.blocked) {
      this.visible = false;
      this.capsLock = false;
      this.resetPreview();
    }
    if (changed.has('visible') || changed.has('autoHide')) {
      clearTimeout(this.hideTimer);
      if (this.visible && Number.isFinite(this.autoHide) && this.autoHide > 0) {
        this.hideTimer = setTimeout(
          () => this.setVisibility(false),
          this.autoHide,
        );
      }
    }
  }

  private setVisibility(visible: boolean): void {
    if (this.visible === visible || (visible && this.blocked)) return;
    this.resetPreview();
    this.visible = visible;
    this.emit<WarPasswordVisibilityDetail>('visibility-change', { visible });
  }

  private resetPreview(): void {
    clearTimeout(this.characterTimer);
    this.lastCharacter = '';
  }

  private readonly handleInput = (event: InputEvent): void => {
    if (this.blocked) return;
    const input = event.currentTarget as HTMLInputElement;
    this.notice = '';
    const previous = this.value;
    this.value = input.value;
    this.resetPreview();
    if (
      this.touch &&
      this.type === 'password' &&
      Number.isFinite(this.showLastChar) &&
      this.showLastChar > 0 &&
      event.inputType === 'insertText' &&
      !event.isComposing &&
      event.data &&
      [...event.data].length === 1 &&
      this.value === previous + event.data &&
      input.selectionStart === input.value.length
    ) {
      this.lastCharacter = event.data;
      this.characterTimer = setTimeout(
        () => this.resetPreview(),
        this.showLastChar,
      );
    }
    this.emit('input', null);
  };

  private readonly handleFieldKey = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    const caps = event.getModifierState?.('CapsLock') ?? false;
    if (!caps) this.capsDismissed = false;
    this.capsLock = caps && !this.capsDismissed;
    if (event.type !== 'keydown') return;
    if (event.key === 'Enter' && !this.disabled && !this.locked) {
      if (this.twoStep) this.proceed();
      else {
        this.syncForm();
        this.internals?.form?.requestSubmit();
      }
    }
    if (event.key === 'Escape') {
      this.capsDismissed = caps;
      this.capsLock = false;
      this.setVisibility(false);
    }
    if (
      !event.repeat &&
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      this.revealShortcut &&
      event.key.toLowerCase() === this.revealShortcut.toLowerCase()
    ) {
      event.preventDefault();
      this.setVisibility(!this.visible);
    }
  };

  private restoreFieldFocus(): void {
    this.restoringFocus = true;
    this.focus({ preventScroll: true });
    this.restoringFocus = false;
  }

  private readonly toggle = (): void => {
    if (this.revealMode === 'hold') return;
    this.setVisibility(!this.visible);
    this.restoreFieldFocus();
  };

  private readonly holdKey = (event: KeyboardEvent): void => {
    if (
      this.revealMode !== 'hold' ||
      (event.key !== ' ' && event.key !== 'Enter')
    )
      return;
    event.preventDefault();
    this.setVisibility(event.type === 'keydown');
  };

  private readonly releaseHold = (): void => {
    if (this.revealMode === 'hold') this.setVisibility(false);
  };

  private readonly pressClear = (): void => {
    this.clear();
    this.restoreFieldFocus();
  };

  private proceed(): void {
    if (this.blocked || this.locked || !this.checkValidity()) return;
    this.emit('continue', null);
  }

  private readonly paste = (event: Event): void => {
    if (!this.noPaste) return;
    event.preventDefault();
    this.notice = 'passwordPasteBlocked';
    this.action('paste-blocked');
  };

  private readonly commit = (): void => {
    if (this.whitespace === 'trim' && this.value !== this.value.trim()) {
      this.value = this.value.trim();
      this.notice = 'passwordTrimmed';
      this.emit('input', null);
    }
    this.committed();
  };

  private press(key: string): void {
    if (this.blocked) return;
    if (key === 'shift') {
      this.shift = !this.shift;
      return;
    }
    if (key === 'backspace') this.value = [...this.value].slice(0, -1).join('');
    else if (!this.maxLength || this.value.length < this.maxLength)
      this.value += key;
    this.emit('input', null);
  }

  private readonly syncMaskScroll = (): void => {
    const input = this.renderRoot.querySelector('input');
    const mask = this.renderRoot.querySelector<HTMLElement>('.mask');
    if (input && mask) mask.scrollLeft = input.scrollLeft;
  };

  protected override updated(changed: PropertyValues<this>): void {
    this.syncMaskScroll();
    this.syncForm();
    const keys = changed as Map<PropertyKey, unknown>;
    if (keys.has('retryAfter') || keys.has('lockedUntil')) this.startTimers();
    const previous = this.estimate.score;
    this.estimate = this.measure();
    if (previous !== this.estimate.score)
      this.emit<WarPasswordInputStrengthDetail>('strength-change', {
        score: this.estimate.score,
        previous,
      });
    const invalid = !!this.value && !!this.validationMessage;
    this.toggleAttribute('data-revealed', this.type === 'text');
    this.toggleAttribute('data-filled', !!this.value);
    this.toggleAttribute('data-invalid', invalid || !!this.error);
    this.toggleAttribute('data-locked', this.locked);
    this.setAttribute('data-strength', String(this.estimate.score));
  }

  private readonly blockCopy = (event: Event): void => {
    if (this.type === 'password' && !this.allowCopy) event.preventDefault();
    else if (this.caution && event.type !== 'dragstart')
      this.notice = 'passwordCopied';
  };

  private readonly fieldBlur = (): void => {
    this.focused = false;
    this.resetPreview();
    this.capsLock = this.capsDismissed = false;
    this.setVisibility(false);
  };

  private view(): PasswordView {
    return {
      text: (key, values) => this.text(key, values),
      ruleText: (rule) => this.ruleText(rule),
      locale: this.localize.locale,
    };
  }

  private status() {
    const parts: string[] = [];
    if (this.notice) parts.push(this.text(this.notice));
    if (this.check === 'checking') parts.push(this.text('passwordChecking'));
    if (this.check === 'failed') parts.push(this.text('passwordCheckFailed'));
    if (this.strengthMeter && this.value)
      parts.push(
        this.text('passwordStrength', {
          level: this.text(`passwordLevel${this.score}`),
        }),
      );
    if (this.caution && this.type === 'text')
      parts.push(this.text('passwordExposed'));
    return parts.join('. ');
  }

  private lockMessage(): string {
    if (this.waiting > 0)
      return this.text('passwordRetry', { count: this.waiting });
    if (this.lockedUntil > this.now())
      return this.text('passwordLocked', {
        time: new Intl.DateTimeFormat(this.localize.locale, {
          timeStyle: 'short',
        }).format(this.lockedUntil),
      });
    if (this.maxAttempts <= 0) return '';
    const left = Math.max(0, this.maxAttempts - this.attempts);
    return left
      ? this.attempts
        ? this.text('passwordAttempts', { count: left })
        : ''
      : this.text('passwordExhausted');
  }

  private extras() {
    const blocked = this.blocked;
    const estimate = this.showEstimate && this.value ? this.measure() : null;
    let time = '';
    if (estimate) {
      const crack = crackTime(estimate.bits);
      time = new Intl.NumberFormat(this.localize.locale, {
        style: 'unit',
        unit: crack.unit,
        unitDisplay: 'long',
        notation: crack.value >= 1e6 ? 'compact' : 'standard',
      }).format(crack.value);
    }
    const lock = this.lockMessage();
    const used = this.lastUsed ? new Date(this.lastUsed) : undefined;
    let mismatch = '';
    if (this.confirm && this.confirmValue) {
      const typed = [...this.confirmValue];
      const original = [...this.value];
      let at = 0;
      while (at < typed.length && typed[at] === original[at]) at++;
      if (this.confirmValue === this.value)
        mismatch = this.text('passwordMatch');
      else
        mismatch =
          this.type === 'text'
            ? this.text('passwordMismatchAt', { position: at + 1 })
            : this.text('passwordMismatch');
    }
    return html`
      ${
        this.confirm
          ? html`<label for="confirm">${this.text('passwordConfirm')}</label>
              <input
                id="confirm"
                class="confirm"
                part="confirm-input"
                data-testid="confirm"
                type=${this.type}
                dir=${this.textDirection}
                autocomplete="new-password"
                .value=${live(this.confirmValue)}
                ?disabled=${this.disabled || this.formDisabled}
                ?readonly=${this.readonly}
                aria-describedby="match"
                @paste=${this.paste}
                @copy=${this.blockCopy}
                @cut=${this.blockCopy}
                @blur=${this.fieldBlur}
                @input=${(event: Event) => {
                  this.confirmValue = (event.target as HTMLInputElement).value;
                }}
              />
              <div id="match" part="match" role="status">${mismatch}</div>`
          : nothing
      }
      ${this.strengthMeter ? this.renderFeature('meter') : nothing}
      ${
        estimate
          ? html`<div part="estimate">
              ${this.text('passwordEstimate', { bits: estimate.bits, time })}
            </div>`
          : nothing
      }
      ${
        (this.showRules || (this.rulesOnFocus && this.focused)) &&
        this.rules.length
          ? this.renderFeature('rules')
          : nothing
      }
      ${this.virtualKeyboard && !blocked ? this.renderFeature('keyboard') : nothing}
      ${lock ? html`<div part="lockout" role="status">${lock}</div>` : nothing}
      ${
        used && !Number.isNaN(used.getTime())
          ? html`<div part="last-used">
              ${this.text('passwordLastUsed', {
                date: new Intl.DateTimeFormat(this.localize.locale, {
                  dateStyle: 'medium',
                  timeZone: 'UTC',
                }).format(used),
              })}
            </div>`
          : nothing
      }
      ${
        this.rememberMe
          ? html`<label part="remember"
              ><input
                type="checkbox"
                data-testid="remember"
                .checked=${this.remember}
                ?disabled=${blocked}
                @change=${(event: Event) => {
                  this.remember = (event.target as HTMLInputElement).checked;
                  this.emit('remember-change', { remember: this.remember });
                }}
              />
              ${this.text('passwordRemember')}</label
            >`
          : nothing
      }
      ${this.forgotHref ? html`<a part="forgot" href=${this.forgotHref}>${this.text('passwordForgot')}</a>` : nothing}
      ${
        this.passkey
          ? html`<button
              type="button"
              part="passkey-button"
              data-testid="passkey"
              ?disabled=${blocked}
              @click=${() => this.emit('passkey-request', null)}
            >
              ${this.text('passwordPasskey')}
            </button>`
          : nothing
      }
      ${
        this.twoStep
          ? html`<button
              type="button"
              part="continue-button"
              data-testid="continue"
              ?disabled=${blocked || this.locked}
              @click=${() => this.proceed()}
            >
              ${this.text('passwordContinue')}
            </button>`
          : nothing
      }
      ${
        this.help
          ? html`<span
              class="help"
              @mouseenter=${() => (this.helpOpen = true)}
              @mouseleave=${() => (this.helpOpen = false)}
              @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Escape') this.helpOpen = false;
              }}
            >
              <button
                type="button"
                data-testid="help"
                aria-label=${this.text('passwordHelp')}
                aria-describedby="tip"
                @focus=${() => (this.helpOpen = true)}
                @blur=${() => (this.helpOpen = false)}
                @click=${() => (this.helpOpen = true)}
              >
                ?
              </button>
              <span id="tip" role="tooltip" ?hidden=${!this.helpOpen}
                >${this.help}</span
              >
            </span>`
          : nothing
      }
      <slot name="help"></slot>
      <div class="sr" part="announcer" aria-live="polite">${this.status()}</div>
      ${this.notice === 'passwordPasteBlocked' || this.notice === 'passwordTrimmed' || this.notice === 'passwordCopied' ? html`<div part="notice">${this.text(this.notice)}</div>` : nothing}
      ${this.caution && this.type === 'text' ? html`<div part="caution">${this.text('passwordExposed')}</div>` : nothing}
      ${this.check === 'checking' ? html`<div part="checking">${this.text('passwordChecking')}</div>` : nothing}
      ${this.check === 'failed' ? html`<div part="check-failed">${this.text('passwordCheckFailed')}</div>` : nothing}
    `;
  }

  override render() {
    const blocked = this.blocked;
    const warning = this.capsLockWarning && this.capsLock;
    const description = [
      this.error && 'error',
      this.hint && 'hint',
      this.reason && 'reason',
      warning && 'caps',
    ]
      .filter(Boolean)
      .join(' ');
    const glyphs = typeof this.maskChar === 'string' ? [...this.maskChar] : [];
    const mask =
      glyphs.length === 1 && !/\s/u.test(this.maskChar) ? this.maskChar : '';
    const characters =
      this.type === 'password' && (mask || this.lastCharacter)
        ? [...this.value]
        : [];
    const toggleLabel = this.visible
      ? this.hideLabel || this.text('passwordHide')
      : this.showLabel || this.text('passwordShow');
    return html`
      <label for="field" part="label"
        >${this.label || this.text('passwordField')}</label
      >
      <div class="controls">
        <slot name="prefix"></slot>
        <div class="field" ?data-mask=${characters.length > 0}>
          <input
            id="field"
            part="input"
            data-testid="input"
            dir=${this.textDirection}
            type=${this.type}
            .value=${live(this.value)}
            autocomplete=${this.autocomplete}
            name=${ifDefined(this.name || undefined)}
            minlength=${ifDefined(this.minLength > 0 ? this.minLength : undefined)}
            maxlength=${ifDefined(this.maxLength > 0 ? this.maxLength : undefined)}
            ?required=${this.required}
            aria-label=${ifDefined(this.accessibleName || undefined)}
            aria-invalid=${ifDefined(this.error ? 'true' : undefined)}
            ?disabled=${this.disabled || this.formDisabled}
            ?readonly=${this.readonly}
            aria-describedby=${ifDefined(description || undefined)}
            aria-keyshortcuts=${ifDefined(this.revealShortcut ? `Alt+${this.revealShortcut}` : undefined)}
            @pointerdown=${(event: PointerEvent) => {
              this.touch = event.pointerType === 'touch';
            }}
            @focus=${() => {
              this.focused = true;
              if (this.revealOnFocus && !this.restoringFocus)
                this.setVisibility(true);
            }}
            @scroll=${this.syncMaskScroll}
            @blur=${this.fieldBlur}
            @input=${this.handleInput}
            @keydown=${this.handleFieldKey}
            @keyup=${this.handleFieldKey}
            @copy=${this.blockCopy}
            @cut=${this.blockCopy}
            @dragstart=${this.blockCopy}
            @paste=${this.paste}
            @change=${this.commit}
          />
          ${
            characters.length
              ? html`<div class="mask" aria-hidden="true">
                  ${characters.map(
                    (_, index) =>
                      html`<span
                        >${
                          index === characters.length - 1 && this.lastCharacter
                            ? this.lastCharacter
                            : mask || '•'
                        }</span
                      >`,
                  )}
                </div>`
              : nothing
          }
        </div>
        ${
          this.revealable && !blocked
            ? html` <button
                type="button"
                part="visibility-button"
                data-testid="reveal"
                aria-controls="field"
                aria-label=${toggleLabel}
                @pointerdown=${(event: PointerEvent) => {
                  if (event.button !== 0) return;
                  event.preventDefault();
                  if (this.revealMode === 'hold') this.setVisibility(true);
                }}
                @pointerup=${this.releaseHold}
                @pointerleave=${this.releaseHold}
                @pointercancel=${this.releaseHold}
                @blur=${this.releaseHold}
                @keydown=${this.holdKey}
                @keyup=${this.holdKey}
                @click=${this.toggle}
              >
                <span aria-hidden="true"
                  ><slot name="toggle">${toggleLabel}</slot></span
                >
              </button>`
            : nothing
        }
        ${
          this.clearable && !blocked && this.value
            ? html` <button
                type="button"
                part="clear-button"
                data-testid="clear"
                aria-label=${this.text('passwordClear')}
                @pointerdown=${(event: PointerEvent) => event.preventDefault()}
                @click=${this.pressClear}
              >
                ×
              </button>`
            : nothing
        }
        ${
          this.generator && !blocked
            ? html`<button
                type="button"
                part="generate-button"
                data-testid="generate"
                @click=${() => this.generate()}
              >
                ${this.text('passwordGenerate')}
              </button>`
            : nothing
        }
        <slot name="suffix"></slot>
      </div>
      ${this.error ? html`<div id="error" part="error" role="alert">${this.error}</div>` : nothing}
      ${this.hint ? html`<div id="hint" part="hint">${this.hint}</div>` : nothing}
      ${this.reason ? html`<div id="reason">${this.reason}</div>` : nothing}
      <div id="caps" part="caps-lock-warning" role="status">
        ${warning ? this.text('passwordCapsLock') : nothing}
      </div>
      ${this.extras()}
    `;
  }
}

defineWarElement('password-input', WarPasswordInput);
