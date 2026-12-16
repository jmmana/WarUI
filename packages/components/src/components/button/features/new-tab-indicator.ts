/** New-tab indicator (`new-tab-indicator`, `new-tab-text`) on links with `target="_blank"`. */
import { html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getExplicitName } from '../button-name.js';
import type { WarButton } from '../war-button.js';

/** True when the link opens a new tab and says so. */
export function isNewTab(host: WarButton): boolean {
  return host.newTabIndicator && host.target === '_blank';
}

/** Renders the arrow and, without an explicit name, the spoken text. */
export function render(host: WarButton): unknown {
  if (!isNewTab(host)) return nothing;
  return html`<span part="new-tab" aria-hidden="true">↗</span>${getExplicitName(
    host,
  )
    ? nothing
    : html`<span class="sr-only">${host.newTabText}</span>`}`;
}

/** Loads the label feature that adds the text to the accessible name. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'label');
  return {};
}
