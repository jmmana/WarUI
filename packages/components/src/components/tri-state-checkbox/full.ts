/**
 * WarTriStateCheckbox with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTriStateCheckbox } from './war-tri-state-checkbox.js';
import * as appearance from './features/appearance.js';
import * as badge from './features/badge.js';

provideFeatures(WarTriStateCheckbox, { appearance, badge });

export * from './war-tri-state-checkbox.js';
