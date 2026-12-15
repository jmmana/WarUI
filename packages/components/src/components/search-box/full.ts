/**
 * WarSearchBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSearchBox } from './war-search-box.js';
import * as dates from './features/dates.js';
import * as finder from './features/finder.js';

provideFeatures(WarSearchBox, { dates, finder });

export * from './war-search-box.js';
