/**
 * WarSignaturePad with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSignaturePad } from './war-signature-pad.js';
import * as handoff from './features/handoff.js';

provideFeatures(WarSignaturePad, { handoff });

export * from './war-signature-pad.js';
