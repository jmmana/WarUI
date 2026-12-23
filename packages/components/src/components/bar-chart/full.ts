/**
 * WarBarChart with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBarChart } from './war-bar-chart.js';
import * as table from './features/table.js';
import * as annotations from './features/annotations.js';
import * as encoding from './features/encoding.js';
import * as drill from './features/drill.js';
import * as editing from './features/editing.js';
import * as controls from './features/controls.js';
import * as canvas from './features/canvas.js';
import * as race from './features/race.js';
import * as zoom from './features/zoom.js';

provideFeatures(WarBarChart, {
  table,
  annotations,
  encoding,
  drill,
  editing,
  controls,
  canvas,
  zoom,
  race,
});

export * from './war-bar-chart.js';
