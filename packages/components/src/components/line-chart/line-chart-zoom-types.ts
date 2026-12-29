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

/**
 * Dragging the plot with a mouse or pen moves the window. Off until set; touch
 * keeps scrolling the page.
 */
export interface WarLineChartPan {
  enabled?: boolean;
  /** How far the pointer moves before a press is a pan and not a click, in px. */
  threshold?: number;
  /** The CSS cursor over a plot that can be panned. */
  cursor?: string;
  /**
   * How far past the bounds a drag may show, as a share of the window; it
   * springs back on release.
   */
  overscroll?: number;
  /** Fingers that pan on a touch screen; touch does not pan until set. */
  touchFingers?: 1 | 2;
  /** The axes a drag moves; `x` by default. */
  mode?: 'x' | 'y' | 'xy';
}

/**
 * Dragging a band over the plot zooms to it. Off until set. Beside `pan`, a
 * drag with `modifierKey` draws the band and a plain one pans; with `none` the
 * plain drag draws the band and nothing pans.
 */
export interface WarLineChartBoxZoom {
  enabled?: boolean;
  modifierKey?: 'shift' | 'alt' | 'ctrl' | 'meta' | 'none';
  /** A narrower band is ignored, in px. */
  minSize?: number;
  /** CSS colours of the band; the `zoom-box` part styles the rest. */
  style?: { fill?: string; stroke?: string };
}

/**
 * The mouse wheel and the sideways trackpad pan. `activation` says when the
 * wheel zooms instead of scrolling the page: `always` (default), with Ctrl or
 * Cmd held, after a click until the pointer leaves, or while the chart has the
 * focus. `requireModifier: true` is short for `modifier`. A wheel that does not
 * zoom shows a hint for 1.5 s, unless `hint` is false.
 */
export interface WarLineChartWheel {
  enabled?: boolean;
  /** Zoom per notch, from 0 to 0.9. */
  speed?: number;
  requireModifier?: boolean;
  activation?: 'always' | 'modifier' | 'after-click' | 'after-focus';
  hint?: boolean;
  /** Replaces the built-in hint text. */
  hintText?: string;
  /** While this key is held the wheel zooms the y axis. */
  modifierAxis?: 'shift' | 'alt';
}

/** A button of the zoom toolbar. */
export type WarLineChartToolbarItem = 'zoomIn' | 'zoomOut' | 'mode' | 'reset';

/** Zoom buttons over the plot. Off until set. */
export interface WarLineChartZoomToolbar {
  enabled?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-right';
  items?: readonly WarLineChartToolbarItem[];
  /** Replaces what is inside a button; its name and state stay. */
  renderItem?: (item: WarLineChartToolbarItem) => Node | string;
}

/** "From" and "To" fields that show and set the window. Off until set. */
export interface WarLineChartRangeInputs {
  enabled?: boolean;
  /** `date` and `datetime` are read as UTC; the default is `date` on a time axis, else `text`. */
  format?: 'date' | 'datetime' | 'number' | 'text';
  position?: 'top' | 'bottom';
  /** Reads what was typed; null is refused. */
  parse?: (text: string, side: 'from' | 'to') => number | string | null;
  /** For numbers; the default is the locale of the chart. */
  locale?: string;
}

/** A button of its own: `range` gets the anchor and the first value. */
export interface WarLineChartRangePreset {
  label: string;
  /** What a screen reader says; the label by default. */
  name?: string;
  range: (
    end: number,
    first: number,
  ) => readonly [from: number | string, to: number | string];
}

/** Buttons for relative ranges such as `1M`, `YTD` and `All`. Off until set. */
export interface WarLineChartRangePresets {
  enabled?: boolean;
  /** `3D`, `1W`, `6M`, `1Y`, `YTD`, `All` or a preset of your own. */
  items?: readonly (string | WarLineChartRangePreset)[];
  /** Where ranges end: the last value, the clock, or a date. */
  anchor?: 'last' | 'now' | (string & {}) | number;
  /** Label applied on the first render. */
  selected?: string;
  position?: 'top' | 'bottom';
  /** A preset longer than the data is cut to it (`clamp`) or `disable`d. */
  overflow?: 'clamp' | 'disable';
}

/** Detail of `war-preset-select`. */
export interface WarLineChartPresetSelect {
  label: string;
}

/** An overview of the whole x axis with the window on it. Off until set. */
export interface WarLineChartNavigator {
  enabled?: boolean;
  /** 40 to 120 px; 60 by default. */
  height?: number;
  /** Id of the series drawn; the first one by default. */
  series?: string;
  /** Dims what is outside the window. */
  maskStyle?: { fill?: string; opacity?: number };
  position?: 'top' | 'bottom';
  /** Grips that resize the window; on unless `enabled` is false. */
  handles?: {
    enabled?: boolean;
    style?: 'bar' | 'circle';
    /** Of one arrow key: categories, or milliseconds on a time axis. */
    step?: number;
  };
  /** False moves the chart only when a drag is released. */
  liveUpdate?: boolean;
}

