/**
 * WarWordCloud with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarWordCloud } from './war-word-cloud.js';
import * as corpus from './features/corpus.js';
import * as contrast from './features/contrast.js';
import * as palette from './features/palette.js';

provideFeatures(WarWordCloud, { corpus, contrast, palette });

setAllChartParts();

export * from './war-word-cloud.js';
