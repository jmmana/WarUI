/** Visibility rules: condition, suppression, window, show limit, escalation, store, group, deferral, broadcast, flags: ALER-A06-F01, F03 to F09, F11, F12. */
import { RulesController } from '../rules.js';
import type { WarAlert } from '../war-alert.js';

const made = new WeakMap<WarAlert, RulesController>();

/** The rules of one alert, created on first use and attached to its lifecycle. */
export function controller(host: WarAlert): RulesController {
  let found = made.get(host);
  if (!found) {
    found = new RulesController(host);
    made.set(host, found);
  }
  return found;
}
