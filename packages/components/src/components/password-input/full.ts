/**
 * WarPasswordInput with every feature loaded synchronously: for server
 * rendering, preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPasswordInput } from './war-password-input.js';
import * as extras from './features/extras.js';
import * as keyboard from './features/keyboard.js';
import * as lockout from './features/lockout.js';
import * as meter from './features/meter.js';
import * as rules from './features/rules.js';

provideFeatures(WarPasswordInput, { extras, keyboard, lockout, meter, rules });
