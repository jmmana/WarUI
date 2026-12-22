// Frame size, value axis and series layout of one render.
import { rowTotal } from './bar-chart-data.js';
import { physicalSide } from './bar-chart-i18n.js';
import { axisGroups, labelOptions, planAxis, responsiveAxis } from './bar-chart-axis.js';
import type { WarBarChartValueAxis } from './bar-chart-types.js';
import { resolveLayout, applyShapes, syncDomain } from './bar-chart-view-geometry.js';
import { resolveMarks, resolveDrawnBars, resolveCombo } from './bar-chart-view-marks.js';
import { isStacked, getDirection, formatValue, getSeriesList } from './bar-chart-series-style.js';
import { formatCategory, isMirrored } from './bar-chart-series-text.js';
import { getBoxHeight } from './bar-chart-data-window.js';
import { emitRoleWarning } from './bar-chart-config-checks.js';
import { getComboConfig } from './bar-chart-feature-load.js';
import { isSeriesHidden, getLegendOptions } from './bar-chart-selection.js';
import type { BarChartView } from './bar-chart-view-types.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Resolves the frame of the chart. */
export function resolveFrame(chart: BarChartHost) {
  const side = chart.legend ? getLegendOptions(chart).position : undefined;
  const beside = side === 'left' || side === 'right' ? 140 : 0;
  const bar = typeof chart.toolbar === 'object' ? chart.toolbar : undefined;
  const rail =
    chart.toolbar &&
    !bar?.overlay &&
    ['left', 'right'].includes(
      physicalSide(bar?.position, isMirrored(chart)) ?? '',
    )
      ? 48
      : 0;
  const measured =
    chart.measured || chart.responsive?.initialSize?.width || 600;
  const width = chart.width || Math.max(80, measured - beside - rail);
  const height = getBoxHeight(chart);
  const categoryAxis = labelOptions(
    responsiveAxis(chart.categoryAxis ?? {}, width),
  );
  return { rail, width, height, categoryAxis };
}

/** Resolves the value axis of the chart. */
export function resolveValueAxis(chart: BarChartHost): WarBarChartValueAxis {
  let valueAxis = chart.valueAxis ?? {};
  if (chart.zoomer.enabled && chart.zoom?.autoFitValue === false) {
    const all = chart.allRows.flatMap((row) =>
      isStacked(chart)
        ? [row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0)]
        : row.values.map((v) => v ?? 0),
    );
    valueAxis = {
      min: Math.min(chart.baseline, ...all),
      max: Math.max(chart.baseline, ...all),
      ...valueAxis,
    };
  }
  const peak = Math.max(
    0,
    ...chart.rows.map((row) =>
      isStacked(chart)
        ? rowTotal(row)
        : Math.max(0, ...row.values.map((v) => v ?? 0)),
    ),
  );
  const top = chart.live.domainMax(peak);
  if (top !== undefined) valueAxis = { max: top, ...valueAxis };
  if (chart.editor.expand) valueAxis = { ...valueAxis, ...chart.editor.expand };
  if (valueAxis.domain && !chart.domainOverride)
    valueAxis = {
      ...valueAxis,
      min: valueAxis.domain[0],
      max: valueAxis.domain[1],
    };
  if (chart.domainOverride)
    valueAxis = {
      ...valueAxis,
      min: chart.domainOverride[0],
      max: chart.domainOverride[1],
      nice: false,
    };
  return valueAxis;
}

/** Resolves the view of the chart. */
export function resolveView(chart: BarChartHost, view: BarChartView): void {
  resolveDirection(chart, view);
  resolveLabels(chart, view);
  resolveSeriesAxes(chart, view);
  resolveLayout(chart, view);
  applyShapes(chart, view);
  syncDomain(chart, view);
  resolveMarks(chart, view);
  resolveDrawnBars(chart, view);
  resolveCombo(chart, view);
}

