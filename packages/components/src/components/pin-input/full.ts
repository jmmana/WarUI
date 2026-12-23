/**
 * WarPinInput with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPinInput } from './war-pin-input.js';
import * as amount from './features/amount.js';
import * as alternative from './features/alternative.js';
import * as announce from './features/announce.js';
import * as resend from './features/resend.js';
import * as options from './features/options.js';
import * as timers from './features/timers.js';

provideFeatures(WarPinInput, { amount, alternative, announce, options, resend, timers });

export * from './war-pin-input.js';
