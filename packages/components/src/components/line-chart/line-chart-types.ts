import type {
  WarLineChartCategoryPosition,
  WarLineChartPadding,
  WarLineChartValuePosition,
} from './line-chart-position-types.js';
import type { WarLineChartAccessibility } from './line-chart-a11y-types.js';
export type { WarLineChartAccessibility, WarLineChartPadding };
import type { WarLineChartBandPayload } from './line-chart-fill-types.js';
import type {
  LabelOptions,
  LineColorAssignment,
  LineCurve,
  LineIssue,
  LineMarkers,
  LineMissing,
  LinePaletteName,
  LinePoint,
  LineSeriesOptions,
  LineStroke,
  LineDash,
  LineSide,
  ResolvedSeries,
} from './line-chart-core-types.js';
import type { LineDataOptions } from './line-chart-data.js';

export interface WarLineChartGrid {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
  layer?: 'below' | 'above';
}

export interface WarLineChartYAxis extends WarLineChartValuePosition {
  /** `log` and `symlog` space values by powers. */
  type?: 'linear' | 'log' | 'symlog';
  /** Base of a `log` axis (default 10). */
  logBase?: number;
  /** What a `log` axis does with values at or below 0: a gap (default), the axis minimum with a mark, or a message. */
  nonPositive?: 'drop' | 'clamp' | 'error';
  /** Width of the linear zone around zero of a `symlog` axis (default 1). */
  symlogConstant?: number;
  /** `false` ends the axis at the data instead of at round numbers. */
  nice?: boolean;
  /** Extra domain at both ends, as a share of the data span, or each end on its own. */
  padding?: number | WarLineChartPadding;
  /** Smallest distance between two ticks, in pixels; the step widens to keep it. */
  minTickSpacing?: number;
  /** `clamp` draws values beyond `min` or `max` on the bound, with a mark; `clip` hides what lies beyond. */
  overflow?: 'clamp' | 'clip';
  /** A value the domain always holds, in the place of zero. */
  baseline?: number;
  /** Labels take the colour of the first series of the axis. Give such an axis a `title`. */
  colorLink?: boolean;
  /** Keeps the axis when all its series are hidden. */
  keepWhenEmpty?: boolean;
  /** Ends the axis at least here; data beyond still fits. */
  softMin?: number;
  softMax?: number;
  tickInterval?: number;
  /** A value the `tickInterval` ticks start from (default 0). */
  tickOffset?: number;
  /** Most ticks `tickInterval` may make; the interval widens to fit (default 200). */
  maxTickCount?: number;
  tickValues?: number[];
  /** Widens the domain to hold every `tickValues` entry. */
  extendToTicks?: boolean;
  /** Length of the tick marks in pixels (default none). */
  tickSize?: number;
  tickStyle?: WarLineChartTickStyle;
  /** `false` hides the axis line. */
  line?: boolean;
  /** Minor ticks between two major ones, or their parts and look. */
  minorTicks?: number | WarLineChartMinorTicks;
  /** Lines at the minor ticks. */
  minorGrid?: boolean | WarLineChartLineStyle;
  /** Shades every other interval. */
  stripes?: boolean | WarLineChartStripes;
  /** An emphasised line at zero. */
  zeroLine?: boolean | WarLineChartLineStyle;
  reverse?: boolean;
  title?: string | WarLineChartAxisTitle;
  min?: number;
  max?: number;
  includeZero?: boolean;
  /** `false` keeps zooming and panning off this axis. */
  zoomable?: boolean;
  /** Fits the axis to the values inside the zoom window. */
  autoRescale?: boolean;
  /** Room above and below the fitted values, as a share of their span (0.05). */
  rescalePadding?: number;
  /** Moves to the fitted range in 250 ms; at once with reduced motion. */
  rescaleAnimation?: boolean;
  tickCount?: number;
  labels?: LabelOptions & {
    /** Gap between the tick marks and the labels, in pixels. */
    padding?: number;
    /** How the powers of a log axis are written (default `plain`). */
    logNotation?: 'superscript' | 'plain' | 'compact';
    /** Labels 2× and 5× between the powers; automatic below two decades. */
    showMinorLabels?: boolean;
  };
  grid?: WarLineChartValueGrid;
}

export interface WarLineChartStripes {
  color?: string;
  /** Colours taken in turn; `none` leaves a band empty. */
  colors?: string[];
  /** The colour of the first full interval (default 0). */
  startIndex?: number;
  opacity?: number;
}

export interface WarLineChartLineStyle {
  color?: string;
  width?: number;
  /** An SVG dash array such as `4 2`. */
  dash?: string;
  opacity?: number;
}

export interface WarLineChartTickStyle {
  /** Where the marks point (default `outside`). */
  direction?: 'outside' | 'inside' | 'cross';
  color?: string;
  width?: number;
  /** `false` hides the marks and keeps the labels where they are. */
  visible?: boolean;
}

export interface WarLineChartMinorTicks {
  /** Parts each major interval is cut into (default 5). */
  count?: number;
  length?: number;
  color?: string;
  width?: number;
  visible?: boolean;
}

export interface WarLineChartAxisTitle {
  text: string;
  subtitle?: string;
  align?: 'start' | 'center' | 'end';
  /** Extra gap between the title and the tick labels, in pixels. */
  offset?: number;
  /** Of a value axis title: `0` writes it above the axis. */
  rotation?: -90 | 0 | 90;
  color?: string;
  fontSize?: number;
}

