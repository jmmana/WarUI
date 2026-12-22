/** WarTooltip with every feature loaded synchronously. */
import * as floating from '../../controllers/overlay/floating-library.js';
import { setFloatingLibrary } from '../../controllers/overlay/floating-loader.js';
import { provideFeatures } from '../../base/features.js';
import { WarTooltip } from './war-tooltip.js';
import * as surface from './features/surface.js';
import * as chart from './features/chart.js';
import * as theming from './features/theming.js';

setFloatingLibrary(floating);

provideFeatures(WarTooltip, { surface, chart, theming });

export * from './war-tooltip.js';
