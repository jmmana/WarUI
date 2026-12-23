import { getChipClock } from './chip-runtime.js';
import { handleChipCode } from './chip-code.js';
import { isChipDisabled } from './chip-state.js';
import type * as Removal from './features/removal.js';
import { type WarChipHost } from './chip-host.js';
import { WarChip } from './war-chip.js';

/** Close chip remove timer. */
export function closeChipRemoveTimer(host: WarChipHost): void {
  if (host.removeTimer !== undefined) {
    getChipClock(host).clearTimeout(host.removeTimer);
    host.removeTimer = undefined;
  }
}

/** Update chip peers. */
export function updateChipPeers(host: WarChipHost): void {
  const root = host.getRootNode() as Document | ShadowRoot | HTMLElement;
  const scope = host.name ? root : host.parentElement;
  const chips = scope?.querySelectorAll('war-chip') ?? [];
  for (const chip of chips) {
    if (
      chip !== host &&
      chip instanceof WarChip &&
      chip.variant === 'choice' &&
      chip.name === host.name
    ) {
      chip.selected = false;
    }
  }
}

/** Handle one removal request from the remove button or a remove key. */
export function handleChipRemovalRequest(host: WarChipHost): void {
  handleChipCode<typeof Removal>(
    host,
    'removal',
    'remove',
    (code) => code.applyChipRemoval(host),
    // The chip may have been removed or locked while the code loaded.
    () => host.isConnected && !isChipDisabled(host) && !host.isReadonly,
  );
}

/** Handle chip remove. */
export function handleChipRemove(host: WarChipHost, event: MouseEvent): void {
  event.stopPropagation();
  handleChipRemovalRequest(host);
}

/** Has chip focus. */
export function hasChipFocus(host: WarChipHost): boolean {
  return (
    host.shadowRoot?.activeElement != null ||
    host.ownerDocument.activeElement === host
  );
}

