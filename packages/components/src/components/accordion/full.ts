/**
 * WarAccordion with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarAccordion } from './war-accordion.js';
import * as persist from './features/persist.js';
import * as theme from './features/theme.js';

provideFeatures(WarAccordion, { persist, theme });

export * from './war-accordion.js';
