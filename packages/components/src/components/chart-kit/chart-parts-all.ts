/** Every chart part imported at once, for the `full` entries and server rendering. */
import * as theme from './theme-apply.js';
import * as tooltip from './tooltip-render.js';
import { setChartPart } from './chart-parts.js';

/** Marks every chart part as loaded. */
export function setAllChartParts(): void {
  setChartPart('theme', theme);
  setChartPart('tooltip', tooltip);
}
