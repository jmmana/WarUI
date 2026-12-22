/**
 * WarGeoMap with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGeoMap } from './war-geo-map.js';
import * as layers from './features/layers.js';
import * as table from './features/table.js';
import * as tiles from './features/tiles.js';

provideFeatures(WarGeoMap, { layers, tiles, table });

export * from './war-geo-map.js';
