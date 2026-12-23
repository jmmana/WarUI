import type {
  WarMonthYearPickerValueInput,
  WarMonthYearPickerPeriodDisabledFn,
  WarMonthYearPickerPartialPeriodPolicy,
} from './month-year-picker-model.js';
import { MonthYearPickerModePropertiesBase } from './month-year-picker-base-mode-properties.js';

/** Declares the period limit, popup, disabled and read-only properties of the month-year picker. */
export abstract class MonthYearPickerLimitPropertiesBase extends MonthYearPickerModePropertiesBase {
  static override properties = {
    ...MonthYearPickerModePropertiesBase.properties,
    minPeriod: { attribute: false },
    maxPeriod: { attribute: false },
    isPeriodDisabled: { attribute: false },
    partialPeriodPolicy: { attribute: 'partial-period-policy' },
    skipDisabled: { type: Boolean, attribute: 'skip-disabled' },
    open: { type: Boolean, reflect: true },
    inline: { type: Boolean, reflect: true },
    placeholder: {},
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only', reflect: true },
  };

  declare minPeriod: WarMonthYearPickerValueInput | null;

  declare maxPeriod: WarMonthYearPickerValueInput | null;

  declare isPeriodDisabled: WarMonthYearPickerPeriodDisabledFn | null;

  declare partialPeriodPolicy: WarMonthYearPickerPartialPeriodPolicy;

  declare skipDisabled: boolean;

  declare open: boolean;

  declare inline: boolean;

  declare placeholder: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  constructor() {
    super();
    this.minPeriod = null;
    this.maxPeriod = null;
    this.isPeriodDisabled = null;
    this.partialPeriodPolicy = 'allow';
    this.skipDisabled = false;
    this.open = false;
    this.inline = false;
    this.placeholder = 'Select period';
    this.disabled = false;
    this.readOnly = false;
  }
}
