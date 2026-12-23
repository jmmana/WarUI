/** Option and event types of the fills. Types only, nothing to download. */
export interface WarLineChartSeriesEmphasis {
  /** `false` turns the plot hover, the tap and `war-series-focus` off. */
  enabled?: boolean;
  /** Opacity of the fills that are not in focus. */
  dimOpacity?: number;
  /** Fill opacity of the series in focus. */
  activeOpacity?: number;
}

export interface LineBandInterval {
  low: number;
  high: number;
  label?: string;
}

/** What the band formatter and `war-band-hover` receive. */
export interface WarLineChartBandPayload {
  seriesId: string;
  x: string;
  /** The value of the line at x; null without a line or in a gap. */
  center: number | null;
  /** The bounds of the first band; null in a gap. */
  low: number | null;
  high: number | null;
  /** Every band with both bounds at x, in declaration order. */
  intervals: LineBandInterval[];
}

/** One level of `series[].intervals`. */
export interface LineInterval {
  lowKey: string;
  highKey: string;
  label?: string;
  opacity?: number;
}

export interface LineFillSeriesOptions {
  /** Id of the line this band belongs to: same colour, legend entry and visibility. */
  linkedTo?: string;
  /** `minmax` or `lttb` draw the fills and bands with fewer points. */
  decimation?: 'none' | 'minmax' | 'lttb';
  /** `range` draws a band from `lowKey` to `highKey`, without a line. */
  type?: 'line' | 'range';
  lowKey?: string;
  highKey?: string;
  /** Nested bands, drawn widest first. */
  intervals?: LineInterval[];
  /** Opacity of the widest and the narrowest interval. */
  intervalOpacityScale?: [widest: number, narrowest: number];
  /** `break` (default), `connect` or `zero`; the same as `missing`. */
  gapMode?: 'break' | 'connect' | 'zero';
  /** Colour of the line below `area.threshold`. */
  negativeStrokeColor?: string;
  /** Extra fills of parts of the x range. */
  zones?: {
    xRange: LineXRange;
    color?: string;
    opacity?: number;
    pattern?: string;
  }[];
}

/** Start and end as x values; null leaves that side open. */
export type LineXRange = [
  start: string | number | null,
  end: string | number | null,
];

/** What the fill code adds to a resolved series. */
export interface LineFillSeriesState {
  /** The series as it was given. */
  def?: LineFillSeriesOptions & Record<string, unknown>;
  /** The fill options have been read. */
  isApplied?: boolean;
  /** The line it is linked to draws it and lists it. */
  isLinked?: boolean;
}

export interface WarLineChartCrosshair {
  /** `false` hides the line at the active point. */
  enabled?: boolean;
}

export interface WarLineChartA11y {
  /** What fills become in forced colours; `pattern` by default. */
  forcedColorsFallback?: 'pattern' | 'outline' | 'none';
  /** Applies the fallback without forced colours. */
  highContrast?: boolean;
}

export interface WarLineChartDefaults {
  area?: { opacity?: number };
}

/** `theme` as an object: what fills take when their options say nothing. */
export interface WarLineChartTheme {
  mode?: 'auto' | 'light' | 'dark';
  area?: { opacity?: number; colors?: string[] };
}

export interface WarLineChartPlot {
  fillLayer?: 'belowGrid' | 'aboveGrid';
}

export interface WarLineChartLegend {
  visible?: boolean;
  groupLinked?: boolean;
  swatchStyle?: 'auto' | 'line' | 'area';
  itemToggle?: boolean;
}
