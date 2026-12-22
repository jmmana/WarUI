// Values passed between the parts of one render.
import { type ExitType } from './bar-chart-motion.js';
import { planTicks } from './bar-chart-ticks.js';
import { degradeTier } from './bar-chart-animation.js';
import { axisGroups, labelOptions, planAxis } from './bar-chart-axis.js';
import { PerfController } from './bar-chart-perf.js';
import { visibleLabels } from './bar-chart-perf-rules.js';
import type { ComboController } from './bar-chart-combo.js';
import { barLayout, type BarShape } from './bar-chart-layout.js';
import type { WarBarChartValueAxis } from './bar-chart-types.js';
import { getSeriesList } from './bar-chart-series-style.js';
import { getComboConfig } from './bar-chart-feature-load.js';

/** The exit animation settings of one update. */
export interface ExitMotionPlan {
  exit: ExitType | undefined;
  slide: boolean;
  through: boolean;
  horizontal: boolean;
  dur: number;
}

export type TooltipFormat = (value: number, series?: number) => string;

/** Values computed by one render and shared by the parts of the drawing. */
export interface BarChartView {
  rail: number;
  width: number;
  height: number;
  categoryAxis: ReturnType<typeof labelOptions>;
  categoryOptions: ReturnType<typeof labelOptions>;
  valueAxis: WarBarChartValueAxis;
  horizontal: boolean;
  combo: ReturnType<typeof getComboConfig>;
  sums: number[];
  hasSecondRoom: boolean;
  rtl: boolean;
  tickText: (value: number) => string;
  shown: number[];
  visible: ReturnType<typeof getSeriesList>;
  texts: string[];
  labelEnd: boolean;
  levels: NonNullable<ReturnType<typeof labelOptions>['levels']>;
  groups: ReturnType<typeof axisGroups>;
  levelRoom: number;
  plan: ReturnType<typeof planAxis>;
  totals: boolean;
  axisIndex: number[];
  layout: ReturnType<typeof barLayout>;
  values: number[];
  tier: ReturnType<typeof degradeTier>;
  plot: ReturnType<typeof barLayout>['plot'];
  ticks: ReturnType<typeof barLayout>['ticks'];
  scale: ReturnType<typeof barLayout>['scale'];
  band: number;
  bandStart: ReturnType<typeof barLayout>['bandStart'];
  breaks: ReturnType<typeof barLayout>['breaks'];
  base: number;
  valueSide: boolean;
  minor: number[];
  every: number;
  current: string | undefined;
  hoveredShape: BarShape | undefined;
  mode: ReturnType<PerfController['select']>;
  tickPlan: ReturnType<typeof planTicks>;
  drawn: BarShape[];
  jump: boolean;
  still: boolean;
  labelled: ReturnType<typeof visibleLabels> | undefined;
  frame: Parameters<ComboController['render']>[1] | undefined;
  overlay: (layer: 'below' | 'above') => unknown;
}

export type BarLayoutOptions = Parameters<typeof barLayout>[0];

export type SeriesSpecKey =
  | 'data'
  | 'keys'
  | 'stacks'
  | 'overlays'
  | 'widthRatios'
  | 'lowKeys'
  | 'valueAxes'
  | 'axisIndex'
  | 'syncZero'
  | 'alignTicks'
  | 'stackOrder'
  | 'diverge'
  | 'waterfall';
