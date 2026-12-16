/** WarTooltip with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarTooltip } from './war-tooltip.js';
import * as chart from './features/chart.js';
import * as theming from './features/theming.js';

provideFeatures(WarTooltip, { chart, theming });

export * from './war-tooltip.js';
