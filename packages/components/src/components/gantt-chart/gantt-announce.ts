/** What the chart says to screen readers; the parts that speak bring it. */
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const regions = new WeakMap<WarGanttChart, LiveRegionController>();

/** Puts the live region of a chart in place, before there is anything to say. */
export function setAnnouncer(host: WarGanttChart): LiveRegionController {
  let region = regions.get(host);
  if (!region) regions.set(host, (region = new LiveRegionController(host)));
  return region;
}

/** Says something to screen readers. */
export function handleAnnounce(host: WarGanttChart, message: string): void {
  setAnnouncer(host).announce(message);
}
