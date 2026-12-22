/** Every chart part imported at once, for the `full` entries and server rendering. */
import * as aggregate from './features/aggregate.js';
import * as breadcrumb from './features/breadcrumb.js';
import * as defs from './features/defs.js';
import * as player from './features/player.js';
import * as theme from './features/theme.js';
import * as tooltip from './features/tooltip.js';
import { setChartPart } from './chart-parts.js';

/** Marks every chart part as loaded. */
export function setAllChartParts(): void {
  setChartPart('aggregate', aggregate);
  setChartPart('breadcrumb', breadcrumb);
  setChartPart('defs', defs);
  setChartPart('player', player);
  setChartPart('theme', theme);
  setChartPart('tooltip', tooltip);
}
