import type { PropertyDeclarations } from 'lit';
import { DEFAULT_ANNOUNCE_INTERVAL_MS,type WarSpinnerRoleMode,attributeOnUnlessFalse,parseRoleMode } from './spinner-a11y.js';
import { attributeUnlessFalse } from './spinner-constants.js';
import type { WarSpinnerI18n } from './spinner-i18n.js';
import { type WarSpinnerPlacement } from './spinner-overlay.js';
import { SpinnerPropsOutcomeStagesOverlay } from './spinner-props-outcome-stages-overlay.js';
import type { WarSpinnerButtonLabelMode } from './spinner-types.js';

export class SpinnerPropsButtonAccessibilityLocale extends SpinnerPropsOutcomeStagesOverlay {
  static override properties: PropertyDeclarations = {
    enterDuration: { type: Number, attribute: 'enter-duration' },
    leaveDuration: { type: Number, attribute: 'leave-duration' },
    buttonMode: { type: Boolean, attribute: 'button-mode', reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    preserveWidth: { attribute: 'preserve-width', converter: attributeUnlessFalse },
    anchor: {},
    placement: { reflect: true },
    portal: { type: Boolean, reflect: true },
    cancelable: { converter: attributeOnUnlessFalse },
    roleMode: {
      attribute: 'role',
      converter: { fromAttribute: parseRoleMode },
    },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    valueTextTemplate: { attribute: 'value-text-template' },
    decorative: { converter: attributeOnUnlessFalse },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: attributeUnlessFalse,
    },
    announce: { converter: attributeOnUnlessFalse },
    announceIntervalMs: { type: Number, attribute: 'announce-interval-ms' },
    completionText: { attribute: 'completion-text' },
    announcement: { state: true },
    motionReduced: { state: true },
    cancelDelay: { type: Number, attribute: 'cancel-delay' },
    cancelLabel: { attribute: 'cancel-label' },
    locale: {},
    i18n: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    formatOptions: { attribute: false },
    isolateBidi: { attribute: 'isolate-bidi', converter: attributeUnlessFalse },
    currentStep: { type: Number, attribute: 'current-step' },
    totalSteps: { type: Number, attribute: 'total-steps' },
    showElapsedAfterMs: { type: Number, attribute: 'show-elapsed-after-ms' },
    slowHintLabel: { attribute: 'slow-hint-label' },
    localizeRole: { attribute: 'localize-role', converter: attributeOnUnlessFalse },
    localeStamp: { state: true },
    slowHintShown: { state: true },
    presented: { state: true },
  };

  declare enterDuration: number | undefined;

  declare leaveDuration: number | undefined;

  declare buttonMode: boolean;

  declare labelWhileLoading: WarSpinnerButtonLabelMode;

  declare preserveWidth: boolean;

  declare anchor: string | Element | null | undefined;

  declare placement: WarSpinnerPlacement;

  declare portal: boolean;

  declare cancelable: boolean;

  declare roleMode: WarSpinnerRoleMode;

  declare ariaLabelledby: string | undefined;

  declare valueTextTemplate: string | undefined;

  declare decorative: boolean;

  declare respectReducedMotion: boolean;

  declare announce: boolean;

  declare announceIntervalMs: number;

  declare completionText: string;

  declare announcement: string;

  declare motionReduced: boolean;

  declare cancelDelay: number | undefined;

  declare cancelLabel: string;

  declare locale: string | undefined;

  /** @type {WarSpinnerI18n} */
  declare i18n: WarSpinnerI18n | undefined;

  declare numberingSystem: string | undefined;

  /** @type {Intl.NumberFormatOptions} */
  declare formatOptions: Intl.NumberFormatOptions | undefined;

  declare isolateBidi: boolean;

  declare currentStep: number | undefined;

  declare totalSteps: number | undefined;

  declare showElapsedAfterMs: number | undefined;

  declare slowHintLabel: string | undefined;

  declare localizeRole: boolean;

  declare private localeStamp: number;

  declare private slowHintShown: boolean;

  declare private presented: boolean;

  constructor() {
    super();
    this.buttonMode = false;
    this.labelWhileLoading = 'keep';
    this.preserveWidth = true;
    this.placement = 'center';
    this.portal = false;
    this.cancelable = false;
    this.roleMode = 'auto';
    this.decorative = false;
    this.respectReducedMotion = true;
    this.announce = false;
    this.announceIntervalMs = DEFAULT_ANNOUNCE_INTERVAL_MS;
    this.completionText = 'Complete';
    this.announcement = '';
    this.motionReduced = false;
    this.cancelLabel = 'Cancel';
    this.isolateBidi = true;
    this.localizeRole = false;
    this.localeStamp = 0;
    this.slowHintShown = false;
    this.presented = false;
  }
}
