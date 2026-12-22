/**
 * WarBadge with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBadge } from './war-badge.js';
import * as aggregate from './features/aggregate.js';
import * as clear from './features/clear.js';
import * as contrast from './features/contrast.js';
import * as flip from './features/flip.js';

provideFeatures(WarBadge, { aggregate, clear, contrast, flip });

export * from './war-badge.js';
