import type { WarButton } from '../../components/button/war-button.js';
import { getButtonRuntime, isSoftDisabled } from '../../components/button/button-host.js';

/** Opens the tooltip when the label is truncated or a soft-disabled reason exists. */
export function handleTooltipOpen(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  const hasText =
    (host.truncateTooltip && runtime.isLabelTruncated) ||
    (isSoftDisabled(host) && Boolean(host.disabledReason));
  if (!hasText || runtime.tooltipDismissed) return;
  runtime.tooltipOpen = true;
  host.requestUpdate();
}
