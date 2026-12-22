/**
 * WarTimePicker with every feature loaded synchronously: for preloading and
 * for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import * as popup from './features/popup.js';
import { WarTimePicker } from './war-time-picker.js';

provideFeatures(WarTimePicker, { popup });

export * from './war-time-picker.js';
