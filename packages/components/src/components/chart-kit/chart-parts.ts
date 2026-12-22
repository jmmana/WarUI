/** The pieces of the chart base that load when a chart first needs them. */
import { devWarn } from '../../base/dev-warn.js';

const loaders = {
  aggregate: () => import('./features/aggregate.js'),
  breadcrumb: () => import('./features/breadcrumb.js'),
  defs: () => import('./features/defs.js'),
  player: () => import('./features/player.js'),
  theme: () => import('./features/theme.js'),
  tooltip: () => import('./features/tooltip.js'),
};

export type ChartPartName = keyof typeof loaders;
export type ChartParts = {
  [K in ChartPartName]: Awaited<ReturnType<(typeof loaders)[K]>>;
};

const loaded: Partial<ChartParts> = {};
const runs = new Map<ChartPartName, Promise<void>>();
const waiting = new WeakMap<object, Promise<void>>();

/** Registers a part that is already imported, for `full` entries. */
export function setChartPart<K extends ChartPartName>(name: K, part: ChartParts[K]): void {
  loaded[name] = part;
}

/** Imports a part once; a failed import is reported and tried again later. */
function getPartRun(name: ChartPartName): Promise<void> {
  let run = runs.get(name);
  if (run) return run;
  run = loaders[name]()
    .then(
      (part) => setChartPart(name, part as never),
      (error: unknown) => devWarn('war-chart', `"${name}" failed to load: ${String(error)}`),
    )
    .finally(() => runs.delete(name));
  runs.set(name, run);
  return run;
}

/** The loaded part, or undefined while it loads; the chart repaints when it arrives. */
export function getChartPart<K extends ChartPartName>(host: object, name: K): ChartParts[K] | undefined {
  const part = loaded[name];
  if (part) return part;
  const repaint = getPartRun(name).then(() => {
    if (loaded[name])
      (host as { requestUpdate(name: string, old: null): void }).requestUpdate(name, null);
  });
  const all: Promise<void> = Promise.all([waiting.get(host), repaint]).then(() => {
    if (waiting.get(host) === all) waiting.delete(host);
  });
  waiting.set(host, all);
  return undefined;
}

/** Resolves when the parts this chart is waiting for have arrived. */
export function getPendingParts(host: object): Promise<void> | undefined {
  return waiting.get(host);
}
