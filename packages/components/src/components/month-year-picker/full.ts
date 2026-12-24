/**
 * WarMonthYearPicker with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as editable from './features/editable.js';
import * as form from './features/form.js';
import * as multi from './features/multi.js';
import * as panel from './features/panel.js';
import * as range from './features/range.js';
import { WarMonthYearPicker } from './war-month-year-picker.js';

provideFeatures(WarMonthYearPicker, {
  editable,
  form,
  multi,
  panel,
  range,
});

export * from './war-month-year-picker.js';
