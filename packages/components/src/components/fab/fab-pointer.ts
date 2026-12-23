import { LONG_PRESS_MS, LONG_PRESS_VISIBLE_MS } from './fab-constants.js';
import type { FabHost } from './fab-host.js';
import { fabSystemClock } from './fab-platform.js';
import { applyOpenRequest } from './fab-open-state.js';
import { emitInteraction } from './fab-events.js';
import { applyStates } from './fab-appearance.js';
import { openTooltipLater } from './fab-tooltip.js';

/** Executes startLongPress for WarFab. */
export function handleLongPressStart(host: FabHost): void {
  handleLongPressStop(host);
  host.longTimer = (host.clock ?? fabSystemClock).setTimeout(() => {
    if (!applyOpenRequest(host, true, 'long-press')) return;
    host.isSwallowClick = true;
    emitInteraction(host, 'long-press', 'primary');
    host.ownerDocument.addEventListener('pointerup', host.handleDrop);
  }, LONG_PRESS_MS);
}

/** Executes stopLongPress for WarFab. */
export function handleLongPressStop(host: FabHost): void {
  (host.clock ?? fabSystemClock).clearTimeout(host.longTimer);
  host.ownerDocument.removeEventListener('pointerup', host.handleDrop);
}

/** Handles handleDrop callback for WarFab. */
export function handleDrop(host: FabHost, event: PointerEvent): void {
  handleLongPressStop(host);
  const path = event.composedPath();
  const hit =
    (path[0] as Element | undefined)?.closest?.('[data-action]') ??
    host.shadowRoot
      ?.elementFromPoint?.(event.clientX, event.clientY)
      ?.closest('[data-action]');
  if (hit && host.shadowRoot?.contains(hit)) (hit as HTMLElement).click();
}

/** Handles handlePointerEnter callback for WarFab. */
export function handlePointerEnter(host: FabHost, event: PointerEvent): void {
  host.isHovered = true;
  applyStates(host);
  if (event.pointerType === 'touch') return;
  openTooltipLater(host, host.tooltipDelay);
}

/** Handles handlePointerDown callback for WarFab. */
export function handlePointerDown(host: FabHost, event: PointerEvent): void {
  host.isSwallowClick = false;
  if (host.longPress && host.hasActions && !host.blocked) {
    handleLongPressStart(host);
    return;
  }
  if (event.pointerType !== 'touch' || !host.tooltipText || host.disabled)
    return;
  clearTimeout(host.pressTimer);
  host.pressTimer = setTimeout(() => {
    host.isTooltipOpen = true;
    host.isSwallowClick = true;
    host.hideTimer = setTimeout(
      () => (host.isTooltipOpen = false),
      LONG_PRESS_VISIBLE_MS,
    );
  }, LONG_PRESS_MS);
}

/** Handles handlePointerEnd callback for WarFab. */
export function handlePointerEnd(host: FabHost, event: PointerEvent): void {
  (host.clock ?? fabSystemClock).clearTimeout(host.longTimer);
  if (event.type === 'pointerleave') {
    host.isHovered = false;
    applyStates(host);
    const to = event.relatedTarget as Element | null;
    if (to?.closest?.('[part=tooltip]')) return;
  }
  if (event.type === 'pointerup' && event.pointerType !== 'touch') return;
  if (event.pointerType === 'touch') clearTimeout(host.pressTimer);
  else host.closeTooltip();
}

/** Executes listenOutside for WarFab. */
export function toggleOutsideListener(host: FabHost, on: boolean): void {
  const doc = host.ownerDocument;
  if (on) doc.addEventListener('pointerdown', host.handleOutsidePointer);
  else doc.removeEventListener('pointerdown', host.handleOutsidePointer);
}

/** Handles handleOutsidePointer callback for WarFab. */
export function handleOutsidePointer(host: FabHost, event: Event): void {
  if (host.isOpen && !event.composedPath().includes(host)) {
    applyOpenRequest(host, false, 'outside');
  }
}

/** Handles handleHostEnter callback for WarFab. */
export function handleHostEnter(host: FabHost, event: PointerEvent): void {
  if (event.pointerType === 'touch' || !host.triggers.has('hover')) return;
  if (applyOpenRequest(host, true, 'hover')) host.isHintOpen = true;
}

/** Handles handleHostLeave callback for WarFab. */
export function handleHostLeave(host: FabHost, event: PointerEvent): void {
  if (event.pointerType === 'touch' || !host.triggers.has('hover')) return;
  host.isHintOpen = false;
  applyOpenRequest(host, false, 'hover');
}
