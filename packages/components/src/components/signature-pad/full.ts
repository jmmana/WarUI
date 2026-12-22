/**
 * WarSignaturePad with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSignaturePad } from './war-signature-pad.js';
import * as handoff from './features/handoff.js';
import * as onboarding from './features/onboarding.js';
import * as consent from './features/consent.js';
import * as assisted from './features/assisted.js';
import * as stylusHint from './features/stylus-hint.js';
import * as diagnosticsPanel from './features/diagnostics-panel.js';
import * as review from './features/review.js';
import * as signer from './features/signer.js';
import * as modes from './features/modes.js';
import * as exporting from './features/export.js';

provideFeatures(WarSignaturePad, {
  handoff,
  onboarding,
  consent,
  assisted,
  stylusHint,
  diagnosticsPanel,
  review,
  signer,
  modes,
  export: exporting,
});

export * from './war-signature-pad.js';
