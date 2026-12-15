/** WarFab with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarFab } from './war-fab.js';
import * as placement from './features/placement.js';

provideFeatures(WarFab, { placement });

export * from './war-fab.js';
