import { parseTriggers } from './fab-dial.js';
import type { FabHost } from './fab-host.js';
import type { WarFabOpenChangeDetail, WarFabOpenReason } from './fab-types.js';
import { emitInteraction } from './fab-events.js';

/** Executes close for WarFab. */
export function close(host: FabHost): void {
  host.hide();
}

/** Executes toggle for WarFab. */
export function toggle(host: FabHost): void {
  host.open = !host.isOpen;
}

/** Executes show for WarFab. */
export function openActions(host: FabHost): void {
  host.open = true;
}

/** Executes hide for WarFab. */
export function closeActions(host: FabHost): void {
  host.open = false;
}

/** Computes isOpen for WarFab. */
export function isOpen(host: FabHost): boolean {
  return host.open && !host.disabled && host.items.length > 0;
}

/** Computes hasActions for WarFab. */
export function hasActions(host: FabHost): boolean {
  return host.items.length > 0;
}

/** Computes triggers for WarFab. */
export function getTriggers(host: FabHost) {
  return parseTriggers(host.trigger);
}

/** Executes requestOpen for WarFab. */
export function applyOpenRequest(host: FabHost, open: boolean, reason: WarFabOpenReason): boolean {
  if (open === host.isOpen || (open && (host.blocked || !host.hasActions)))
    return false;
  const detail: WarFabOpenChangeDetail = { open, reason };
  if (!host.emit('open-change', detail, { cancelable: true })) return false;
  if (!host.controlled) host.open = open;
  emitInteraction(host, open ? 'open' : 'close', reason);
  if (open)
    host.announceKey('opened', { count: host.items.length }, 'verbose');
  else host.announceKey('closed', {}, 'verbose');
  return true;
}

/** Computes blocked for WarFab. */
export function isBlocked(host: FabHost): boolean {
  return (
    host.disabled ||
    host.softDisabled ||
    host.loading ||
    host.work.pending ||
    host.work.permission !== 'allowed'
  );
}
