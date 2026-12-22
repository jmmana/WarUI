// Hosts of the performance, stream and edit controllers.
import { getChartPart } from './bar-chart-feature-gate.js';
import { type BarShape } from './bar-chart-layout.js';
import { formatValue, getSeriesList, getSeriesLabel, getShapeColor } from './bar-chart-series-style.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Creates the perf host of the chart. */
export function createPerfHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    parts: () => getChartPart<typeof import('./features/canvas.js')>(chart, 'canvas'),
    get perf() {
      const { performance, pixelRatio } = current();
      return pixelRatio ? { ...performance, pixelRatio } : performance;
    },
    get pipeline() {
      return current().pipeline;
    },
    get categoryKey() {
      return String(current().categoryKey);
    },
    get valueKey() {
      return String(current().valueKey);
    },
    get geometry() {
      return current().notes.geometry;
    },
    get element() {
      return current();
    },
    get chartWidth() {
      return current().width || current().measured || 600;
    },
    emit: (name: string, detail: unknown) => chart.emit(name, detail),
    color: (shape: BarShape) => getShapeColor(chart, shape),
    requestUpdate: () => chart.requestUpdate(),
  };
}

/** Creates the stream host of the chart. */
export function createStreamHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    get data() {
      return current().data;
    },
    set data(value) {
      current().data = value;
    },
    get streaming() {
      const { streaming, maxItems } = current();
      return maxItems === undefined
        ? streaming
        : { ...streaming, maxPoints: maxItems };
    },
    get liveRender() {
      return current().liveRender;
    },
    get race() {
      return current().race;
    },
    get playback() {
      return current().playback;
    },
    get liveOptions() {
      return current().liveOptions;
    },
    get categoryKey() {
      return String(current().categoryKey);
    },
    get numericFields() {
      const list = current().series ?? [];
      return (list.length ? list.map((s) => s.key) : [current().valueKey]).map(
        String,
      );
    },
    get geometry() {
      return current().notes.geometry;
    },
    get element() {
      return current();
    },
    get updateComplete() {
      return current().updateComplete;
    },
    emit: (name: string, detail: unknown) => chart.emit(name, detail),
    announce: (message: string) => (chart.notice = message),
    requestUpdate: () => chart.requestUpdate(),
  };
}

/** Creates the edit host of the chart. */
export function createEditHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    parts: () => getChartPart<typeof import('./features/editing.js')>(chart, 'editing'),
    get options() {
      return current().editing;
    },
    get data() {
      return current().data;
    },
    set data(value) {
      current().data = value;
    },
    get defaultData() {
      return current().defaultData;
    },
    get geometry() {
      return current().notes.geometry;
    },
    get categoryKey() {
      return current().categoryKey;
    },
    get seriesKeys() {
      const list = current().series ?? [];
      return list.length ? list.map((s) => s.key) : [current().valueKey];
    },
    get seriesNames() {
      return getSeriesList(current()).map((_, i) => getSeriesLabel(current(), i));
    },
    get seriesEditable() {
      return (current().series ?? []).map((s) => s.editable ?? true);
    },
    get selectedKeys() {
      return current().selectedKeys;
    },
    get renderRoot() {
      return current().renderRoot;
    },
    get updateComplete() {
      return current().updateComplete;
    },
    emit: (
      name: string,
      detail: unknown,
      options?: { cancelable: boolean },
    ) => chart.emit(name, detail, options),
    format: (value: number) => formatValue(chart, value),
    announce: (message: string) => (chart.notice = message),
    requestUpdate: () => chart.requestUpdate(),
  };
}
