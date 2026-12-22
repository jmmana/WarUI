/**
 * WarDateRangePicker with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as popup from './features/popup.js';
import { WarDateRangePicker } from './war-date-range-picker.js';

provideFeatures(WarDateRangePicker, { popup });

export * from './war-date-range-picker.js';
