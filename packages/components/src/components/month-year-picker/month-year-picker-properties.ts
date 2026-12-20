import { MonthYearPickerModePropertiesBase } from './month-year-picker-base-mode-properties.js';
import { MonthYearPickerLimitPropertiesBase } from './month-year-picker-base-limit-properties.js';
import { MonthYearPickerRangePropertiesBase } from './month-year-picker-base-range-properties.js';
import { MonthYearPickerMultiPropertiesBase } from './month-year-picker-base-multi-properties.js';
import { MonthYearPickerViewPropertiesBase } from './month-year-picker-base-view-properties.js';
import { MonthYearPickerNavigationPropertiesBase } from './month-year-picker-base-navigation-properties.js';
import { MonthYearPickerDisplayPropertiesBase } from './month-year-picker-base-display-properties.js';
import { MonthYearPickerConstraintPropertiesBase } from './month-year-picker-base-constraint-properties.js';
import { MonthYearPickerInternalStateBase } from './month-year-picker-base-internal-state.js';

/** Reactive property table: the literal tables of the property base classes, in chain order. */
export const MONTH_YEAR_PICKER_PROPERTIES = {
  ...MonthYearPickerModePropertiesBase.properties,
  ...MonthYearPickerLimitPropertiesBase.properties,
  ...MonthYearPickerRangePropertiesBase.properties,
  ...MonthYearPickerMultiPropertiesBase.properties,
  ...MonthYearPickerViewPropertiesBase.properties,
  ...MonthYearPickerNavigationPropertiesBase.properties,
  ...MonthYearPickerDisplayPropertiesBase.properties,
  ...MonthYearPickerConstraintPropertiesBase.properties,
  ...MonthYearPickerInternalStateBase.properties,
};
