/**
 * WarStepper with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarStepper } from './war-stepper.js';
import * as mobile from './features/mobile.js';
import * as persistence from './features/persistence.js';

provideFeatures(WarStepper, { mobile, persistence });

export * from './war-stepper.js';
