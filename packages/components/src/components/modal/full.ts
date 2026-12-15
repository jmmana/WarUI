/**
 * WarModal with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarModal } from './war-modal.js';
import * as actions from './features/actions.js';
import * as chrome from './features/chrome.js';
import * as countdown from './features/countdown.js';
import * as frame from './features/frame.js';
import * as guards from './features/guards.js';
import * as i18n from './features/i18n.js';
import * as layout from './features/layout.js';
import * as media from './features/media.js';
import * as route from './features/route.js';
import * as theming from './features/theming.js';
import * as windowControls from './features/window-controls.js';
import * as wizard from './features/wizard.js';

provideFeatures(WarModal, {
  actions,
  chrome,
  countdown,
  frame,
  guards,
  i18n,
  layout,
  media,
  route,
  theming,
  windowControls,
  wizard,
});

export * from './war-modal.js';
