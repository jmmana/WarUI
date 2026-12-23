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

export interface WarLineChartYAxis {
  min?: number;
  max?: number;
  includeZero?: boolean;
  tickCount?: number;
  labels?: LabelOptions;
  grid?: WarLineChartGrid;
}

export interface WarLineChartXAxis {
  categoryOrder?: 'data' | 'asc' | 'desc' | string[];
  /** `between` centres each point in its slot; `edge` puts the first point at the left edge and the last at the right. */
  placement?: 'between' | 'edge';
  labels?: {
    formatter?: (category: string, index: number) => unknown;
    /** Degrees; negative leans left, so the end of the label sits at its tick. */
    rotation?: number;
  };
  grid?: WarLineChartGrid;
}

export interface WarLineChartTooltip {
  mode?: 'shared' | 'none';
  valueFormatter?: (
    value: number,
    point: LinePoint,
    series: ResolvedSeries,
  ) => unknown;
  xFormatter?: (category: string, point: LinePoint | undefined) => unknown;
  /** Shown for a missing value; defaults to a dash. */
  placeholder?: string;
}

export interface WarLineChartAccessibility {
  enabled?: boolean;
  label?: string;
  labelledBy?: string;
  role?: string;
  keyboard?: { enabled?: boolean };
  /** Give each series without a dash its own pattern, so colour is not the only cue. */
  autoDashPatterns?: boolean;
}

export interface WarLineChartAxis {
  id: string;
  type: 'linear' | 'category';
  getDomain(): [number, number] | string[];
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
