/**
 * WarPopover with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarPopover } from './war-popover.js';
import * as drag from './features/drag.js';
import * as footer from './features/footer.js';
import * as items from './features/items.js';
import * as picker from './features/picker.js';
import * as theme from './features/theme.js';

provideFeatures(WarPopover, { drag, footer, items, picker, theme });

export * from './war-popover.js';
