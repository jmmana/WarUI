// Series visibility, selection and hover.
import { responsiveLegend } from './bar-chart-legend.js';
import { constrainSelection, shareLink } from './bar-chart-interaction.js';
import { physicalSide } from './bar-chart-i18n.js';
import { type BarShape } from './bar-chart-layout.js';
import type { WarBarChartBarEvent, WarBarChartLegend } from './bar-chart-types.js';
import { isStacked, formatValue, getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import { getRawCategory, isMirrored } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Sets the series visible of the chart. */
export function setSeriesVisible(chart: BarChartHost, label: string, visible: boolean): void {
  if (chart.hiddenSeries.includes(label) !== visible) return;
  chart.hiddenSeries = visible
    ? chart.hiddenSeries.filter((name) => name !== label)
    : [...chart.hiddenSeries, label];
  chart.hovered = undefined;
  chart.emit('series-visibility', { series: label, visible });
  shareLink(chart, 'hidden', chart.hiddenSeries);
  if (getLegendOptions(chart).announce)
    chart.notice = `${label} ${visible ? 'shown' : 'hidden'}, ${
      getSeriesList(chart).length - chart.hiddenSeries.length
    } of ${getSeriesList(chart).length} series visible`;
}

/** Whether the chart state is series hidden. */
export function isSeriesHidden(chart: BarChartHost, index: number): boolean {
  return chart.hiddenSeries.includes(getSeriesLabel(chart, index));
}

/** Returns the legend options of the chart. */
export function getLegendOptions(chart: BarChartHost): WarBarChartLegend {
  if (typeof chart.legend !== 'object') return {};
  const options = responsiveLegend(
    chart.legend,
    chart.width || chart.measured || 600,
  );
  return options.position
    ? {
        ...options,
        position: physicalSide(options.position, isMirrored(chart)),
      }
    : options;
}

/** Handles the legend select of the chart. */
export function handleLegendSelect(chart: BarChartHost, index: number): void {
  const options = getLegendOptions(chart);
  const label = getSeriesLabel(chart, index);
  const next = isSeriesHidden(chart, index)
    ? chart.hiddenSeries.filter((name) => name !== label)
    : [...chart.hiddenSeries, label];
  if (
    !chart.emit(
      'legend-click',
      { series: label, hidden: next },
      { cancelable: true },
    ) ||
    options.controlled
  )
    return;
  const others = getSeriesList(chart)
    .map((_, i) => getSeriesLabel(chart, i))
    .filter((name) => name !== label);
  if (options.clickMode === 'isolate') {
    const isolated =
      !isSeriesHidden(chart, index) &&
      others.every((name) => chart.hiddenSeries.includes(name));
    chart.showSeries(label);
    others.forEach((name) => setSeriesVisible(chart, name, isolated));
    return;
  }
  const last = others.every((name) => chart.hiddenSeries.includes(name));
  if (isSeriesHidden(chart, index)) chart.showSeries(label);
  else if (!last || options.preventHideAll === false) chart.hideSeries(label);
}

/** Sets the selected keys of the chart. */
export function setSelectedKeys(chart: BarChartHost, keys: string[]): void {
  const options = chart.interaction;
  const next = constrainSelection(keys, chart.selectedKeys, {
    isSelectable:
      options?.isSelectable &&
      ((key) => {
        const shape = getShapeByKey(chart, key);
        return !shape || options.isSelectable!(shape.datum, key);
      }),
    maxSelection: options?.maxSelection,
    onLimit: options?.onLimit,
    beforeChange: options?.beforeSelectionChange,
  });
  if (!next || next.join('\n') === chart.selectedKeys.join('\n')) return;
  if (!options?.controlledSelection) chart.selectedKeys = next;
  chart.emit('selection-change', { keys: next });
  shareLink(chart, 'selection', next);
  if (options?.crossFilter) {
    const values = [...new Set(next.map((key) => key.split('|')[0]!))];
    chart.emit(
      'cross-filter',
      values.length
        ? {
            field: options.crossFilter.field ?? String(chart.categoryKey),
            values,
          }
        : null,
    );
  }
}

/** Returns the shape by key of the chart. */
export function getShapeByKey(chart: BarChartHost, key: string): BarShape | undefined {
  return chart.shapes.find((s) => getSelectionKey(chart, s) === key);
}

/** Returns the selection key of the chart. */
export function getSelectionKey(chart: BarChartHost, shape: BarShape): string {
  return `${getRawCategory(chart, shape.category)}|${getSeriesLabel(chart, shape.series)}`;
}

/** Pointer hover, honouring the show and hide delays. */
export function setHoveredBar(chart: BarChartHost, id: string | undefined): void {
  if (chart.hover?.enabled === false && chart.tooltipMode === 'none') return;
  clearTimeout(chart.timer);
  const delay = id
    ? chart.hovered
      ? 0
      : (chart.tooltipOptions?.showDelay ?? 0)
    : (chart.tooltipOptions?.hideDelay ?? 0);
  const apply = () => {
    chart.hovered = id;
    const shape = chart.shapes.find((s) => s.id === id);
    shareLink(
      chart,
      'hover',
      shape && chart.sync
        ? {
            category: getRawCategory(chart, shape.category),
            index: shape.category,
          }
        : shape && getRawCategory(chart, shape.category),
    );
  };
  if (delay) chart.timer = setTimeout(apply, delay);
  else apply();
}

/** Creates the bar event of the chart. */
export function createBarEvent(chart: BarChartHost, shape: BarShape): WarBarChartBarEvent {
  const category = getRawCategory(chart, shape.category);
  const series = getSeriesLabel(chart, shape.series);
  return {
    key: `${category}|${series}`,
    category,
    series,
    value: shape.value,
    datum: shape.datum,
    formattedValue: formatValue(chart, shape.value),
    pointerType: chart.lastPointer,
    ...(isStacked(chart)
      ? { stack: getSegment(chart, shape) }
      : { groupIndex: shape.series }),
  };
}

/** Returns the segment of the chart. */
export function getSegment(chart: BarChartHost, shape: BarShape) {
  const name = (s: BarShape) => getSeriesList(chart)[s.series]?.stack ?? '';
  const stack = chart.shapes.filter(
    (s) =>
      s.category === shape.category &&
      name(s) === name(shape) &&
      s.value < 0 === shape.value < 0,
  );
  const total = stack.reduce((sum, s) => sum + s.value, 0);
  const start =
    chart.baseline +
    stack
      .slice(
        0,
        stack.findIndex((s) => s.id === shape.id),
      )
      .reduce((sum, s) => sum + s.value, 0);
  return {
    start,
    end: start + shape.value,
    total,
    percent: total ? (shape.value / total) * 100 : 0,
  };
}

/** Returns the segment of of the chart. */
export function getSegmentOf(chart: BarChartHost, shape: BarShape) {
  const item = getSeriesList(chart)[shape.series];
  return {
    key:
      typeof item?.key === 'string'
        ? item.key
        : getSeriesLabel(chart, shape.series),
    label: getSeriesLabel(chart, shape.series),
    index: shape.series,
  };
}
