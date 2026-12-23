// Bar geometry and value domain of one render.
import { clamp01 } from './bar-chart-warnings.js';
import type { Encoded } from './bar-chart-conditional.js';
import { getChartPart } from './bar-chart-feature-gate.js';
import { degradeTier } from './bar-chart-animation.js';
import { planAxis } from './bar-chart-axis.js';
import { waterfallRole } from './bar-chart-waterfall.js';
import { barLayout, readPath, type BarShape } from './bar-chart-layout.js';
import type { WarBarChartRow } from './bar-chart-types.js';
import { isStacked, isForcedColors } from './bar-chart-series-style.js';
import { getMemoEncoding } from './bar-chart-hosts-drill.js';
import type { BarChartView, BarLayoutOptions, SeriesSpecKey } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Returns the series spec of the chart. */
export function getSeriesSpec(chart: BarChartHost, view: BarChartView): Pick<BarLayoutOptions, SeriesSpecKey> {
  const { shown, visible, axisIndex } = view;
  return {
      data: chart.rows,
      keys: shown.map(
        (i) => (row: unknown) => (row as WarBarChartRow).values[i],
      ),
      stacks: visible.map((s) =>
        s.layoutRole === 'overlay'
          ? (s.stack ?? '')
          : s.layoutRole === 'grouped'
            ? undefined
            : isStacked(chart) || s.layoutRole === 'stacked'
              ? (s.stack ?? '')
              : undefined,
      ),
      overlays: visible.map((s) =>
        s.layoutRole === 'overlay' ? (s.stack ?? '') : undefined,
      ),
      widthRatios: visible.map((s) => s.widthRatio),
      lowKeys: visible.map((s) =>
        s.lowKey === undefined
          ? undefined
          : (row: unknown) =>
              readPath((row as WarBarChartRow).datum, s.lowKey!),
      ),
      valueAxes: chart.valueAxes,
      axisIndex,
      syncZero: chart.syncZero,
      alignTicks: chart.alignTicks,
      stackOrder: chart.stackOrder,
      diverge:
        chart.stackOffset === 'centered' && isStacked(chart)
          ? {
              sides: visible.map((s) => s.divergeSide),
              neutralSplit: chart.neutralSplit,
            }
          : undefined,
      waterfall:
        chart.layout === 'waterfall'
          ? (datum) => waterfallRole(datum, chart.waterfall ?? {})
          : undefined,
  };
}

/** Computes the geometry of the chart. */
export function computeGeometry(chart: BarChartHost, view: BarChartView) {
  const { categoryOptions, labelEnd, horizontal, plan, levelRoom, valueAxis, hasSecondRoom, width, height, tickText } = view;
  return barLayout({
    ...getSeriesSpec(chart, view),
      categoryAxis: categoryOptions,
      categoryEnd: labelEnd && horizontal,
      categoryTop: labelEnd && !horizontal,
      categoryRoom: plan.height,
      levelRoom,
      valueAxis,
      padding: hasSecondRoom ? { right: 48 } : chart.padding,
      gapRatio: chart.categoryGapRatio,
      outerRatio: chart.outerPaddingRatio,
      barPadding: clamp01(chart.barPadding),
      overlap: chart.layout === 'overlapped' ? (chart.barOverlap ?? 0.5) : 0,
      barWidth: chart.barWidth,
      minWidth: chart.barMinWidth,
      maxWidth: chart.barMaxWidth,
      baseline: chart.baseline,
      minLength: chart.minBarLength,
      collapse: chart.collapseEmptySlots || chart.fillMissing === 'collapse',
      horizontal,
      width,
      height,
      ratio: chart.barRatio,
      tickCount: chart.responsive?.autoTicks
        ? Math.max(2, Math.floor((horizontal ? width : height) / 60))
        : chart.tickCount,
      labelLength: (ticks) =>
        Math.max(
          0,
          ...(horizontal
            ? plan.lines.flat().map((line) => line.length)
            : ticks.map((t) => tickText(t).length)),
        ),
  });
}

