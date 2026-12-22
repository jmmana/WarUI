/**
 * WarGridSystem with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGridSystem } from './war-grid-system.js';
import * as animate from './features/animate.js';
import * as guides from './features/guides.js';
import * as interaction from './features/interaction.js';
import * as masonry from './features/masonry.js';
import * as print from './features/print.js';

provideFeatures(WarGridSystem, {
  interaction,
  masonry,
  guides,
  print,
  animate,
});

export * from './war-grid-system.js';
