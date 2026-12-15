/** WarChip with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarChip } from './war-chip.js';
import * as menuPosition from './features/menu-position.js';

provideFeatures(WarChip, { menuPosition });

export * from './war-chip.js';
