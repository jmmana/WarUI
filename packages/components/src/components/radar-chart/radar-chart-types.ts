import { type WarSparklineShape } from '../sparkline/sparkline-core.js';

export interface WarRadarChartIndicator {
  name: string;
  min?: number;
  max?: number;
  unit?: string;
  /** Lower is better: the minimum sits on the outer ring. */
  inverted?: boolean;
  scale?: 'linear' | 'log' | 'sqrt';
  /** Names of ordinal values, lowest first. */
  levels?: string[];
  target?: number;
  /** Consecutive axes of one group share a band outside the rings. */
  group?: string;
  /** Image drawn at the end of the axis. */
  icon?: string;
}

export interface WarRadarChartSeries {
  name: string;
  /** In indicator order, or by indicator name. */
  values: unknown[] | Record<string, unknown>;
  color?: string;
  dashed?: boolean;
  fill?: boolean;
  shape?: WarSparklineShape;
}

export interface WarRadarChartZone {
  from: number;
  to: number;
  color: string;
  label?: string;
}

export interface WarRadarChartScore {
  name: string;
  total: number;
  average: number;
  area: number;
}

export type WarRadarChartPreset = Record<string, unknown>;
