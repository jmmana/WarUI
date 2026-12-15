/**
 * WarResultPage with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarResultPage } from './war-result-page.js';
import * as details from './features/details.js';

provideFeatures(WarResultPage, { details });

export * from './war-result-page.js';
