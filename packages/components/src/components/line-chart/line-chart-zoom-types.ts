/** `zoom` and `viewport` of the line chart. */

/** What a key does to a zoomed x axis. */
export type WarLineChartZoomAction =
  'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight' | 'start' | 'end' | 'reset';

/** The keys of a zoom, on the focused plot of a `keyboard` chart. */
export interface WarLineChartZoomKeyboard {
  enabled?: boolean;
  /**
   * What the plain arrows, Home and End do: move the active point (default),
   * with Shift and an arrow to pan, or pan the window.
   */
  arrows?: 'point' | 'pan';
  /** How far a pan goes, as a share of the window. Shift in `pan`: five times. */
  panStep?: number;
  /** How much of the window a zoom step takes away. */
  zoomStep?: number;
  /** Replaces the keys of an action: `event.key` values, or `Shift+` and one. */
  bindings?: Partial<Record<WarLineChartZoomAction, readonly string[]>>;
}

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
  keyboard?: WarLineChartZoomKeyboard;
  /** What is said after a zoom or pan; `{from}` and `{to}` are replaced. */
  ariaLabelViewport?: string;
}

/**
 * Detail of `war-zoom-limit`: the window arrived at its narrowest (`min`) or
 * widest (`max`) range.
 */
export interface WarLineChartZoomLimit {
  limit: 'min' | 'max';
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