/** A line drawn at a value, tick or not. */
export type WarLineChartEmphasis = number | { value: number; label?: string };

export type WarLineChartValueGrid = WarLineChartGrid & {
  emphasize?: WarLineChartEmphasis[];
  emphasizeStyle?: WarLineChartLineStyle;
};

export type WarLineChartTimeUnit =
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'quarter'
  | 'year';

export interface WarLineChartXAxis extends WarLineChartCategoryPosition {
  /** `time` spaces points by their instant; x values are Dates, ISO texts or epoch milliseconds. */
  type?: 'category' | 'time';
  /** `false` keeps zooming and panning off this axis. */
  zoomable?: boolean;
  /** Reads an x value of a time axis; `undefined` leaves the record out. */
  parse?: (value: unknown) => Date | number | string | undefined;
  /** IANA zone, `local` or `UTC` (default) the ticks and labels are written in. */
  timeZone?: string;
  /** The unit of the ticks (default `auto`). */
  timeUnit?: WarLineChartTimeUnit | 'auto';
  minUnit?: WarLineChartTimeUnit;
  maxUnit?: WarLineChartTimeUnit;
  /** Smallest distance between two ticks of a time axis, in pixels (default 60). */
  minTickSpacing?: number;
  /** A fixed calendar step, such as every 2 weeks. */
  tickInterval?: { unit: WarLineChartTimeUnit; step: number };
  /** First day of a week, 0 for Sunday (default: of the locale). */
  weekStart?: number;
  /** Month the fiscal year starts in, 1 to 12; the year is named after the one it ends in. */
  fiscalYearStart?: number;
  /** How the two readings of a repeated hour are told apart (default `offset`). */
  dstLabelPolicy?: 'offset' | 'suffix' | 'none';
  title?: string | WarLineChartAxisTitle;
  /** Length of the tick marks in pixels (default none). */
  tickSize?: number;
  tickStyle?: WarLineChartTickStyle;
  /** `false` hides the axis line. */
  line?: boolean;
  categoryOrder?: 'data' | 'asc' | 'desc' | string[];
  /** `between` centres each point in its slot; `edge` puts the first point at the left edge and the last at the right. */
  placement?: 'between' | 'edge';
  /** Puts the last category first. */
  reverse?: boolean;
  labels?: {
    formatter?: (category: string, index: number) => unknown;
    /** Time axis: a template such as `{MMM} {d}` or `FY{fy} Q{Q}`, or a function. */
    format?: string | ((date: Date) => string);
    /** Time axis: write the offset of the zone. */
    showTimeZone?: boolean;
    /** Time axis: `false` leaves a repeated hour unmarked. */
    showOffsetOnAmbiguous?: boolean;
    /** Degrees; negative leans left, so the end of the label sits at its tick. */
    rotation?: number;
    /** What labels that do not fit do; `auto` turns, then wraps, then skips. */
    overflow?: 'auto' | 'rotate' | 'wrap' | 'truncate' | 'hide';
    /** Widest a label may be, in pixels. */
    maxWidth?: number;
    /** Lines of a wrapped label (default 2). */
    maxLines?: number;
    /** `false` never leaves a label out. */
    autoSkip?: boolean;
  };
  grid?: WarLineChartGrid;
}

export interface WarLineChartTooltip {
  mode?: 'shared' | 'none';
  /** Writes the tooltip, keyboard and table text of a banded series. */
  bandFormat?: (band: WarLineChartBandPayload) => unknown;
  /** Lists the bounds of every band, not only the first. */
  showIntervals?: boolean;
  valueFormatter?: (
    value: number,
    point: LinePoint,
    series: ResolvedSeries,
  ) => unknown;
  xFormatter?: (category: string, point: LinePoint | undefined) => unknown;
  /** Shown for a missing value; defaults to a dash. */
  placeholder?: string;
}

export interface WarLineChartAxis {
  id: string;
  type: 'linear' | 'category' | 'time';
  getDomain(): [number, number] | string[];
  /** Of the value axis: holds this domain until `resetDomain()`. */
  setDomain?: (domain: readonly [number, number]) => void;
  resetDomain?: () => void;
}

export interface WarLineChartResizeDetail {
  oldSize: { width: number; height: number };
  size: { width: number; height: number };
}

export type WarLineChartSize = number | 'auto' | '100%';

export type WarLineChartSeries = LineSeriesOptions;

export type WarLineChartStroke = LineStroke;

export type WarLineChartDash = LineDash;

export type WarLineChartStrokeSide = LineSide;

export type WarLineChartSeriesState = 'emphasis' | 'dimmed' | 'normal';

export type WarLineChartMissing = LineMissing;

export type WarLineChartMarkers = LineMarkers;

export type WarLineChartDataOptions = LineDataOptions;

export type WarLineChartCurve = LineCurve;

export type WarLineChartPalette = LinePaletteName;

export type WarLineChartColorAssignment = LineColorAssignment;

export type WarLineChartPoint = LinePoint;

export type WarLineChartIssue = LineIssue;

export type WarLineChartResolvedSeries = ResolvedSeries;

export type Size = WarLineChartSize;

export type {
  WarLineChartSeriesEmphasis,
  WarLineChartCrosshair,
  WarLineChartA11y,
  WarLineChartDefaults,
  WarLineChartPlot,
  WarLineChartTheme,
  WarLineChartLegend,
  WarLineChartBandPayload,
} from './line-chart-fill-types.js';
