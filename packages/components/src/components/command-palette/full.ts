/**
 * WarCommandPalette with every feature loaded synchronously: for preloading
 * and for tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarCommandPalette } from './war-command-palette.js';
import * as palette from './features/palette.js';

provideFeatures(WarCommandPalette, { palette });

export * from './war-command-palette.js';
