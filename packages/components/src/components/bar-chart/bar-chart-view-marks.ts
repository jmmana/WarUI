// Axis marks, drawn bars and overlays of one render.
import { planTicks } from './bar-chart-ticks.js';
import { type Geometry } from './bar-chart-annotations.js';
import { visibleLabels } from './bar-chart-perf-rules.js';
import { isStacked, formatValue, getSeriesList, getSeriesLabel, getSeriesColor } from './bar-chart-series-style.js';
import { getRawCategory } from './bar-chart-series-text.js';
import { getFocusedShape } from './bar-chart-motion-apply.js';
import { getZoomOptions } from './bar-chart-hosts-view.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Resolves the marks of the chart. */
export function resolveMarks(chart: BarChartHost, view: BarChartView): void {
  const { layout, scale, horizontal, valueAxis, categoryAxis, ticks } = view;
  chart.notes.geometry = {
    ...layout,
    horizontal,
    categories: chart.rows.map((_, i) => getRawCategory(chart, i)),
    shapes: chart.shapes,
    rows: chart.rows.map((row) => row.values),
    seriesNames: getSeriesList(chart).map((_, i) => getSeriesLabel(chart, i)),
    seriesColors: getSeriesList(chart).map((_, i) => getSeriesColor(chart, i)),
    stacked: isStacked(chart),
  } satisfies Geometry;
  chart.layoutIssues = layout.warnings;
  const base = scale(Math.max(layout.low, chart.baseline));
  const valueSide = valueAxis.position === 'end';
  const minor = valueAxis.minorTicks
    ? ticks
        .slice(1)
        .flatMap((tick, i) =>
          Array.from(
            { length: valueAxis.minorTicks! },
            (_, m) =>
              ticks[i]! +
              ((tick - ticks[i]!) * (m + 1)) / (valueAxis.minorTicks! + 1),
          ),
        )
    : [];
  const every = (categoryAxis.interval ?? 0) + 1;
  const current = chart.shapes.some((s) => s.id === chart.active)
    ? chart.active
    : chart.shapes[0]?.id;
  const hoveredShape = chart.shapes.find((s) => s.id === chart.hovered);
  Object.assign(view, { base, valueSide, minor, every, current, hoveredShape });
}

/** Resolves the drawn bars of the chart. */
export function resolveDrawnBars(chart: BarChartHost, view: BarChartView): void {
  const { ticks, scale, tickText, horizontal, hoveredShape } = view;
  const mode = chart.perf.select(chart.shapes.length);
  const tickPlan = chart.valueAxis?.labelOverlap
    ? planTicks(
        ticks.map((t) => scale(t)),
        ticks.map((t) => tickText(t)),
        {
          strategy: chart.valueAxis.labelOverlap,
          rotation: chart.valueAxis.labelRotation,
          keepEnds: chart.valueAxis.keepEndLabels,
          horizontalAxis: horizontal,
        },
      )
    : {
        hidden: new Set<number>(),
        rotation: 0,
        texts: ticks.map((t) => tickText(t)),
      };
  const drawn =
    mode === 'svg'
      ? [...chart.shapes.slice(0, chart.perf.limit(chart.shapes.length))]
      : [];
  if (drawn.length) {
    const z = new Map(
      getSeriesList(chart).map((item, i) => [i, item.zIndex ?? 0]),
    );
    const raised = chart.raiseOnHover
      ? (hoveredShape ?? getFocusedShape(chart))?.series
      : undefined;
    if (raised !== chart.raisedSeries) {
      chart.raisedSeries = raised;
      if (raised !== undefined)
        queueMicrotask(() =>
          chart.emit('series-raise', { series: getSeriesLabel(chart, raised) }),
        );
    }
    const rank = (shape: (typeof drawn)[number]) =>
      shape.series === raised
        ? Number.MAX_SAFE_INTEGER
        : (z.get(shape.series) ?? 0);
    // Array.sort is stable: equal zIndex keeps declaration order.
    if (chart.raiseOnHover || [...z.values()].some(Boolean))
      drawn.sort((a, b) => rank(a) - rank(b));
  }
  Object.assign(view, { mode, tickPlan, drawn });
}

/** Resolves the combo of the chart. */
export function resolveCombo(chart: BarChartHost, view: BarChartView): void {
  const { horizontal, bandStart, band, plan, combo, sums, plot, scale, ticks } = view;
  const jump = getZoomOptions(chart)?.snapAnimation === false && chart.zoomJump;
  const still =
    chart.noAnimation || jump || chart.perf.still(chart.shapes.length);
  const collision = chart.pipeline?.labelCollision;
  const labelled = collision
    ? visibleLabels(
        chart.rows.map((_, i) => ({
          name: getRawCategory(chart, i),
          at: bandStart(i) + band / 2,
          size: horizontal ? 14 : plan.lines[i]![0]!.length * 7,
        })),
        collision.minGap,
        collision.priority,
      )
    : undefined;

  const frame = combo && {
    rows: chart.rows,
    totals: sums,
    horizontal,
    plot,
    band,
    bandStart,
    scale,
    ticks,
    percent: chart.layout === 'percent',
    format: (value: number) => formatValue(chart, value),
  };
  const overlay = (layer: 'below' | 'above') =>
    combo && chart.overlays?.render(combo, frame!, layer);

  Object.assign(view, { jump, still, labelled, frame, overlay });
}
