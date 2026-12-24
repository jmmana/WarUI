/**
 * The live region of the chart. It loads with the first picture, so that it is
 * already in the page, empty, when there is something to say.
 */
import { setAnnouncer } from '../gantt-announce.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

/** Puts the empty region in place. */
export function createController(host: WarGanttChart) {
  return setAnnouncer(host);
}
