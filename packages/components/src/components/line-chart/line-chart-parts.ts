import type { LineChartHost } from './line-chart-host.js';
import { devWarn } from '../../base/dev-warn.js';

/** The modules of the line chart that download only when something needs them. */
export interface LineChartParts {
  area: typeof import('./features/area.js');
  axis: typeof import('./parts/value-axis.js');
  canvas: typeof import('./parts/canvas-markers.js');
  curves: typeof import('./parts/curves-with-morph.js');
  data: typeof import('./line-chart-data.js');
  interaction: typeof import('./parts/hover.js');
  marks: typeof import('./line-chart-marker-options.js');
  source: typeof import('./parts/source-load.js');
  stroke: typeof import('./parts/rich-stroke.js');
  style: typeof import('./parts/line-style.js');
  time: typeof import('./parts/time-axis.js');
  vertical: typeof import('./parts/vertical.js');
  zoom: typeof import('./parts/zoom.js');
}

/** How each part downloads; tests replace a loader to delay or fail it. */
export const linePartLoaders: {
  [K in keyof LineChartParts]: () => Promise<LineChartParts[K]>;
} = {
  area: () => import('./features/area.js'),
  axis: () => import('./parts/value-axis.js'),
  canvas: () => import('./parts/canvas-markers.js'),
  curves: () => import('./parts/curves-with-morph.js'),
  data: () => import('./line-chart-data.js'),
  interaction: () => import('./parts/hover.js'),
  marks: () => import('./line-chart-marker-options.js'),
  source: () => import('./parts/source-load.js'),
  stroke: () => import('./parts/rich-stroke.js'),
  style: () => import('./parts/line-style.js'),
  time: () => import('./parts/time-axis.js'),
  vertical: () => import('./parts/vertical.js'),
  zoom: () => import('./parts/zoom.js'),
};

/** The loaded parts; `full.ts` fills it up front. */
export const lineParts: Partial<LineChartParts> = {};

/** Stores a loaded part; keeps the module type of its name. */
function setLinePart<K extends keyof LineChartParts>(
  name: K,
  part: LineChartParts[K],
): void {
  lineParts[name] = part;
}

/** Redraws after a download; series that waited for it are resolved again. */
function applyArrival(chart: LineChartHost, isShaping?: boolean): void {
  const isResolving = chart.isDataPending || isShaping;
  chart.requestUpdate(
    isResolving && (chart.isResolveForced = true) ? 'data' : 'linePart',
    0,
  );
}

/**
 * Runs a task with a part: at once when loaded, else after it downloads.
 * A failed download shows the error box with Retry, and the next call tries again.
 */
export function applyLinePart<K extends keyof LineChartParts>(
  chart: LineChartHost,
  name: K,
  task: (part: LineChartParts[K]) => void,
): Promise<void> {
  const loaded = lineParts[name];
  if (loaded) return Promise.resolve(task(loaded));
  const run: Promise<void> = linePartLoaders[name]()
    .then(
      (part) => {
        setLinePart(name, part);
        if (chart.failedParts.delete(name)) chart.requestUpdate('linePart', 0);
        task(part);
      },
      (error: unknown) => {
        devWarn('war-line-chart', `"${name}" failed to load: ${String(error)}`);
        chart.failedParts.add(name);
        applyArrival(chart);
      },
    )
    .catch((error: unknown) => {
      devWarn('war-line-chart', `"${name}" call failed: ${String(error)}`);
    })
    .finally(() => chart.partLoads.delete(run));
  chart.partLoads.add(run);
  return run;
}

/**
 * As `applyLinePart`, for the requests a redraw makes on its own: after a
 * failure they wait for Retry, so a redraw cannot loop on a broken download.
 */
export function applyDrawPart<K extends keyof LineChartParts>(
  chart: LineChartHost,
  name: K,
  task: (part: LineChartParts[K]) => void,
): void {
  if (!chart.failedParts.has(name)) void applyLinePart(chart, name, task);
}

/** A part needed to draw: returns it, or starts loading it and redraws when it arrives. */
export function getLinePart<K extends keyof LineChartParts>(
  chart: LineChartHost,
  name: K,
): LineChartParts[K] | undefined {
  const loaded = lineParts[name];
  // These change the resolved series, so they are resolved again.
  if (!loaded)
    applyDrawPart(chart, name, () =>
      applyArrival(chart, ['data', 'style', 'time'].includes(name)),
    );
  return loaded;
}

/** The `time` part of a chart with a time axis; starts its download when missing. */
export const getTimePart = (chart: LineChartHost) =>
  chart.xAxis?.type === 'time' ? getLinePart(chart, 'time') : undefined;
