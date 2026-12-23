/** The next step of the zoom ladder, known without loading the zoom code. */
import { computeLevelLimits, ZOOM_LEVELS } from './gantt-levels.js';
import type { WarGanttZoomLevel } from './gantt-option-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** The level one step away, or `undefined` at the end of the ladder. */
export function getNextLevel(
  host: WarGanttChart,
  step: 1 | -1,
): WarGanttZoomLevel | undefined {
  const [first, last] = computeLevelLimits(
    host.minZoomLevel,
    host.maxZoomLevel,
  );
  const current = host.pendingLevel ?? host.zoomLevel;
  const at = ZOOM_LEVELS.findIndex((item) => item.id === current);
  const next = Math.max(first, Math.min(last, at + step));
  return next !== at && Math.sign(next - at) === step
    ? ZOOM_LEVELS[next]!.id
    : undefined;
}
