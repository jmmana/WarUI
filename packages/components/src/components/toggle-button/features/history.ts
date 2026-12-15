/** Records transitions in a bounded buffer. */
import {
  WAR_TOGGLE_HISTORY_LIMIT,
  type WarToggleSource,
  type WarToggleButton,
} from '../war-toggle-button.js';
import type { ToggleButtonInternals } from './internals.js';

export function record(
  host: WarToggleButton,
  previous: boolean,
  source: WarToggleSource,
): void {
  const h = host as unknown as ToggleButtonInternals;
  if (!h.trackHistory) return;
  h.history.push({
    pressed: h.pressedState,
    previousPressed: previous,
    source,
    timestamp: Date.now(),
  });
  if (h.history.length > WAR_TOGGLE_HISTORY_LIMIT) h.history.shift();
}
