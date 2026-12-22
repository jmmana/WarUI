import { hasTooltipContent } from './text-area-accessibility.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Opens the tooltip if `tooltip` text or `slot="tooltip"` is configured. */
export function handleShowTooltip(host: WarTextAreaHost): void {
  if (!hasTooltipContent(host) || host.isEffectivelyDisabled) return;
  handleClearTooltipTimers(host);
  host.isTooltipDismissed = false;
  host.isTooltipOpen = true;
  host.ownerDocument.dispatchEvent(
    new CustomEvent('war-text-area-tooltip-open', { detail: { source: host } }),
  );
}

/** Dismisses the tooltip without moving focus away from the text area. */
export function handleHideTooltip(
  host: WarTextAreaHost,
  markDismissed = true,
): void {
  handleClearTooltipTimers(host);
  if (markDismissed) host.isTooltipDismissed = true;
  host.isTooltipOpen = false;
}

/** Clear tooltip timers for the text area. @exception default-path */
export function handleClearTooltipTimers(host: WarTextAreaHost): void {
  if (host.tooltipShowTimer !== undefined) {
    clearTimeout(host.tooltipShowTimer);
    host.tooltipShowTimer = undefined;
  }
  if (host.tooltipHideTimer !== undefined) {
    clearTimeout(host.tooltipHideTimer);
    host.tooltipHideTimer = undefined;
  }
}

/** Schedule tooltip show for the text area. */
export function handleScheduleTooltipShow(host: WarTextAreaHost): void {
  if (!hasTooltipContent(host) || host.isTooltipDismissed) return;
  handleClearTooltipTimers(host);
  const delay =
    typeof host.tooltipDelay === 'number' && Number.isFinite(host.tooltipDelay)
      ? Math.max(0, host.tooltipDelay)
      : 200;
  if (delay === 0) {
    host.showTooltip();
    return;
  }
  host.tooltipShowTimer = setTimeout(() => {
    host.tooltipShowTimer = undefined;
    host.showTooltip();
  }, delay);
}

/** Schedule tooltip hide for the text area. */
export function handleScheduleTooltipHide(host: WarTextAreaHost): void {
  if (host.tooltipShowTimer !== undefined) {
    clearTimeout(host.tooltipShowTimer);
    host.tooltipShowTimer = undefined;
  }
  if (!host.isTooltipOpen || host.isTooltipHovered) return;
  if (host.tooltipHideTimer !== undefined) {
    clearTimeout(host.tooltipHideTimer);
  }
  host.tooltipHideTimer = setTimeout(() => {
    host.tooltipHideTimer = undefined;
    if (!host.isTooltipHovered && (!host.focused || !host.showOnFocus)) {
      host.isTooltipOpen = false;
    }
  }, 100);
}

/** Handle tooltip pointer enter for the text area. */
export function handleTooltipPointerEnter(host: WarTextAreaHost): void {
  if (host.pointerDisabled) return;
  host.isTooltipHovered = true;
  handleClearTooltipTimers(host);
}

/** Handle tooltip pointer leave for the text area. */
export function handleTooltipPointerLeave(host: WarTextAreaHost): void {
  host.isTooltipHovered = false;
  handleScheduleTooltipHide(host);
}

/** Handle global tooltip open for the text area. */
export function handleGlobalTooltipOpen(
  host: WarTextAreaHost,
  event: Event,
): void {
  const custom = event as CustomEvent<{ source?: unknown }>;
  if (custom.detail?.source !== host && host.isTooltipOpen) {
    host.hideTooltip(false);
  }
}