/** Resolves the direction of the chart. */
export function resolveDirection(chart: BarChartHost, view: BarChartView): void {
  const { categoryAxis } = view;
  let { valueAxis } = view;
  if (chart.adapt?.hides('valueTitle'))
    valueAxis = { ...valueAxis, title: undefined };
  const horizontal = getDirection(chart) === 'horizontal';
  const combo = getComboConfig(chart);
  const sums = combo ? chart.rows.map(rowTotal) : [];
  let hasSecondRoom = false;
  if (combo && chart.overlays) {
    valueAxis = {
      ...chart.overlays.extent(combo, chart.rows, sums, isStacked(chart)),
      ...valueAxis,
    };
    hasSecondRoom = chart.overlays.hasSecondary(combo) && !horizontal;
  }
  let categoryOptions = chart.adapt?.hides('categoryTitle')
    ? { ...categoryAxis, title: undefined }
    : categoryAxis;
  if (chart.valueAxisReversed)
    valueAxis = { ...valueAxis, reverse: !valueAxis.reverse };
  const rtl = isMirrored(chart);
  if (rtl && horizontal)
    valueAxis = { ...valueAxis, reverse: !valueAxis.reverse };
  else if (rtl) {
    valueAxis = { position: 'end', ...valueAxis };
    categoryOptions = {
      ...categoryOptions,
      reverse: !categoryAxis.reverse,
    };
  }
  Object.assign(view, { valueAxis, categoryOptions, horizontal, combo, sums, hasSecondRoom, rtl });
}

/** Resolves the labels of the chart. */
export function resolveLabels(chart: BarChartHost, view: BarChartView): void {
  const { categoryAxis, categoryOptions, horizontal, width, rtl } = view;
  let { valueAxis } = view;
  const tickText = (value: number) =>
    `${valueAxis.prefix ?? ''}${chart.valueTickFormatter?.(value) ?? formatValue(chart, value)}${valueAxis.suffix ?? ''}`;
  const shown = getSeriesList(chart)
    .map((_, i) => i)
    .filter((i) => !isSeriesHidden(chart, i));
  const visible = shown.map((i) => getSeriesList(chart)[i]!);
  const texts = chart.rows.map((_, i) => formatCategory(chart, i));
  const labelEnd = categoryAxis.position
    ? categoryAxis.position === (horizontal ? 'right' : 'top')
    : rtl && horizontal;
  const levels = categoryAxis.levels ?? [];
  const groups = levels.length ? axisGroups(chart.rows, levels) : [];
  const levelRoom =
    levels.filter((l) => l.visible !== false).length * (horizontal ? 70 : 20);
  const plan = planAxis(
    texts,
    categoryOptions,
    (width - 56) / Math.max(1, chart.rows.length),
    horizontal,
  );
  const totals =
    Boolean(chart.stackTotals || chart.stackLabels) && isStacked(chart);
  // Totals need headroom above the tallest stack.
  if (totals && valueAxis.padding === undefined)
    valueAxis = { ...valueAxis, padding: 0.08 };
  Object.assign(view, { valueAxis, tickText, shown, visible, texts, labelEnd, levels, groups, levelRoom, plan, totals });
}

/** Resolves the series axes of the chart. */
export function resolveSeriesAxes(chart: BarChartHost, view: BarChartView): void {
  const { visible } = view;
  const axisIds = (chart.valueAxes ?? []).map((a) => a.id);
  const axisIndex = visible.map((s) => {
    const id = s.valueAxisId;
    return id === undefined ? -1 : axisIds.indexOf(id);
  });
  for (const s of visible) {
    if (s.layoutRole !== 'overlay') continue;
    const name = s.label ?? (typeof s.key === 'string' ? s.key : 'series');
    if (s.stack === undefined)
      emitRoleWarning(chart, name, 'an overlay needs `stack` to name its target');
    else if (
      !visible.some(
        (o) => o !== s && o.stack === s.stack && o.layoutRole !== 'overlay',
      )
    )
      emitRoleWarning(chart, name,
        `no stacked series in group "${s.stack}" to overlay`,
      );
  }
  Object.assign(view, { axisIndex });
}
