/**
 * WarDatePicker with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as popup from './features/popup.js';
import { WarDatePicker } from './war-date-picker.js';

provideFeatures(WarDatePicker, { popup });

export * from './war-date-picker.js';
