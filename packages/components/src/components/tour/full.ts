/**
 * WarTour with its card and panels features loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTour } from './war-tour.js';
import * as card from './features/card.js';
import * as panels from './features/panels.js';

provideFeatures(WarTour, { card, panels });

export * from './war-tour.js';
