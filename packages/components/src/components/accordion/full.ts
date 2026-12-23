/**
 * WarAccordion with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAccordion } from './war-accordion.js';
import * as reorder from './features/reorder.js';
import * as sticky from './features/sticky.js';
import * as persist from './features/persist.js';
import * as theme from './features/theme.js';
import * as search from './features/search.js';

provideFeatures(WarAccordion, {
  persist,
  reorder,
  search,
  sticky,
  theme,
});

export * from './war-accordion.js';