/** How the x axis is zoomed. Off until `zoom` is set. */
export interface WarLineChartZoom {
  enabled?: boolean;
  wheel?: WarLineChartWheel;
  /** What stays in place: the point under the cursor, or the middle. */
  anchor?: 'cursor' | 'center';
  /** Narrowest window: categories, or milliseconds on a time axis. */
  minRange?: number;
  /** Widest window, in the same units. */
  maxRange?: number;
  /** A "Reset zoom" button while the window differs from the reset target. */
  resetButton?: boolean;
  resetOnDoubleClick?: boolean;
  /** The axes zooming changes; `x` by default. */
  mode?: 'x' | 'y' | 'xy';
  /** A wheel over an axis zooms only that axis. */
  axisHoverMode?: boolean;
  /** `initial` restores the `viewport` the app set; `full` shows all data. */
  resetTarget?: 'initial' | 'full';
  keyboard?: WarLineChartZoomKeyboard;
  pan?: WarLineChartPan;
  box?: WarLineChartBoxZoom;
  /** What is said after a zoom or pan; `{from}` and `{to}` are replaced. */
  ariaLabelViewport?: string;
  /**
   * A gesture sends `war-viewport-change-start`, at most one
   * `war-viewport-change` a frame and `war-viewport-change-end`. With
   * `debounceMs` the end waits until the gesture has been idle that long.
   */
  events?: { debounceMs?: number };
  toolbar?: WarLineChartZoomToolbar;
  /** Two fingers zoom around the point between them. */
  pinch?: { enabled?: boolean };
  /** CSS `touch-action` of the plot while touch gestures are on; `pan-y`. */
  touchAction?: string;
  rangeInputs?: WarLineChartRangeInputs;
  rangePresets?: WarLineChartRangePresets;
  navigator?: WarLineChartNavigator;
  /** What a plain drag does; the mode button of the toolbar switches it. */
  dragMode?: 'pan' | 'box';
  /** Gestures and methods only report the window asked for; the app sets `viewport`. */
  controlled?: boolean;
  /** The window of the first render, when `viewport` is not set. */
  defaultViewport?: WarLineChartViewport;
}

/** Options of one call of the viewport methods. */
export interface WarLineChartViewportOptions {
  /** Moves there in 250 ms; at once with reduced motion. */
  animate?: boolean;
  /** Says the new range in the live region. */
  announce?: boolean;
}

/**
 * The viewport methods of the element. A call made before the first render, or
 * before the zoom code has loaded, waits and then runs, in order.
 */
export interface WarLineChartZoomMethods {
  setViewport(
    viewport: WarLineChartViewport,
    options?: WarLineChartViewportOptions,
  ): void;
  /** The window shown, in the units of a numeric `viewport`. */
  getViewport(): { x: [number, number]; y: [number, number] } | undefined;
  /** More than 1 zooms in, around the middle. */
  zoomBy(factor: number, options?: WarLineChartViewportOptions): void;
  /** Categories, or milliseconds on a time axis; positive moves on. */
  panBy(amount: number, options?: WarLineChartViewportOptions): void;
  /** Fits a range, or the values of some series. */
  fitTo(
    target: {
      x?: NonNullable<WarLineChartViewport['x']>;
      series?: readonly string[];
    },
    options?: WarLineChartViewportOptions,
  ): void;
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

/** Detail of `war-viewport-change`, and of its `-start` and `-end`. */
export interface WarLineChartViewportChange {
  source:
    | 'wheel'
    | 'keyboard'
    | 'pan'
    | 'box'
    | 'pinch'
    | 'navigator'
    | 'api'
    | 'reset';
  /** First and last category in view. */
  x: [string, string];
  /** The exact window, in the units of a numeric `viewport.x`. */
  min: number;
  max: number;
  viewport: WarLineChartViewport | undefined;
  previous: WarLineChartViewport | undefined;
}

/** Detail of `war-pan-start`, `war-pan` and `war-pan-end`. */
export type WarLineChartPanDetail = Pick<
  WarLineChartViewportChange,
  'x' | 'min' | 'max' | 'viewport'
>;

/** Detail of `war-box-zoom`: the band in px of the drawing and what it shows. */
export interface WarLineChartBoxZoomDetail extends WarLineChartPanDetail {
  pixels: { from: number; to: number };
}
