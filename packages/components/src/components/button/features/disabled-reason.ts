/**
 * Tooltip with the reason a soft-disabled button cannot be used.
 * Loaded by `disabled-reason`.
 */
import { html, nothing } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import {
  getButtonId,
  getButtonRuntime,
  isSoftDisabled,
  syncDescribedBy,
} from '../button-host.js';
import { applyTooltipListeners, buttonTooltipStyles } from '../button-tooltip.js';
import type { WarButton } from '../war-button.js';

export const styles = buttonTooltipStyles;

/** Renders the reason while the button is soft-disabled. */
export function render(host: WarButton): unknown {
  const runtime = getButtonRuntime(host);
  if (!isSoftDisabled(host) || !host.disabledReason) return nothing;
  return html`<span
    part="tooltip"
    id=${`${getButtonId(host)}-reason`}
    role="tooltip"
    data-describes="3"
    ?hidden=${!runtime.tooltipOpen}
    >${host.disabledReason}</span
  >`;
}

/** Wires the tooltip and the description link. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      applyTooltipListeners(host);
      syncDescribedBy(host);
    },
  };
}
