import type { GanttTick } from '@warlockcode/warui-core/gantt/scale';
import type { GanttFormat } from './gantt-format.js';
import type { GanttLayout } from './gantt-state.js';
import type { WarGanttColumn } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Everything one render needs, worked out once. */
export interface GanttView {
  host: WarGanttChart;
  fmt: GanttFormat;
  layout: GanttLayout;
  columns: readonly WarGanttColumn[];
  showTable: boolean;
  showLane: boolean;
  /** The table sits above the timeline. */
  isStacked: boolean;
  /** Visible width of the table pane; 0 when hidden. */
  tableWidth: number;
  /** Width of all the columns. */
  sum: number;
  /** Visible days, with a margin. */
  days: GanttTick;
  rtl: boolean;
}

/** Inline position and width, in pixels, of days `start` to `end`. */
export function computePlace(view: GanttView, start: number, end: number) {
  const { range, dayWidth } = view.layout;
  return {
    x: (start - range.start) * dayWidth,
    width: (end - start) * dayWidth,
  };
}
