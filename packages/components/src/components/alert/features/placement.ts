/** Banner, toast and contextual placement, offsets, stacks, collisions, breakpoints, portal, width, safe area, anchor: ALER-A05-F02 to ALER-A05-F09, F11, F12. */
import { PlacementController } from '../placement.js';
import type { WarAlert } from '../war-alert.js';

const made = new WeakMap<WarAlert, PlacementController>();

/** The placement of one alert, created on first use and attached to its lifecycle. */
export function controller(host: WarAlert): PlacementController {
  let found = made.get(host);
  if (!found) {
    found = new PlacementController(host);
    made.set(host, found);
  }
  return found;
}
