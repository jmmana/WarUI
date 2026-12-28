/** Where each row is: all alike, or as the row height code measured them. */
import type { WarGanttChart } from './war-gantt-chart.js';

/** Set on the chart while rows differ in height. */
export interface RowGeometry {
  /** Pixels above the row at `at`; the row count gives the whole height. */
  top: (at: number) => number;
  /** The row at `y` pixels. */
  at: (y: number) => number;
  /** The rows to keep in the page for a view from `top`, `height` tall. */
  range: (
    overscan: number,
    top: number,
    height: number,
  ) => { start: number; end: number; before: number; after: number };
}

/** Pixels above the row at `at`. */
export const getRowTop = (host: WarGanttChart, at: number): number =>
  host.geometry?.top(at) ?? at * host.rowHeight;

/** The row at `y` pixels, also outside the rows. */
export const getRowAt = (host: WarGanttChart, y: number): number =>
  host.geometry?.at(y) ?? Math.floor(y / host.rowHeight);
