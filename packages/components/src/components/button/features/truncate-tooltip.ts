/**
 * Full-label tooltip shown on hover or focus while the label is truncated.
 * Loaded by `truncate-tooltip`.
 */
import { html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import {
  getButtonId,
  getButtonRuntime,
  getSlottedLabelText,
  syncDescribedBy,
} from '../button-host.js';
import { applyTooltipListeners, buttonTooltipStyles } from '../button-tooltip.js';
import type { WarButton } from '../war-button.js';

export const styles = buttonTooltipStyles;

/** Renders the full label while it is truncated. */
export function render(host: WarButton): unknown {
  const runtime = getButtonRuntime(host);
  const text = host.label.trim() || getSlottedLabelText(host);
  if (!host.truncateTooltip || !runtime.isLabelTruncated || !text)
    return nothing;
  return html`<span
    part="tooltip"
    id=${getButtonId(host)}
    role="tooltip"
    data-describes="1"
    ?hidden=${!runtime.tooltipOpen}
    >${text}</span
  >`;
}

/** Measures truncation through the overflow feature and wires the tooltip. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'overflow');
  return {
    updated() {
      applyTooltipListeners(host);
      syncDescribedBy(host);
    },
  };
}
