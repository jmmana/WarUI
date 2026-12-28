/**
 * WarDateTimePicker with every feature loaded synchronously.
 */
import * as floating from '../../controllers/overlay/floating-library.js';
import { setFloatingLibrary } from '../../controllers/overlay/floating-loader.js';
import { provideFeatures } from '../../base/features.js';
import * as announcer from './features/announcer.js';
import * as modal from './features/modal-popup.js';
import * as panel from './features/panel.js';
import * as compare from './features/compare.js';
import * as presets from './features/presets.js';
import * as zones from './features/zones.js';
import * as timePanel from './features/time-panel.js';
import * as theme from './features/theme.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

setFloatingLibrary(floating);

provideFeatures(WarDateTimePicker, {
  theme,
  announcer,
  modal,
  panel,
  timePanel,
  zones,
  compare,
  presets,
});

export * from './war-date-time-picker.js';
