/**
 * WarInputGroup with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarInputGroup } from './war-input-group.js';
import * as extra from './features/extra.js';
import * as actions from './features/actions.js';
import * as suggest from './features/suggest.js';

provideFeatures(WarInputGroup, { extra, actions, suggest });

export * from './war-input-group.js';
