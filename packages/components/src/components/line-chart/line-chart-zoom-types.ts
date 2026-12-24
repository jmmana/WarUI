/** `zoom` and `viewport` of the line chart. */

/** How the x axis is zoomed. Off until `zoom` is set. */
export interface WarLineChartZoom {
  enabled?: boolean;
  /** The mouse wheel and the sideways trackpad pan. `speed` is per notch. */
  wheel?: { enabled?: boolean; speed?: number };
  /** What stays in place: the point under the cursor, or the middle. */
  anchor?: 'cursor' | 'center';
  /** Narrowest window: categories, or milliseconds on a time axis. */
  minRange?: number;
  /** Widest window, in the same units. */
  maxRange?: number;
  /** A "Reset zoom" button while the window differs from the reset target. */
  resetButton?: boolean;
  resetOnDoubleClick?: boolean;
  /** `initial` restores the `viewport` the app set; `full` shows all data. */
  resetTarget?: 'initial' | 'full';
}

/**
 * One end of a window: a category or date as text, or a number, which is a
 * position between categories (0 is the first) or milliseconds on a time axis.
 */
export type WarLineChartViewportEnd = string | number | null;

/** The visible window of the x axis; an open end reaches the data's end. */
export interface WarLineChartViewport {
  x?: readonly [from: WarLineChartViewportEnd, to: WarLineChartViewportEnd];
  /** The window never leaves these. */
  bounds?: readonly [
    from: WarLineChartViewportEnd,
    to: WarLineChartViewportEnd,
  ];
}

/** Detail of `war-viewport-change`. */
export interface WarLineChartViewportChange {
  source: 'wheel' | 'keyboard' | 'api' | 'reset';
  /** First and last category in view. */
  x: [string, string];
  /** The exact window, in the units of a numeric `viewport.x`. */
  min: number;
  max: number;
  viewport: WarLineChartViewport | undefined;
  previous: WarLineChartViewport | undefined;
}
