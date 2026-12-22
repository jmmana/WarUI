/**
 * WarSunburst with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSunburst } from './war-sunburst.js';
import * as extras from '../chart-kit/features/extras.js';
import * as rings from './features/rings.js';

provideFeatures(WarSunburst, { extras, rings });

export * from './war-sunburst.js';
