/**
 * WarStepper with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarStepper } from './war-stepper.js';
import * as mobile from './features/mobile.js';

provideFeatures(WarStepper, { mobile });

export * from './war-stepper.js';
