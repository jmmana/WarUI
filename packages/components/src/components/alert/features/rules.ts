/** Visibility rules: schedule, frequency, suppression, escalation, grouping, deferral, cross-tab sync and flags: ALER-A07, ALER-A08. */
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
