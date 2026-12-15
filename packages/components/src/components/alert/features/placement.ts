/** Banner, toast and contextual placement: stacks, portals, anchors, safe areas and breakpoints: ALER-A05, ALER-A06. */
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
