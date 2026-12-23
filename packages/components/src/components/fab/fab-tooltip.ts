import { clamp } from '../../base/variants.js';
import { DEFAULT_TOOLTIP_DELAY_MS, MAX_TOOLTIP_DELAY_MS } from './fab-constants.js';
import type { FabHost } from './fab-host.js';
import { fabSystemClock } from './fab-platform.js';

/** Executes clearTimers for WarFab. */
export function closeTimers(host: FabHost): void {
  clearTimeout(host.announceTimer);
  clearTimeout(host.showTimer);
  clearTimeout(host.pressTimer);
  clearTimeout(host.hideTimer);
  clearTimeout(host.typeaheadTimer);
  (host.clock ?? fabSystemClock).clearTimeout(host.longTimer);
  host.showTimer = host.pressTimer = host.hideTimer = undefined;
}

/** Executes showTooltipSoon for WarFab. */
export function openTooltipLater(host: FabHost, delay: number): void {
  if (!host.tooltipText || host.disabled) return;
  clearTimeout(host.showTimer);
  const ms = clamp(delay, 0, MAX_TOOLTIP_DELAY_MS, DEFAULT_TOOLTIP_DELAY_MS);
  host.showTimer = setTimeout(() => (host.isTooltipOpen = true), ms);
}

/** Handles hideTooltip callback for WarFab. */
export function closeTooltip(host: FabHost): void {
  clearTimeout(host.showTimer);
  clearTimeout(host.pressTimer);
  clearTimeout(host.hideTimer);
  host.isTooltipOpen = false;
}

/** Computes tooltipText for WarFab. */
export function getTooltipText(host: FabHost): string {
  const text = host.tooltip ?? (host.extended ? '' : host.shownLabel);
  return typeof text === 'string' ? text.trim() : '';
}
