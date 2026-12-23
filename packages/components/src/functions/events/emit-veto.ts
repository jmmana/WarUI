import type { WarButton } from '../../components/button/war-button.js';
import type { WarButtonVetoEvent } from '../../components/button/button-press.js';
import { emitButtonEvent } from '../../components/button/button-host.js';

/** Reports a vetoed activation (`onActivateVetoed`, `war-activate-vetoed`). */
export function emitVeto(
  host: WarButton,
  reason: WarButtonVetoEvent['reason'],
  error?: unknown,
): void {
  host.onActivateVetoed?.({ reason, error });
  emitButtonEvent(host, 'activate-vetoed', { reason, error });
}
