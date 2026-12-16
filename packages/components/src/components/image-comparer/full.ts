/**
 * WarImageComparer with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import * as analysis from './features/analysis.js';
import * as overlays from './features/overlays.js';
import * as panels from './features/panels.js';
import * as tiles from './features/tiles.js';
import { WarImageComparer } from './war-image-comparer.js';

provideFeatures(WarImageComparer, {
  tiles,
  analysis,
  panels,
  overlays,
});

export * from './war-image-comparer.js';
