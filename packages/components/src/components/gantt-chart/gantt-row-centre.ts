/** The middle of a row, for the lines of the links. */
import { getRowTop } from './gantt-row-geometry.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Halfway down the row at `at`. */
export const getRowCentre = (host: WarGanttChart, at: number): number =>
  (getRowTop(host, at) + getRowTop(host, at + 1)) / 2;
