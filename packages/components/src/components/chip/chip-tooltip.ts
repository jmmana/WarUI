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

/** Toggle chip tooltip. */
export function toggleChipTooltip(host: WarChipHost, open: boolean): void {
  if (host.tooltipOpen === open) return;
  host.tooltipOpen = open;
  if (open) {
    void host.updateComplete.then(() => {
      if (host.tooltipOpen) syncChipTooltipPosition(host);
    });
  }
  host.emit('chip-tooltip-toggle', {
    open,
    placement: host.tooltipPlacement,
  });
}

/** Sync chip tooltip position. */
export function syncChipTooltipPosition(host: WarChipHost): void {
  const tip = host.shadowRoot?.querySelector<HTMLElement>('[part="tooltip"]');
  const base = host.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  const view = host.ownerDocument.defaultView;
  if (!tip || !base || !view) return;
  const popup = tip.getBoundingClientRect();
  const anchor = base.getBoundingClientRect();
  const below = view.innerHeight - anchor.bottom;
  const flipUp = popup.height > below && anchor.top > below;
  const overflowEnd =
    host.direction === 'rtl' ? popup.left < 0 : popup.right > view.innerWidth;
  host.tooltipPlacement = flipUp ? 'top' : 'bottom';
  if (flipUp) tip.setAttribute('data-placement', 'top');
  else tip.removeAttribute('data-placement');
  if (overflowEnd) tip.setAttribute('data-align', 'end');
  else tip.removeAttribute('data-align');
}

/** Sync chip tooltip. */
export function syncChipTooltip(host: WarChipHost): void {
  closeChipTooltipTimer(host);
  const wantsOpen =
    hasChipTooltip(host) &&
    !host.tooltipDismissed &&
    ((host.hovered && host.showOnHover) ||
      (host.focused && host.showOnFocus) ||
      host.touchTooltipOpen);
  if (!wantsOpen) {
    toggleChipTooltip(host, false);
    return;
  }
  if (host.tooltipOpen) return;
  if (host.tooltipDelay > 0 && !host.touchTooltipOpen) {
    host.tooltipTimer = getChipClock(host).setTimeout(() => {
      host.tooltipTimer = undefined;
      toggleChipTooltip(host, true);
    }, host.tooltipDelay);
  } else {
    toggleChipTooltip(host, true);
  }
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
