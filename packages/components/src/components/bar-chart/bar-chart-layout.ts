/** Pure geometry of `war-bar-chart`: scales, ticks and bar rectangles. */
import { breakTicks } from './bar-chart-breaks.js';
import { computeValueDomains } from './bar-chart-layout-domain.js';
import {
  createBandPlacer,
  createBarShapes,
  createStackTotals,
} from './bar-chart-layout-place.js';
import { computePlotRoom } from './bar-chart-layout-room.js';
import { createValueScales } from './bar-chart-layout-scale.js';
import { getPath } from './bar-chart-layout-shape.js';
import type { Accessor, BarShape } from './bar-chart-layout-shape.js';
import { computeLayoutSpans } from './bar-chart-layout-spans.js';
import type { WarBarChartValueAxisRef } from './bar-chart-annotation-types.js';
import type {
  WarBarChartCategoryAxis,
  WarBarChartPadding,
  WarBarChartValueAxis,
} from './bar-chart-types.js';

export {
  computeTicks as niceTicks,
  computeValueTicks as valueTicks,
} from './bar-chart-layout-ticks.js';
export { getPath as readPath };
export type { BarShape };

/** Everything `barLayout` needs to place the bars. */
export interface BarLayoutInput {
  data: readonly unknown[];
  keys: readonly Accessor[];
  /** Accessor of the start of a range bar, per series. */
  lowKeys?: readonly (Accessor | undefined)[];
  /** Stack name per series; `undefined` places the series side by side. */
  stacks: readonly (string | undefined)[];
  stackOrder?: 'none' | 'reverse' | 'ascending' | 'descending';
  /** Stack a series overlays: it takes that stack's slot and adds nothing to its totals. */
  overlays?: readonly (string | undefined)[];
  /** Share of the slot a series fills, centred on it. */
  widthRatios?: readonly (number | undefined)[];
  horizontal: boolean;
  /** Category labels of horizontal bars sit on the right. */
  categoryEnd?: boolean;
  /** Labels of vertical bars sit above the plot. */
  categoryTop?: boolean;
  /** Height of the labels of vertical bars. */
  categoryRoom?: number;
  /** Extra room for the labels of parent levels. */
  levelRoom?: number;
  width: number;
  height: number;
  ratio: number;
  tickCount: number;
  labelLength: (ticks: number[]) => number;
  categoryAxis?: WarBarChartCategoryAxis;
  valueAxis?: WarBarChartValueAxis;
  padding?: number | WarBarChartPadding;
  gapRatio?: number;
  outerRatio?: number;
  barPadding?: number;
  overlap?: number;
  barWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  baseline?: number;
  minLength?: number;
  collapse?: boolean;
  /** Floats each bar from the running total of the first series. */
  /** Centres stacks: `negative` series extend one way, `positive` the other. */
  diverge?: {
    sides: ('negative' | 'neutral' | 'positive' | undefined)[];
    neutralSplit: boolean;
  };
  waterfall?: (datum: unknown) => 'delta' | 'subtotal' | 'total';
  /** Extra value axes that series can be bound to. */
  valueAxes?: WarBarChartValueAxisRef[];
  /** Index into `valueAxes` per series; -1 is the primary axis. */
  axisIndex?: number[];
  /** Axes of one group share the position of zero. */
  syncZero?: boolean;
  /** Secondary ticks line up with the primary ticks. */
  alignTicks?: boolean;
}

/** Computes the scales, ticks and rectangles of a bar chart. */
export function computeLayout(input: BarLayoutInput) {
  const acc = computeLayoutSpans(input);
  const domains = computeValueDomains(input, acc);
  const { plot, placedAxes, primarySide } = computePlotRoom(input, domains);
  const { scale, axes, scaleFor, axisBreaks } = createValueScales(
    input,
    domains,
    plot,
    placedAxes,
  );
  const { band, bandStart, place } = createBandPlacer(input, acc, plot);
  const shapes = createBarShapes(input, acc, scaleFor, place);
  const stackTotals = createStackTotals(acc, place, scale);
  return {
    shapes,
    ticks: axisBreaks.length
      ? breakTicks(domains.ticks, axisBreaks)
      : domains.ticks,
    breaks: axisBreaks,
    axes,
    primarySide,
    warnings: domains.warnings,
    scale,
    plot,
    band,
    bandStart,
    stackTotals,
    low: domains.low,
    high: domains.high,
  };
}

export { computeLayout as barLayout };
