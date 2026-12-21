/**
 * WarAnchor with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAnchor } from './war-anchor.js';
import * as list from './features/list.js';
import * as scroll from './features/scroll.js';

provideFeatures(WarAnchor, { list, scroll });

export * from './war-anchor.js';
