import type {
  WarMonthYearPickerBlackoutEntry,
  WarMonthYearPickerBlackoutRule,
  WarMonthYearPickerMonthReadOnlyFn,
  WarMonthYearPickerRenderReasonFn,
  WarMonthYearPickerLocaleText,
  WarMonthYearPickerDisabledFocusMode,
  WarMonthYearPickerOutOfRangeBehavior,
  WarMonthYearPickerLinkedField,
  WarMonthYearPickerDependencyPolicy,
  WarMonthYearPickerReconcilePolicy,
  WarMonthYearPickerAvailabilityLoader,
  WarMonthYearPickerConstraintSource,
} from './month-year-picker-constraints.js';
import { MonthYearPickerDisplayPropertiesBase } from './month-year-picker-base-display-properties.js';

/** Declares the blackout, read-only period, reason, availability and constraint properties of the month-year picker. */
export abstract class MonthYearPickerConstraintPropertiesBase extends MonthYearPickerDisplayPropertiesBase {
  static override properties = {
    ...MonthYearPickerDisplayPropertiesBase.properties,
    deriveYearDisabled: { type: Boolean, attribute: 'derive-year-disabled' },
    blackoutPeriods: { attribute: false },
    blackoutRules: { attribute: false },
    readOnlyPeriods: { attribute: false },
    isMonthReadOnly: { attribute: false },
    showDisabledReason: { type: Boolean, attribute: 'show-disabled-reason' },
    renderReason: { attribute: false },
    localeText: { attribute: false },
    disabledFocusMode: { attribute: 'disabled-focus-mode' },
    outOfRangeBehavior: { attribute: 'out-of-range-behavior' },
    linkedMin: { attribute: false },
    linkedMax: { attribute: false },
    dependencyPolicy: { attribute: 'dependency-policy' },
    reconcilePolicy: { attribute: 'reconcile-policy' },
    constraintContext: { attribute: false },
    constraintKey: { attribute: 'constraint-key' },
    loadAvailability: { attribute: false },
    availabilityCache: { type: Boolean, attribute: 'availability-cache' },
    announceAvailability: { type: Boolean, attribute: 'announce-availability' },
    reasonPrecedence: { attribute: false },
  };

  declare deriveYearDisabled: boolean;

  declare blackoutPeriods: WarMonthYearPickerBlackoutEntry[] | null;

  declare blackoutRules: WarMonthYearPickerBlackoutRule[] | null;

  declare readOnlyPeriods: string[] | null;

  declare isMonthReadOnly: WarMonthYearPickerMonthReadOnlyFn | null;

  declare showDisabledReason: boolean;

  declare renderReason: WarMonthYearPickerRenderReasonFn | null;

  declare localeText: WarMonthYearPickerLocaleText | null;

  declare disabledFocusMode: WarMonthYearPickerDisabledFocusMode;

  declare outOfRangeBehavior: WarMonthYearPickerOutOfRangeBehavior;

  declare linkedMin: WarMonthYearPickerLinkedField | string | null;

  declare linkedMax: WarMonthYearPickerLinkedField | string | null;

  declare dependencyPolicy: WarMonthYearPickerDependencyPolicy;

  declare reconcilePolicy: WarMonthYearPickerReconcilePolicy;

  declare constraintContext: unknown;

  declare constraintKey: string | number | null;

  declare loadAvailability: WarMonthYearPickerAvailabilityLoader | null;

  declare availabilityCache: boolean;

  declare announceAvailability: boolean;

  declare reasonPrecedence: WarMonthYearPickerConstraintSource[] | null;

  constructor() {
    super();
    this.deriveYearDisabled = false;
    this.blackoutPeriods = null;
    this.blackoutRules = null;
    this.readOnlyPeriods = null;
    this.isMonthReadOnly = null;
    this.showDisabledReason = true;
    this.renderReason = null;
    this.localeText = null;
    this.disabledFocusMode = 'focusable';
    this.outOfRangeBehavior = 'keepInvalid';
    this.linkedMin = null;
    this.linkedMax = null;
    this.dependencyPolicy = 'markInvalid';
    this.reconcilePolicy = 'markInvalid';
    this.constraintContext = undefined;
    this.constraintKey = null;
    this.loadAvailability = null;
    this.availabilityCache = true;
    this.announceAvailability = false;
    this.reasonPrecedence = null;
  }
}
