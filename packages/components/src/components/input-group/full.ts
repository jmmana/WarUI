/**
 * WarInputGroup with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarInputGroup } from './war-input-group.js';
import * as extra from './features/extra.js';

provideFeatures(WarInputGroup, { extra });

export * from './war-input-group.js';
