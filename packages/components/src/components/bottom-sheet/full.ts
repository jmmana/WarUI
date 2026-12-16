/**
 * WarBottomSheet with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarBottomSheet } from './war-bottom-sheet.js';
import * as actions from './features/actions.js';
import * as edgeReveal from './features/edge-reveal.js';
import * as gestures from './features/gestures.js';
import * as layout from './features/layout.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarBottomSheet, {
  actions,
  edgeReveal,
  gestures,
  layout,
  persistence,
});

export * from './war-bottom-sheet.js';
