/**
 * WarMaskedInput with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMaskedInput } from './war-masked-input.js';
import * as assist from './features/assist.js';
import * as remaining from './features/remaining.js';
import * as boxes from './features/boxes.js';
import * as palette from './features/palette.js';

provideFeatures(WarMaskedInput, { assist, remaining, boxes, palette });

export * from './war-masked-input.js';
