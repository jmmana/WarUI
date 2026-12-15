/**
 * WarTour with its panels feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTour } from './war-tour.js';
import * as panels from './features/panels.js';

provideFeatures(WarTour, { panels });

export * from './war-tour.js';
