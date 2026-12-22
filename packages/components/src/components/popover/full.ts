/**
 * WarPopover with every feature loaded synchronously.
 */
import * as floating from '../../controllers/overlay/floating-library.js';
import { setFloatingLibrary } from '../../controllers/overlay/floating-loader.js';
import { provideFeatures } from '../../base/features.js';
import { WarPopover } from './war-popover.js';
import * as drag from './features/drag.js';
import * as footer from './features/footer.js';
import * as items from './features/items.js';
import * as picker from './features/picker.js';
import * as theme from './features/theme.js';

setFloatingLibrary(floating);

provideFeatures(WarPopover, { drag, footer, items, picker, theme });

export * from './war-popover.js';
