import type { WarChartMark } from '../chart-kit/chart-types.js';

export type WarPieChartType =
  'pie' | 'donut' | 'semi' | 'rose' | 'sunburst' | 'rings';

export type WarPieChartLabels = 'none' | 'inside' | 'outside';

export type WarPieChartLabelContent =
  'label' | 'value' | 'percent' | 'label-percent' | 'label-value' | 'rank';

export interface WarPieChartSeries {
  name: string;
  data: unknown[];
}

export interface WarPieChartSliceContext {
  cx: number;
  cy: number;
  inner: number;
  outer: number;
  from: number;
  to: number;
  mark: WarChartMark;
}

export interface Slice {
  mark: WarChartMark;
  from: number;
  to: number;
  inner: number;
  outer: number;
}
