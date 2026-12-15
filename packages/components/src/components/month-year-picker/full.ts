/**
 * WarMonthYearPicker with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as multi from './features/multi.js';
import * as range from './features/range.js';
import { WarMonthYearPicker } from './war-month-year-picker.js';

provideFeatures(WarMonthYearPicker, {
  multi,
  range,
});

export * from './war-month-year-picker.js';
