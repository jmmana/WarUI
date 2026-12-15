/**
 * WarWindow with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarWindow } from './war-window.js';
import * as drop from './features/drop.js';
import * as iframe from './features/iframe.js';
import * as snapOverlay from './features/snap-overlay.js';
import * as status from './features/status.js';
import * as tabs from './features/tabs.js';

provideFeatures(WarWindow, {
  drop,
  iframe,
  snapOverlay,
  status,
  tabs,
});

export * from './war-window.js';
