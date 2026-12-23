/**
 * WarGridSystem with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGridSystem } from './war-grid-system.js';
import * as animate from './features/animate.js';
import * as interaction from './features/interaction.js';
import * as masonry from './features/masonry.js';

provideFeatures(WarGridSystem, {
  interaction,
  masonry,
  animate,
});

export * from './war-grid-system.js';
