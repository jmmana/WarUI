/** WarChip with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarChip } from './war-chip.js';
import * as announce from './features/announce.js';
import * as observers from './features/observers.js';
import * as menuPosition from './features/menu-position.js';
import * as removal from './features/removal.js';
import * as tooltip from './features/tooltip.js';

provideFeatures(WarChip, {
  announce,
  menuPosition,
  observers,
  removal,
  tooltip,
});

export * from './war-chip.js';
