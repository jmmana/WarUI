/**
 * WarPopover with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPopover } from './war-popover.js';
import * as items from './features/items.js';
import * as picker from './features/picker.js';

provideFeatures(WarPopover, { items, picker });

export * from './war-popover.js';
