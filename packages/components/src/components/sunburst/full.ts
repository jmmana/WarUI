/**
 * WarSunburst with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarSunburst } from './war-sunburst.js';
import * as extras from '../chart-kit/features/extras.js';
import * as gestures from '../chart-kit/features/gestures.js';
import * as rings from './features/rings.js';

provideFeatures(WarSunburst, { extras, gestures, rings });

setAllChartParts();

export * from './war-sunburst.js';
