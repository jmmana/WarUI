/**
 * WarRangeSlider with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as histogram from './features/histogram.js';
import * as marks from './features/marks.js';
import * as ticks from './features/ticks.js';
import * as tools from './features/tools.js';
import { WarRangeSlider } from './war-range-slider.js';

provideFeatures(WarRangeSlider, {
  histogram,
  marks,
  ticks,
  tools,
});

export * from './war-range-slider.js';
