// Drill host, encoding memo and category label events.
import { getChartPart, loadChartPart } from './bar-chart-feature-gate.js';
type DrillParts = typeof import('./features/drill.js');
import type { WarBarChartEncoding, WarBarChartViewport, WarBarChartSort } from './bar-chart-types.js';
import { getRawCategory, emitAnnouncement } from './bar-chart-series-text.js';
import type { BarChartHost } from './bar-chart-host.js';

/** Returns the datum identity of the chart. */
export function getDatumIdentity(chart: BarChartHost, datum: object): number {
  const known = chart.identities.get(datum);
  if (known !== undefined) return known;
  const next = ++chart.identitySerial;
  chart.identities.set(datum, next);
  return next;
}

/** Wraps `encoding.style` with the memo and the counters. */
export function getMemoEncoding(chart: BarChartHost, encoding: WarBarChartEncoding): WarBarChartEncoding {
  const style = encoding.style;
  chart.stats = { callbackCalls: 0, memoHits: 0, styleTimeMs: 0, bars: 0 };
  if (!style) return encoding;
  if (chart.styleMemoFor !== style) {
    chart.styleMemoFor = style;
    chart.styleMemo.clear();
  }
  const keyOf =
    chart.styleMemoKey ??
    (chart.incrementalUpdate
      ? (datum: unknown) =>
          datum && typeof datum === 'object' ? getDatumIdentity(chart, datum) : datum
      : undefined);
  return {
    ...encoding,
    style: (datum, context) => {
      const key = keyOf
        ? JSON.stringify([keyOf(datum), context.value, context.stackTotal])
        : undefined;
      if (key !== undefined && chart.styleMemo.has(key)) {
        chart.stats.memoHits++;
        return chart.styleMemo.get(key) as ReturnType<typeof style>;
      }
      const out = style(datum, context);
      chart.stats.callbackCalls++;
      if (key !== undefined) chart.styleMemo.set(key, out);
      return out;
    },
  };
}

/** Creates the drill host of the chart. */
export function createDrillHost(chart: BarChartHost) {
  const current = () => chart;
  return {
    get drilldown() {
      return current().drilldown;
    },
    get categoryKey() {
      return current().categoryKey;
    },
    get valueKey() {
      return current().valueKey;
    },
    get rootData() {
      return current().data;
    },
    parts: () => getChartPart<DrillParts>(current(), 'drill'),
    load: () => loadChartPart<DrillParts>(current(), 'drill'),
    emit: (
      name: string,
      detail: unknown,
      options?: { cancelable: boolean },
    ) => chart.emit(name, detail, options),
    announce: (key: string, values?: Record<string, unknown>) =>
      emitAnnouncement(chart, key, values),
    captureState: () => getDrillState(chart),
    restoreState: (state: Record<string, unknown>) =>
      setDrillState(chart, state),
    changed: () => applyDrillChange(chart),
  };
}

/** Returns the drill state of the chart. */
export function getDrillState(chart: BarChartHost): Record<string, unknown> {
  const keys = chart.drilldown?.preserveKeys ?? [
    'selection',
    'legend',
    'sort',
    'zoom',
  ];
  const all: Record<string, unknown> = {
    selection: [...chart.selectedKeys],
    legend: [...chart.hiddenSeries],
    sort: chart.sort,
    zoom: chart.zoomer.enabled ? { ...chart.zoomer.view } : undefined,
  };
  return Object.fromEntries(keys.map((k) => [k, all[k]]));
}

/** Sets the drill state of the chart. */
export function setDrillState(chart: BarChartHost, state: Record<string, unknown>): void {
  chart.selectedKeys = (state.selection as string[] | undefined) ?? [];
  chart.hiddenSeries = (state.legend as string[] | undefined) ?? [];
  chart.sort = state.sort as WarBarChartSort | undefined;
  chart.pendingView = state.zoom as WarBarChartViewport | undefined;
}

/** Applies the drill change of the chart. */
export function applyDrillChange(chart: BarChartHost): void {
  chart.viewport = chart.pendingView;
  chart.pendingView = undefined;
  chart.hovered = undefined;
  chart.active = '';
  chart.requestUpdate();
}

/** Reports the label event of the chart. */
export function emitLabelEvent(chart: BarChartHost, type: 'click' | 'hover' | 'focus', index: number): void {
  if (type === 'focus') chart.focusedLabel = index;
  if (type !== 'click') chart.hoveredLabel = index;
  if (chart.categoryAxis?.interactive)
    chart.emit(`category-${type}`, {
      category: getRawCategory(chart, index),
      index,
    });
}

/** Handles the label key of the chart. */
export function handleLabelKey(chart: BarChartHost, index: number, event: KeyboardEvent): void {
  if (chart.editing?.reorderable)
    return chart.editor.labelKey(getRawCategory(chart, index), event);
  if (!chart.categoryAxis?.interactive) return;
  const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
    event.key
  ];
  let next = index + (move ?? 0);
  if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = chart.rows.length - 1;
  else if (event.key === 'Enter' || event.key === ' ') {
    emitLabelEvent(chart, 'click', index);
  } else if (!move) return;
  event.preventDefault();
  event.stopPropagation();
  next = Math.max(0, Math.min(chart.rows.length - 1, next));
  chart.focusedLabel = next;
  chart.renderRoot
    .querySelector<SVGElement>(`.category-tick[data-index="${next}"]`)
    ?.focus();
}
