// Series and encoding legends.
import { renderLegend } from './bar-chart-legend.js';
import { type BarShape } from './bar-chart-layout.js';
import { formatValue, getSeriesList, getSeriesLabel, getSeriesColor } from './bar-chart-series-style.js';
import { getComboConfig } from './bar-chart-feature-load.js';
import { isSeriesHidden, getLegendOptions, handleLegendSelect } from './bar-chart-selection.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Draws the series legend of the chart. */
export function renderSeriesLegend(chart: BarChartHost) {
  const options = getLegendOptions(chart);
  const hovered = chart.shapes.find((s) => s.id === chart.hovered);
  const bars = getSeriesList(chart).length;
  const lines = getOverlayEntries(chart, bars);
  return renderLegend(
    [
      ...getSeriesList(chart).map((item, index) => ({
        value: getLegendValue(chart, index, hovered),
        active: options.linkPlotHover && hovered?.series === index,
        index,
        label: getSeriesLabel(chart, index),
        color: getSeriesColor(chart, index),
        group: item.legendGroup,
        hidden: isSeriesHidden(chart, index),
      })),
      ...lines,
    ],
    options,
    {
      page: chart.legendPage,
      setPage: (page) => (chart.legendPage = page),
      select: (index) => {
        if (index < bars) return handleLegendSelect(chart, index);
        chart.overlays!.toggle(lines[index - bars]!.label);
        chart.requestUpdate();
      },
      highlight: (index) => (chart.highlighted = index),
    },
  );
}

/** Returns the legend value of the chart. */
export function getLegendValue(chart: BarChartHost, index: number, hovered: BarShape | undefined): string | undefined {
  const options = getLegendOptions(chart);
  if (!options.value) return undefined;
  const values =
    options.value === 'hovered'
      ? [hovered && chart.rows[hovered.category]?.values[index]]
      : chart.rows.map((r) => r.values[index]);
  const found = values.filter((v): v is number => typeof v === 'number');
  if (!found.length) return '–';
  const sum = found.reduce((a, b) => a + b, 0);
  const value =
    options.value === 'max'
      ? Math.max(...found)
      : options.value === 'mean'
        ? sum / found.length
        : sum;
  return (
    options.valueFormatter?.(value, getSeriesLabel(chart, index)) ??
    formatValue(chart, value)
  );
}

/** Returns the overlay entries of the chart. */
export function getOverlayEntries(chart: BarChartHost, bars: number) {
  return chart.overlays && getComboConfig(chart)
      ? getComboConfig(chart)!.series.map((item, i) => ({
          value: undefined,
          active: false,
          index: bars + i,
          label: item.label,
          color: chart.overlays!.color(getComboConfig(chart)!, item),
          group: item.legendGroup,
          hidden: chart.overlays!.hidden.has(item.label),
        }))
      : [];
}

/** Kept here for callers of the earlier location. */
export { renderEncodingLegend } from './bar-chart-encoding-legend.js';
