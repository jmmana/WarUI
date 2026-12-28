/** The days of the timeline that are drawn. */
import type { GanttLayout } from './gantt-state.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Days in view and `timelineBuffer` to each side, or all of them. */
export function computeDays(host: WarGanttChart, layout: GanttLayout) {
  if (host.layout?.virtualizeTimeline === false) return layout.range;
  // Scrolling redraws every 200px, so the buffer is never smaller.
  const asked = host.layout?.timelineBuffer;
  const margin = Number.isFinite(asked) ? Math.max(200, asked!) : 300;
  const { left, width } = host.viewport;
  const from = Math.floor((left - margin) / layout.dayWidth);
  const to = Math.ceil((left + width + margin) / layout.dayWidth);
  return {
    start: layout.range.start + Math.max(0, from),
    end: Math.min(layout.range.end, layout.range.start + to),
  };
}
