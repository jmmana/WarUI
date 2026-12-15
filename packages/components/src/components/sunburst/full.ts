/**
 * WarSunburst with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSunburst } from './war-sunburst.js';
import * as extras from '../chart-kit/features/extras.js';

provideFeatures(WarSunburst, { extras });

export * from './war-sunburst.js';
