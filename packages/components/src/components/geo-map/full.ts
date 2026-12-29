/**
 * WarGeoMap with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGeoMap } from './war-geo-map.js';
import * as announcements from './features/announcements.js';
import * as strings from './features/strings.js';
import * as bindings from './features/bindings.js';
import * as drill from './features/drill.js';
import * as keyboard from './features/keyboard.js';
import * as layers from './features/layers.js';
import * as legend from './features/legend.js';
import * as projection from './features/projection.js';
import * as selection from './features/selection.js';
import * as table from './features/table.js';
import * as tiles from './features/tiles.js';
import * as tooltip from './features/tooltip.js';
import * as zoom from './features/zoom.js';

provideFeatures(WarGeoMap, {
  announcements,
  strings,
  bindings,
  drill,
  keyboard,
  layers,
  legend,
  projection,
  selection,
  table,
  tiles,
  tooltip,
  zoom,
});

export * from './war-geo-map.js';
