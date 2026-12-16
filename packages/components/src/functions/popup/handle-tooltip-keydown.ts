import type { WarButton } from '../../components/button/war-button.js';
import { getButtonRuntime } from '../../components/button/button-host.js';

/** Escape dismisses an open tooltip without leaving the button. */
export function handleTooltipKeydown(host: WarButton, event: Event): void {
  const runtime = getButtonRuntime(host);
  if ((event as KeyboardEvent).key !== 'Escape' || !runtime.tooltipOpen) return;
  runtime.tooltipOpen = false;
  runtime.tooltipDismissed = true;
  event.stopPropagation();
  host.requestUpdate();
}
