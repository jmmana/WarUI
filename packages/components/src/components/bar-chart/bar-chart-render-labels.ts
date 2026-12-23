// Value labels and missing-value labels.
import { nothing, svg } from 'lit';
import { layoutLabels, percentages, renderLabels, type LabelOptions, type PlacedLabel } from './bar-chart-labels.js';
import { type BarShape } from './bar-chart-layout.js';
import type { WarBarChartDataLabels, WarBarChartLabelStyle } from './bar-chart-types.js';
import { handleBarPress } from './bar-chart-bar-events.js';
import { isStacked, getDirection, formatValue, getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import { formatCategory, getTongue } from './bar-chart-series-text.js';
import { getUid } from './bar-chart-feature-load.js';
import { isSeriesHidden, createBarEvent } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Share of each bar in its stack, or in its series when not stacked. */
export function computeShares(chart: BarChartHost): Map<string, number> {
  const shares = new Map<string, number>();
  const groups = new Map<string, BarShape[]>();
  for (const shape of chart.shapes) {
    const id = isStacked(chart)
      ? `${shape.category}|${getSeriesList(chart)[shape.series]?.stack ?? ''}|${shape.value < 0}`
      : `${shape.series}`;
    groups.set(id, [...(groups.get(id) ?? []), shape]);
  }
  const decimals = chart.dataLabels?.percentDecimals;
  for (const group of groups.values())
    percentages(
      group.map((s) => s.value),
      decimals,
    ).forEach((share, i) => shares.set(group[i]!.id, share));
  return shares;
}

/** Chart options overridden by the series and then by the datum. */
export function getValueLabelOptions(chart: BarChartHost, shape: BarShape): | (Omit<WarBarChartDataLabels, 'style'> & { style?: WarBarChartLabelStyle })
  | undefined {
  const series = getSeriesList(chart)[shape.series]?.dataLabels;
  const own = (shape.datum as { dataLabels?: WarBarChartDataLabels } | null)
    ?.dataLabels;
  if (series === false) return undefined;
  const merged = [
    chart.dataLabels,
    series === true ? undefined : series,
    own,
  ].reduce<WarBarChartDataLabels | undefined>(
    (base, next) => {
      if (!next) return base;
      const fn = typeof next.style === 'function' ? next.style : undefined;
      const flat = typeof next.style === 'function' ? undefined : next.style;
      const baseFlat =
        typeof base?.style === 'function' ? undefined : base?.style;
      return {
        ...base,
        ...next,
        style: fn ?? { ...baseFlat, ...flat },
      };
    },
    chart.showValues || chart.dataLabels ? {} : undefined,
  );
  if (merged && typeof merged.style === 'function') {
    const own = merged.style(shape.datum, {
      value: shape.value,
      series: getSeriesLabel(chart, shape.series),
      category: formatCategory(chart, shape.category),
    });
    merged.style = own ?? {};
  }
  if (merged?.autoContrast !== undefined) {
    const flat = (merged.style ?? {}) as WarBarChartLabelStyle;
    merged.style =
      merged.autoContrast && !flat.color ? { ...flat, color: 'auto' } : flat;
  }
  return merged?.enabled === false
    ? undefined
    : (merged as
        | (Omit<WarBarChartDataLabels, 'style'> & {
            style?: WarBarChartLabelStyle;
          })
        | undefined);
}

/** Returns the label text of the chart. */
export function getLabelText(chart: BarChartHost, shape: BarShape, options: WarBarChartDataLabels, percent: number): string | string[] {
  const series = getSeriesLabel(chart, shape.series);
  if (options.template)
    return options.template({
      value: shape.value,
      category: formatCategory(chart, shape.category),
      series,
      datum: shape.datum,
      percent,
    });
  const custom = chart.valueLabelFormatter?.(shape.value, shape.datum, series);
  if (custom !== undefined) return custom;
  const value = options.format
    ? new Intl.NumberFormat(chart.locale || undefined, options.format).format(
        shape.value,
      )
    : formatValue(chart, shape.value);
  if (!options.valueType || options.valueType === 'value') return value;
  const share = Number.isNaN(percent)
    ? ''
    : new Intl.NumberFormat(getTongue(chart) || undefined, {
        style: 'percent',
        maximumFractionDigits: options.percentDecimals ?? 0,
      }).format(percent / 100);
  if (options.valueType === 'percent') return share;
  return share ? `${value} (${share})` : value;
}

/** Labels of missing values, standing on the baseline. */
export function renderNullLabels(chart: BarChartHost, base: number, bandStart: (i: number) => number, band: number) {
  const text = chart.dataLabels?.nullText;
  if (!text) return nothing;
  const horizontal = getDirection(chart) === 'horizontal';
  const count = getSeriesList(chart).length;
  return chart.rows.flatMap((row, i) =>
    row.values.map((value, s) => {
      if (value !== null || isSeriesHidden(chart, s)) return nothing;
      const at = bandStart(i) + (band * (s + 0.5)) / count;
      return svg`<text class="value-label null-label"
        x=${horizontal ? base + 4 : at} y=${horizontal ? at : base - 4}
        text-anchor=${horizontal ? 'start' : 'middle'}
        dominant-baseline=${horizontal ? 'middle' : 'auto'}>${text}</text>`;
    }),
  );
}

/** Draws the value labels of the chart. */
export function renderValueLabels(chart: BarChartHost, plot: { x: number; y: number; width: number; height: number }, reversed: boolean) {
  const placed = computeValueLabels(chart, plot, reversed);
  chart.placed = placed;
  const clip = `${getUid(chart)}-labels`;
  return svg`${
    chart.dataLabels?.clip
      ? svg`<clipPath id=${clip}><rect x=${plot.x} y=${plot.y}
          width=${plot.width} height=${plot.height}></rect></clipPath>`
      : nothing
  }<g aria-hidden="true" clip-path=${chart.dataLabels?.clip ? `url(#${clip})` : nothing}>${renderLabels(
    placed,
    {
      click: (shape) => chart.emit('label-click', createBarEvent(chart, shape)),
      hover: (shape) => {
        chart.hovered = shape.id;
        chart.emit('label-hover', createBarEvent(chart, shape));
      },
      emphasised: (shape) => chart.hovered === shape.id,
    },
  )}</g>`;
}

/** Computes the value labels of the chart. */
export function computeValueLabels(chart: BarChartHost, plot: { x: number; y: number; width: number; height: number }, reversed: boolean): PlacedLabel[] {
  const shares = computeShares(chart);
  let placed = layoutLabels(
    chart.shapes,
    (shape): LabelOptions | undefined => {
      const options = getValueLabelOptions(chart, shape);
      return (
        options && {
          ...options,
          horizontal: getDirection(chart) === 'horizontal',
          fallback: isStacked(chart) ? 'center' : 'outside',
          reversed,
          plot,
        }
      );
    },
    (shape) =>
      getLabelText(chart, shape,
        getValueLabelOptions(chart, shape)!,
        shares.get(shape.id) ?? NaN,
      ),
  );
  const max = chart.dataLabels?.maxLabels;
  if (max !== undefined) {
    const kept = new Set(
      [...placed]
        .sort((a, b) => Math.abs(b.shape.value) - Math.abs(a.shape.value))
        .slice(0, max),
    );
    placed = placed.filter((label) => kept.has(label));
  }
  return placed;
}

/** Pointer events of bars painted on a canvas. */
export function handlePaintedPick(chart: BarChartHost, event: MouseEvent, type: 'hover' | 'click'): boolean {
  if (chart.perf.mode === 'svg') return false;
  const box = (event.currentTarget as Element).getBoundingClientRect();
  const shape = chart.perf.hit(
    event.clientX - box.left,
    event.clientY - box.top,
  );
  if (type === 'click') {
    if (!shape) return false;
    handleBarPress(chart, shape, event);
  } else if (shape?.id !== chart.hovered && shape)
    chart.emit('bar-hover-start', createBarEvent(chart, shape));
  chart.hovered = shape?.id;
  return true;
}
