/**
 * WarLightbox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarLightbox } from './war-lightbox.js';
import * as infoPanel from './features/info-panel.js';
import * as minimap from './features/minimap.js';
import * as mode from './features/mode.js';
import * as overlays from './features/overlays.js';
import * as thumbnails from './features/thumbnails.js';

provideFeatures(WarLightbox, {
  infoPanel,
  minimap,
  overlays,
  mode,
  thumbnails,
});

export * from './war-lightbox.js';
