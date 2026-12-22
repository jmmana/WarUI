// Hosts of the annotation and zoom controllers.
import { getChartPart } from './bar-chart-feature-gate.js';
import type { WarBarChartZoom } from './bar-chart-types.js';
import { getDirection, formatValue, getSeriesList, getSeriesLabel } from './bar-chart-series-style.js';
import { isMirrored, emitAnnouncement } from './bar-chart-series-text.js';
import { getBoxHeight } from './bar-chart-data-window.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Creates the annotation host of the chart. */
export function createAnnotationHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    get referenceLines() {
      return current().referenceLines;
    },
    get thresholdLines() {
      return current().thresholdLines;
    },
    set referenceLines(value) {
      current().referenceLines = value;
    },
    get bands() {
      return current().bands;
    },
    set bands(value) {
      current().bands = value;
    },
    parts: () => getChartPart<typeof import('./features/annotations.js')>(current(), 'annotations'),
    get annotations() {
      return current().annotations;
    },
    set annotations(value) {
      current().annotations = value;
    },
    get annotationMode() {
      return current().annotationMode;
    },
    get annotationOptions() {
      return current().annotationOptions;
    },
    get statLines() {
      return current().statLines;
    },
    get statBands() {
      return current().statBands;
    },
    get valueAxes() {
      return current().valueAxes;
    },
    get renderRoot() {
      return current().renderRoot;
    },
    emit: (name: string, detail: unknown) => chart.emit(name, detail),
    format: (value: number) => formatValue(chart, value),
    requestUpdate: () => chart.requestUpdate(),
  };
}

/** Returns the layout input of the chart. */
export function getLayoutInput(chart: BarChartHost) {
  return {
    layout: chart.layout,
    categories: chart.rows.map((r) => r.category),
    series: getSeriesList(chart).map((item, i) => ({
      label: getSeriesLabel(chart, i),
      stack: item.stack,
    })),
    cells: chart.shapes.map((s) => ({
      category: s.category,
      series: s.series,
      value: s.value,
    })),
  };
}

/** Creates the zoom host of the chart. */
export function createZoomHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    parts: () => getChartPart<typeof import('./features/zoom.js')>(current(), 'zoom'),
    get zoom() {
      return getZoomOptions(current());
    },
    get viewport() {
      return current().viewport;
    },
    set viewport(view) {
      current().zoomJump = true;
      current().viewport = view;
    },
    get total() {
      return current().allRows.length;
    },
    get horizontalBars() {
      return getDirection(current()) === 'horizontal';
    },
    get mirrored() {
      return isMirrored(current());
    },
    get reversed() {
      return Boolean(current().categoryAxis?.reverse);
    },
    announce: (key: string) => emitAnnouncement(chart, key),
    emit: (name: string, detail: unknown) => chart.emit(name, detail),
    requestUpdate: () => chart.requestUpdate(),
  };
}

/** `zoom`, or a scrolling window when bands would get too narrow. */
export function getZoomOptions(chart: BarChartHost): WarBarChartZoom | undefined {
  const narrowest = chart.categoryAxis?.minBandWidth;
  const mode = chart.interactionMode;
  const items =
    typeof chart.toolbar === 'object' ? chart.toolbar.items : undefined;
  const tooled =
    chart.toolbar &&
    (items ?? ['zoomIn']).some((item) =>
      /^(zoom|pan)/.test(typeof item === 'string' ? item : item.id),
    );
  if (chart.zoom || tooled || mode)
    return {
      enabled: true,
      ...chart.zoom,
      ...(mode && { drag: mode === 'pan' ? 'pan' : 'brush' }),
    };
  if (!narrowest) return chart.zoom;
  const length =
    getDirection(chart) === 'horizontal'
      ? getBoxHeight(chart) - 40
      : (chart.width || chart.measured || 600) - 48;
  const fit = Math.max(1, Math.floor(length / narrowest));
  return fit < chart.allRows.length
    ? {
        enabled: true,
        visibleCategories: fit,
        scrollbar: true,
        drag: 'pan',
        autoFitValue: false,
      }
    : undefined;
}
