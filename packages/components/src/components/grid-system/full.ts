/**
 * WarGridSystem with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarGridSystem } from './war-grid-system.js';
import * as masonry from './features/masonry.js';

provideFeatures(WarGridSystem, { masonry });

export * from './war-grid-system.js';
