import type { LineChartHost } from './line-chart-host.js';
import { devWarn } from '../../base/dev-warn.js';

/** The modules of the line chart that download only when something needs them. */
export interface LineChartParts {
  area: typeof import('./features/area.js');
  canvas: typeof import('./parts/canvas-markers.js');
  curves: typeof import('./line-chart-curves.js');
  data: typeof import('./line-chart-data.js');
  interaction: typeof import('./parts/hover.js');
  source: typeof import('./parts/source-load.js');
  stroke: typeof import('./parts/rich-stroke.js');
}

const loaders: {
  [K in keyof LineChartParts]: () => Promise<LineChartParts[K]>;
} = {
  area: () => import('./features/area.js'),
  canvas: () => import('./parts/canvas-markers.js'),
  curves: () => import('./line-chart-curves.js'),
  data: () => import('./line-chart-data.js'),
  interaction: () => import('./parts/hover.js'),
  source: () => import('./parts/source-load.js'),
  stroke: () => import('./parts/rich-stroke.js'),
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

/** Shows the error box with Retry: a chart that could not draw must not look empty. */
function applyLoadError(chart: LineChartHost, error: unknown): void {
  chart.sourceState = { status: 'error', error };
  chart.isPartFailed = true;
}

/**
 * Runs a task with a part: at once when loaded, else after it downloads.
 * A failed download is reported and the next call tries again.
 */
export function applyLinePart<K extends keyof LineChartParts>(
  chart: LineChartHost,
  name: K,
  task: (part: LineChartParts[K]) => void,
): Promise<void> {
  const loaded = lineParts[name];
  if (loaded) return Promise.resolve(task(loaded));
  const run: Promise<void> = loaders[name]()
    .then(
      (part) => {
        setLinePart(name, part);
        task(part);
      },
      (error: unknown) => {
        devWarn('war-line-chart', `"${name}" failed to load: ${String(error)}`);
        if (name !== 'interaction') applyLoadError(chart, error);
      },
    )
    .catch((error: unknown) => {
      devWarn('war-line-chart', `"${name}" call failed: ${String(error)}`);
    })
    .finally(() => chart.partLoads.delete(run));
  chart.partLoads.add(run);
  return run;
}

/** A part needed to draw: returns it, or starts loading it and redraws when it arrives. */
export function getLinePart<K extends keyof LineChartParts>(
  chart: LineChartHost,
  name: K,
): LineChartParts[K] | undefined {
  const loaded = lineParts[name];
  if (!loaded)
    void applyLinePart(chart, name, () => {
      if (name === 'data') chart.isResolveForced = true;
      // A named change: an empty change set would repeat the animation events.
      chart.requestUpdate(name === 'data' ? 'data' : 'linePart', 0);
    });
  return loaded;
}
