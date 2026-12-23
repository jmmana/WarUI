import type { WarSparklinePoint, WarSparklineShape, WarSparklineType } from './sparkline-core.js';

export type WarSparklineTheme = 'auto' | 'light' | 'dark' | 'high-contrast';

export type WarSparklineSymbolSet = 'arrows' | 'line' | 'sign';

export interface WarSparklineSeries {
  name?: string;
  data: unknown;
  type?: WarSparklineType;
  color?: string;
  dash?: string;
  shape?: WarSparklineShape;
  hidden?: boolean;
  /** Set to `false` to leave the series out of the shared tooltip. */
  tooltip?: boolean;
}

export interface WarSparklineMarker {
  index?: number;
  value?: number;
  when?: (point: WarSparklinePoint) => boolean;
  shape?: WarSparklineShape;
  color?: string;
  size?: number;
}

export interface WarSparklineThreshold {
  value: number;
  color?: string;
  dash?: string;
  label?: string;
}

export interface WarSparklineVerticalMarker {
  x?: number;
  index?: number;
  color?: string;
  dash?: string;
  /** Share of the height where the line starts and ends, from 0 (top) to 1. */
  from?: number;
  to?: number;
}

export interface WarSparklineBand {
  from: number;
  to: number;
  color?: string;
  label?: string;
}

export interface WarSparklineRule {
  /** Match values above, below or equal. */
  above?: number;
  below?: number;
  equals?: number;
  index?: number;
  position?: 'min' | 'max' | 'first' | 'last';
  color?: string;
  shape?: WarSparklineShape;
  size?: number;
  /** Stop evaluating later rules for a matching point. */
  stop?: boolean;
}

export interface WarSparklinePointDetail {
  index: number;
  value: number | null;
  x: number;
  label: string;
  series: string;
  seriesIndex: number;
}

export interface WarSparklineActiveDetail {
  index: number;
  point: WarSparklinePointDetail | null;
  /** How the point became active. */
  source: 'pointer' | 'keyboard' | 'touch' | 'group' | 'api';
}

export interface WarSparklineErrorDetail {
  cause: 'empty' | 'short' | 'invalid' | 'source';
  message: string;
}

export interface WarSparklineThemeDetail {
  theme: WarSparklineTheme;
  resolved: 'light' | 'dark' | 'high-contrast';
}

export interface WarSparklineProgressDetail {
  done: number;
  total: number;
}

export interface WarSparklineThemeFile {
  version: 1;
  tokens: Record<string, string>;
}

export type WarSparklineFormatter = (point: WarSparklinePointDetail) => string;

export interface WarSparklineMetrics {
  /** Milliseconds of the last data, geometry and render steps. */
  data: number;
  geometry: number;
  render: number;
  renders: number;
  points: number;
  drawn: number;
}

export type WarSparklineSource =
  | ((
      push: (value: unknown) => void,
      fail: (error: unknown) => void,
    ) => () => void)
  | { subscribe: (observer: unknown) => unknown }
  | AsyncIterable<unknown>;

export interface Shape {
  part: string;
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: string;
  /** Data index, for state attributes and test hooks. */
  index?: number;
}

export interface Series {
  name: string;
  type: WarSparklineType;
  color: string;
  dash: string;
  shape?: WarSparklineShape;
  tooltip: boolean;
  /** Windowed data before downsampling. */
  all: WarSparklinePoint[];
  points: WarSparklinePoint[];
}

export interface Scene {
  shapes: Shape[];
  /** Pixel position of every drawn point of every series. */
  positions: Map<number, { x: number; y: number }>[];
}
