/**
 * WarProgressBar with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarProgressBar } from './war-progress-bar.js';
import * as actions from './features/actions.js';
import * as interaction from './features/interaction.js';
import * as lists from './features/lists.js';
import * as meta from './features/meta.js';
import * as overlays from './features/overlays.js';
import * as shape from './features/shape.js';

provideFeatures(WarProgressBar, {
  actions,
  interaction,
  lists,
  meta,
  overlays,
  shape,
});

export * from './war-progress-bar.js';
