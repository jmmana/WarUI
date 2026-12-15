/**
 * WarWordCloud with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarWordCloud } from './war-word-cloud.js';
import * as corpus from './features/corpus.js';

provideFeatures(WarWordCloud, { corpus });

export * from './war-word-cloud.js';
