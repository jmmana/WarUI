import type { WarButton } from '../../components/button/war-button.js';
import type { WarButtonIgnoredEvent } from '../../components/button/button-press.js';
import { emitButtonEvent } from '../../components/button/button-host.js';

/** Reports an activation dropped by a guard (`onActivateIgnored`, `war-activate-ignored`). */
export function emitIgnored(
  host: WarButton,
  reason: WarButtonIgnoredEvent['reason'],
): void {
  host.onActivateIgnored?.({ reason });
  emitButtonEvent(host, 'activate-ignored', { reason });
}