/** Resolves the layout of the chart. */
export function resolveLayout(chart: BarChartHost, view: BarChartView): void {
  const { texts, categoryOptions, horizontal } = view;
  let layout = computeGeometry(chart, view);
  const domainMode = chart.valueAxis?.domainMode;
  const held = chart.domainHeld;
  if (domainMode && domainMode !== 'auto' && held && !chart.domainOverride) {
    const next: [number, number] =
      domainMode === 'locked'
        ? held
        : [Math.min(held[0], layout.low), Math.max(held[1], layout.high)];
    if (next[0] !== layout.low || next[1] !== layout.high) {
      view.valueAxis = {
        ...view.valueAxis,
        min: next[0],
        max: next[1],
        nice: false,
      };
      layout = computeGeometry(chart, view);
    }
  }
  chart.domainHeld = [layout.low, layout.high];
  if (!horizontal) {
    const height = view.plan.height;
    view.plan = planAxis(texts, categoryOptions, layout.band, horizontal);
    if (view.plan.height !== height) layout = computeGeometry(chart, view);
  }
  const { plan } = view;
  for (const name of chart.responsive?.pinnedLabels ?? []) {
    const at = chart.rows.findIndex((row) => row.category === name);
    if (at >= 0) plan.hidden.delete(at);
  }
  chart.labelLayout = {
    strategy: plan.strategy ?? '',
    hidden: [...plan.hidden],
  };
  Object.assign(view, { layout });
}

/** Returns the snapped shape of the chart. */
export function getSnappedShape(chart: BarChartHost, shape: BarShape): BarShape {
  if (!chart.pixelSnap) return shape;
  const r = chart.effectivePixelRatio;
  const edge = (v: number) => Math.round(v * r) / r;
  const x = edge(shape.x);
  const y = edge(shape.y);
  return {
    ...shape,
    x,
    y,
    width: edge(shape.x + shape.width) - x,
    height: edge(shape.y + shape.height) - y,
  };
}

/** Applies the shapes of the chart. */
export function applyShapes(chart: BarChartHost, view: BarChartView): void {
  const { layout, shown } = view;
  chart.shapes = layout.shapes
    .map((shape) => getSnappedShape(chart, shape))
    .map((shape) => ({
    ...shape,
    series: shown[shape.series]!,
    id: `${shape.category}-${shown[shape.series]!}`,
    datum: chart.rows[shape.category]!.datum,
  }));
  const encodeStart = performance.now();
  const rules = getChartPart<typeof import('./features/encoding.js')>(chart, 'encoding');
  chart.styles_ = chart.encoding && rules
    ? rules.encodeBars(
        chart.shapes,
        getMemoEncoding(chart, chart.encoding),
        isStacked(chart),
      )
    : new Map<string, Encoded>();
  chart.stats.bars = chart.shapes.length;
  chart.stats.styleTimeMs = chart.encoding
    ? performance.now() - encodeStart
    : 0;
  const strategy = chart.forcedColors?.strategy ?? 'both';
  const forced = isForcedColors(chart) && strategy !== 'system';
  if (chart.encoding?.patterns || (forced && strategy !== 'outline'))
    rules?.classPatterns(chart.styles_);
  if (forced && strategy !== 'patterns')
    for (const style of chart.styles_.values())
      if (style.label) style.outline = true;
  chart.toggleAttribute('data-paginate', Boolean(chart.print?.paginate));
  chart.toggleAttribute('data-forced-colors', isForcedColors(chart));
  const tier = degradeTier(
    chart.shapes.length,
    (chart.animation || undefined)?.threshold,
  );
  const values = chart.shapes.map((shape) => shape.value);
  const { plot, ticks, scale, band, bandStart, breaks } = layout;
  chart.plotBox = plot;
  chart.scaleOf = scale;
  Object.assign(view, { values, tier, plot, ticks, scale, band, bandStart, breaks });
}

/** Syncs the domain of the chart. */
export function syncDomain(chart: BarChartHost, view: BarChartView): void {
  const { layout, ticks, scale, horizontal, breaks } = view;
  const domainNow: [number, number] = [layout.low, layout.high];
  const domainKey = JSON.stringify(domainNow);
  if (domainKey !== chart.domainReported) {
    const first = chart.domainReported === '';
    chart.domainReported = domainKey;
    const previous = chart.domainNow;
    const reason = chart.domainReason;
    chart.domainReason = 'data';
    chart.domainNow = domainNow;
    chart.domainTicks = [...ticks];
    const axisOpt = chart.animation ? chart.animation.axis : undefined;
    const ms =
      axisOpt?.enabled === false
        ? 0
        : (axisOpt?.duration ?? chart.valueAxis?.transitionDuration ?? 0);
    const simple = !chart.valueAxis?.type || chart.valueAxis.type === 'linear';
    chart.domainAnim =
      !first && ms > 0 && simple && !breaks.length
        ? {
            ms,
            ratio:
              (domainNow[1] - domainNow[0]) / (previous[1] - previous[0]),
            origin: scale(Math.max(domainNow[0], Math.min(0, domainNow[1]))),
            horizontal,
          }
        : undefined;
    if (!first)
      queueMicrotask(() =>
        chart.emit('value-domain-change', {
          axisId: 'value',
          previous,
          next: domainNow,
          reason,
        }),
      );
  }
}
