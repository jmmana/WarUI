/** What a renderer without elements of its own offers: hits and repaints. */
import type { WarGanttChart } from './war-gantt-chart.js';

export interface LinkMarks {
  lines: ReadonlyMap<string, string>;
  isDimmed: boolean;
}

export interface LinkSurface {
  /** The id of the link drawn under the pointer. */
  hit?: (event: MouseEvent) => string | undefined;
  paint?: () => void;
  marks?: LinkMarks;
}

const surfaces = new WeakMap<WarGanttChart, LinkSurface>();

/** The surface of a chart, empty until a renderer fills it. */
export function getSurface(host: WarGanttChart): LinkSurface {
  let surface = surfaces.get(host);
  if (!surface) surfaces.set(host, (surface = {}));
  return surface;
}

/** The link of an event: its connector's, or the one painted under it. */
export function getPointedLink(
  host: WarGanttChart,
  event: Event,
): string | undefined {
  const origin = event.composedPath()[0] as HTMLElement;
  return (
    origin.dataset?.['link'] ?? getSurface(host).hit?.(event as MouseEvent)
  );
}
