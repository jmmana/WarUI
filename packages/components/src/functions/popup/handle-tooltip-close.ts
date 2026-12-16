import type { WarButton } from '../../components/button/war-button.js';
import { getButtonRuntime } from '../../components/button/button-host.js';

/** Closes the tooltip and forgets an Escape dismissal. */
export function handleTooltipClose(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  runtime.tooltipOpen = false;
  runtime.tooltipDismissed = false;
  host.requestUpdate();
}
