import type { PropertyDeclarations } from 'lit';
import { defaultTrueConverter } from '../../base/converters.js';
import type { WarButtonClasses } from './button-parts.js';
import type { WarButtonActivateEvent } from './button-state.js';
import type { WarButtonI18nProvider, WarButtonLabels } from './button-strings.js';
import { ButtonBaseActivation } from './button-base-activation.js';


/** The status properties of the button. */
export class ButtonBaseStatus extends ButtonBaseActivation {
  declare disabledReason: string | undefined;
  declare spinnerPlacement: 'start' | 'end' | 'center' | 'replace' | undefined;
  declare spinnerDelay: number;
  declare spinnerMinDuration: number;
  declare autoLoading: boolean;
  declare pendingPolicy: 'ignore' | 'restart' | 'allow';
  declare motion: 'auto' | 'reduce' | undefined;
  declare focusFallback: string | undefined;
  declare successText: string | undefined;
  /** Overrides individual catalogue strings; beats every provider. */
  declare labels: WarButtonLabels | undefined;
  /** Classes merged onto the internal parts. */
  declare classes: WarButtonClasses | undefined;
  /** Drops every library style; behaviour and ARIA stay. */
  declare unstyled: boolean;
  /** Keeps a focus ring while unstyled. */
  declare keepFocusRing: boolean;
  /** Provider for this button; beats scoped and global providers. */
  declare i18nProvider: WarButtonI18nProvider | undefined;
  /** Neutralises bidi controls in the slotted label. */
  declare sanitizeBidi: 'strip' | 'balance' | 'off';
  /** Text written to the clipboard on activation. */
  declare copyText: string | undefined;
  /** Announces the `loaded` string when loading ends. */
  declare announceLoaded: boolean;
  /** Orientation of glyphs in vertical writing modes. */
  declare textOrientation: 'mixed' | 'upright' | 'sideways' | undefined;
  declare errorText: string | ((error: unknown) => string) | undefined;
  /** Milliseconds before success or error resets; `0` persists. */
  declare feedbackDuration: number;
  /** Activation handler; returning a promise shows the loading state. */
  declare onActivate: ((event: WarButtonActivateEvent) => unknown) | undefined;
  declare doubleClickGuard: number;
  declare throttleMs: number;
  declare debounceMs: number;
  declare longPressMs: number;
  declare holdToConfirmMs: number;
  declare confirmTimeout: number;
  declare touchSlop: number;
  declare disarmOnBlur: boolean;
  declare ripple: boolean;
  /** Cap on simultaneous ripples; the oldest is recycled first. */
  declare rippleMaxConcurrent: number;
  /** Spare ripple elements kept for reuse. */
  declare ripplePoolSize: number;
  /** Emits local User Timing marks for render and activation. */
  declare perfMarks: boolean;
  /** Milliseconds the button stays inert after an activation settles. */
  declare cooldownMs: number;
  declare haptic: boolean;
  declare rearmOnReenter: boolean;
  /** Lets one successful, valid submission through until the form resets. */
  declare submitGuard: boolean;
  declare allowKeyRepeat: boolean;
  declare debounceMode: 'leading' | 'trailing' | 'both';
  declare confirmMode: 'two-step' | 'popover' | undefined;
  declare confirmText: string;
  declare confirmMessage: string;
  declare cancelText: string;
  declare pressedClassName: string | undefined;

  static override properties: PropertyDeclarations = {
  disabledReason: { attribute: 'disabled-reason' },
  spinnerPlacement: { attribute: 'spinner-placement' },
  spinnerDelay: { type: Number, attribute: 'spinner-delay' },
  spinnerMinDuration: { type: Number, attribute: 'spinner-min-duration' },
  autoLoading: {
      attribute: 'auto-loading',
      converter: defaultTrueConverter,
    },
  pendingPolicy: { attribute: 'pending-policy' },
  motion: { reflect: true },
  focusFallback: { attribute: 'focus-fallback' },
  successText: { attribute: 'success-text' },
  labels: { attribute: false },
  classes: { attribute: false },
  unstyled: { type: Boolean, reflect: true },
  keepFocusRing: {
      type: Boolean,
      reflect: true,
      attribute: 'keep-focus-ring',
    },
  i18nProvider: { attribute: false },
  sanitizeBidi: { attribute: 'sanitize-bidi' },
  copyText: { attribute: 'copy-text' },
  announceLoaded: { type: Boolean, attribute: 'announce-loaded' },
  textOrientation: { attribute: 'text-orientation' },
  errorText: { attribute: 'error-text' },
  feedbackDuration: { type: Number, attribute: 'feedback-duration' },
  onActivate: { attribute: false },
  doubleClickGuard: { type: Number, attribute: 'double-click-guard' },
  throttleMs: { type: Number, attribute: 'throttle-ms' },
  debounceMs: { type: Number, attribute: 'debounce-ms' },
  longPressMs: { type: Number, attribute: 'long-press-ms' },
  holdToConfirmMs: { type: Number, attribute: 'hold-to-confirm-ms' },
  confirmTimeout: { type: Number, attribute: 'confirm-timeout' },
  touchSlop: { type: Number, attribute: 'touch-slop' },
  disarmOnBlur: { type: Boolean, attribute: 'disarm-on-blur' },
  ripple: { type: Boolean, attribute: 'ripple' },
  rippleMaxConcurrent: { type: Number, attribute: 'ripple-max-concurrent' },
  ripplePoolSize: { type: Number, attribute: 'ripple-pool-size' },
  perfMarks: { type: Boolean, attribute: 'perf-marks' },
  cooldownMs: { type: Number, attribute: 'cooldown-ms' },
  haptic: { type: Boolean, attribute: 'haptic' },
  rearmOnReenter: { type: Boolean, attribute: 'rearm-on-reenter' },
  submitGuard: { type: Boolean, attribute: 'submit-guard' },
  allowKeyRepeat: { type: Boolean, attribute: 'allow-key-repeat' },
  debounceMode: { attribute: 'debounce-mode' },
  confirmMode: { attribute: 'confirm-mode' },
  confirmText: { attribute: 'confirm-text' },
  confirmMessage: { attribute: 'confirm-message' },
  cancelText: { attribute: 'cancel-text' },
  pressedClassName: { attribute: 'pressed-class' },
  };

  constructor() {
    super();
    this.spinnerDelay = 0;
    this.spinnerMinDuration = 0;
    this.autoLoading = true;
    this.pendingPolicy = 'ignore';
    this.feedbackDuration = 2000;
    this.doubleClickGuard = 0;
    this.throttleMs = 0;
    this.debounceMs = 0;
    this.debounceMode = 'trailing';
    this.longPressMs = 0;
    this.holdToConfirmMs = 0;
    this.confirmTimeout = 4000;
    this.touchSlop = 10;
    this.disarmOnBlur = true;
    this.ripple = false;
    this.rippleMaxConcurrent = 4;
    this.ripplePoolSize = 4;
    this.perfMarks = false;
    this.cooldownMs = 0;
    this.haptic = false;
    this.rearmOnReenter = false;
    this.submitGuard = false;
    this.allowKeyRepeat = false;
    this.confirmText = 'Confirm?';
    this.confirmMessage = 'Are you sure?';
    this.cancelText = 'Cancel';
    this.sanitizeBidi = 'off';
    this.unstyled = false;
    this.keepFocusRing = false;
    this.announceLoaded = false;
  }
}
