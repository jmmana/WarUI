/**
 * WarTextBox with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarTextBox } from './war-text-box.js';
import * as actions from './features/actions.js';
import * as purpose from './features/purpose.js';
import * as appearance from './features/appearance.js';
import * as autofill from './features/autofill.js';
import * as counter from './features/counter.js';
import * as mask from './features/mask.js';
import * as multiline from './features/multiline.js';
import * as paste from './features/paste.js';
import * as suggestions from './features/suggestions.js';
import * as testing from './features/testing.js';
import * as timing from './features/timing.js';
import * as validation from './features/validation.js';

provideFeatures(WarTextBox, {
  actions,
  appearance,
  purpose,
  autofill,
  counter,
  mask,
  multiline,
  paste,
  suggestions,
  testing,
  timing,
  validation,
});

export * from './war-text-box.js';
