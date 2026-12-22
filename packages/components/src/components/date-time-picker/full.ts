/**
 * WarDateTimePicker with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as panel from './features/panel.js';
import * as compare from './features/compare.js';
import * as presets from './features/presets.js';
import * as zones from './features/zones.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

provideFeatures(WarDateTimePicker, {
  panel,
  zones,
  compare,
  presets,
});

export * from './war-date-time-picker.js';
