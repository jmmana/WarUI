import { featureModule } from '../../base/features.js';
import { handleChipCode } from './chip-code.js';
import type * as Tooltip from './features/tooltip.js';
import type { WarChip } from './war-chip.js';
import { getChipClock } from './chip-runtime.js';
import { isChipDisabled } from './chip-state.js';
import type { WarChipHost } from './chip-host.js';

/** Has chip slotted tooltip. */
export function hasChipSlottedTooltip(host: WarChipHost): boolean {
  return [...host.children].some((child) => child.slot === 'tooltip');
}

/** Has chip tooltip. */
export function hasChipTooltip(host: WarChipHost): boolean {
  return (
    Boolean(host.tooltip) ||
    host.hasSlottedTooltipContent ||
    hasChipSlottedTooltip(host)
  );
}

/** Get chip tooltip text. */
export function getChipTooltipText(host: WarChipHost): string {
  const slotted = [...host.children]
    .filter((child) => child.slot === 'tooltip')
    .map((child) => child.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
  return slotted || host.tooltip?.trim() || '';
}

/** Close chip tooltip timer. */
export function closeChipTooltipTimer(host: WarChipHost): void {
  if (host.tooltipTimer !== undefined) {
    getChipClock(host).clearTimeout(host.tooltipTimer);
    host.tooltipTimer = undefined;
  }
}

/** Sync chip tooltip. */
export function syncChipTooltip(host: WarChipHost): void {
  closeChipTooltipTimer(host);
  // Without its code nothing is open, and without content nothing opens.
  if (
    !featureModule(host as unknown as WarChip, 'tooltip') &&
    !hasChipTooltip(host)
  )
    return;
  handleChipCode<typeof Tooltip>(host, 'tooltip', (code) =>
    code.applyChipTooltip(host),
  );
}

/** Handle chip pointer enter. */
export function handleChipPointerEnter(host: WarChipHost): void {
  host.hovered = true;
  syncChipTooltip(host);
}

/** Handle chip pointer leave. */
export function handleChipPointerLeave(host: WarChipHost): void {
  host.hovered = false;
  if (!host.focused && !host.touchTooltipOpen) host.tooltipDismissed = false;
  syncChipTooltip(host);
}

/** Handle chip pointer down. */
export function handleChipPointerDown(
  host: WarChipHost,
  event: PointerEvent,
): void {
  if (
    event.pointerType !== 'touch' ||
    !hasChipTooltip(host) ||
    isChipDisabled(host)
  )
    return;
  host.tooltipDismissed = false;
  host.touchTooltipOpen = !host.touchTooltipOpen;
  syncChipTooltip(host);
}

/** Handle chip outside tooltip. */
export function handleChipOutsideTooltip(
  host: WarChipHost,
  event: Event,
): void {
  if (!event.composedPath().includes(host)) {
    host.touchTooltipOpen = false;
    syncChipTooltip(host);
  }
}

/** Handle chip focus in. */
export function handleChipFocusIn(host: WarChipHost): void {
  host.focused = true;
  syncChipTooltip(host);
}

/** Handle chip focus out. */
export function handleChipFocusOut(host: WarChipHost): void {
  host.focused = false;
  if (!host.hovered && !host.touchTooltipOpen) host.tooltipDismissed = false;
  syncChipTooltip(host);
}
