/** Options of the editable table that stands in for the Gantt. */
import type { WarGanttColumn, WarGanttView } from './gantt-types.js';

export type WarGanttViewMode = 'gantt' | 'table';

export interface WarGanttViewOptions {
  /** `table` shows the schedule as one editable table. */
  mode?: WarGanttViewMode;
  /** `true` adds the Gantt view / Table view buttons; `false` forbids the table. */
  allowTableMode?: boolean;
  /** The same names `view` takes as a string. */
  name?: WarGanttView;
}

export interface WarGanttTableViewOptions {
  /** Columns of the table; empty shows every property of the tasks. */
  columns?: readonly WarGanttColumn[];
}

export interface WarGanttViewModeDetail {
  mode: WarGanttViewMode;
}
