import { getChipClock } from './chip-runtime.js';
import { handleChipCode } from './chip-code.js';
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

/** Handle chip remove. */
export function handleChipRemove(host: WarChipHost, event: MouseEvent): void {
  event.stopPropagation();
  handleChipCode<typeof Removal>(host, 'removal', (code) =>
    code.applyChipRemoval(host),
  );
}

/** Has chip focus. */
export function hasChipFocus(host: WarChipHost): boolean {
  return (
    host.shadowRoot?.activeElement != null ||
    host.ownerDocument.activeElement === host
  );
}

