/** WarSpeedDial with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSpeedDial } from './war-speed-dial.js';
import * as placement from '../fab/features/placement.js';
import * as look from './features/look.js';
import * as responsive from './features/responsive.js';

provideFeatures(WarSpeedDial, { placement, look, responsive });

export * from './war-speed-dial.js';
