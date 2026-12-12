/** Public types of the grid lines, reference lines and annotations. */
export interface WarBarChartLineStyle {
  visible?: boolean;
  color?: string;
  width?: number;
  dash?: 'solid' | 'dashed' | 'dotted' | (string & {});
}

export interface WarBarChartGridLines {
  value?: {
    major?: WarBarChartLineStyle;
    minor?: WarBarChartLineStyle & { count?: number; minSpacing?: number };
  };
  category?: WarBarChartLineStyle & {
    position?: 'between' | 'center';
    /** Shades every other category. */
    stripes?: boolean | { fill?: string };
  };
  zeroLine?: WarBarChartLineStyle;
  /** Draws the grid behind or above the bars. Default `below`. */
  layer?: 'below' | 'above';
}

export type WarBarChartSeverity = 'info' | 'warning' | 'critical';

export interface WarBarChartReferenceLine {
  id: string;
  value: number;
  axis?: 'value';
  /** Id of an entry of `valueAxes`. */
  axisId?: string;
  label?: { text?: string; position?: 'start' | 'center' | 'end' };
  style?: WarBarChartLineStyle;
  severity?: WarBarChartSeverity;
  zIndex?: number;
  /** Recolors the bars at or above this value. */
  colorBars?: boolean | string;
  /** Arrow at the edge when the value is out of view. Default true. */
  offscreenIndicator?: boolean;
  tooltip?: string;
  draggable?: boolean;
  /** Same as `draggable`, plus a keyboard handle and threshold events. */
  editable?: boolean;
  /** Arrow key step; Shift multiplies by 10. */
  step?: number;
  snap?: number;
  min?: number;
  max?: number;
}

/** Interactive editing of the reference lines that recolor bars. */
export interface WarBarChartThresholdLines {
  editable?: boolean;
  /** Arrow key step. Default 1. */
  step?: number;
  /** `true` snaps to the nearest data value, a number to that grid. */
  snap?: boolean | number;
}

export interface WarBarChartBand {
  id: string;
  axis?: 'value' | 'category';
  axisId?: string;
  from?: number;
  to?: number;
  fromCategory?: string;
  toCategory?: string;
  fill?: string;
  opacity?: number;
  label?: string;
  layer?: 'below' | 'above';
  offscreenIndicator?: boolean;
  tooltip?: string;
}

export interface WarBarChartValueAxisRef {
  id: string;
  /** Fixed lower end. Omit to fit the series bound to the axis. */
  min?: number;
  /** Fixed upper end. */
  max?: number;
  title?: string;
  /** Side of the plot. The first axis defaults to `start`, others to `end`. */
  position?: 'start' | 'end';
  /** `linear` (default), `log` or a registered scale name. */
  type?: string;
  /** Extra distance in px from the plot edge, before the axis. */
  offset?: number;
  /** Space in px between this axis and the previous one on its side. */
  gap?: number;
  /** False hides the axis but keeps its scale. */
  visible?: boolean;
  /** Axes of one group share the position of zero. */
  syncGroup?: string;
  /** Id of the axis whose ticks this one lines up with. */
  alignTo?: string;
  numberFormat?: string;
  currency?: string;
  prefix?: string;
  suffix?: string;
  /** Tints the labels like the series bound to the axis. */
  colorMatch?: boolean;
}

export interface WarBarChartStatLine {
  type: 'mean' | 'median' | 'percentile';
  p?: number;
  interpolation?: 'linear' | 'nearest' | 'lower' | 'higher';
  /** Series label or key; omitted uses every bar. */
  series?: string;
  /** `series` draws one line per series, `stack` uses the stack totals. */
  scope?: 'all' | 'series' | 'stack';
  inheritSeriesColor?: boolean;
  label?: string;
  /** False counts missing values as zero. Default true. */
  ignoreNulls?: boolean;
}

export interface WarBarChartStatBand {
  type: 'stddev';
  k?: number;
  population?: boolean;
  fill?: string;
  /** Outlines the bars outside the band. */
  highlightOutside?: boolean;
}

export interface WarBarChartAnchor {
  mode?: 'data' | 'pixel' | 'relative';
  category?: string;
  value?: number;
  seriesId?: string;
  x?: number;
  y?: number;
  origin?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface WarBarChartAnnotation {
  id: string;
  type: 'text' | 'rect' | 'ellipse' | 'line' | 'arrow' | 'callout';
  anchor?: WarBarChartAnchor;
  start?: WarBarChartAnchor;
  end?: WarBarChartAnchor;
  text?: string;
  offset?: { x?: number; y?: number };
  stroke?: string;
  fill?: string;
  arrowHead?: boolean;
  /** False hides the line from a callout to its point. */
  leader?: boolean;
  tooltip?: string;
  interactive?: boolean;
  draggable?: boolean;
  dragConstraint?: 'x' | 'y' | 'plot';
  /** Moves a data anchor to the nearest category and value. Default true. */
  reanchorOnDrop?: boolean;
}

export interface WarBarChartAnnotationMode {
  enabled?: boolean;
  defaultType?: 'text' | 'callout';
  allowDelete?: boolean;
}

export interface WarBarChartAnnotationOptions {
  collision?: {
    strategy?: 'none' | 'shift';
    padding?: number;
    avoidBars?: boolean;
  };
  a11y?: {
    annotationSummary?: boolean;
    summaryTemplate?: string;
    annotationNavigationKey?: string;
    includeInDataTable?: boolean;
  };
}

export interface WarBarChartAnnotationState {
  referenceLines: WarBarChartReferenceLine[];
  bands: WarBarChartBand[];
  annotations: WarBarChartAnnotation[];
}
