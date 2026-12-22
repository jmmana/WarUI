/** What shows when the items, picker or footer chunk failed to load. */
import { html } from 'lit';
import { loadFailedFeatures } from '../../base/feature-failure.js';
import { handleItemChoice } from './popover-choices.js';
import type { PopoverHost } from './popover-host.js';

/** The items as plain buttons. */
export function renderPlainItems(host: PopoverHost) {
  return html`<div part="content">
    ${host.items!.map(
      (item) =>
        html`<button
          type="button"
          ?disabled=${item.disabled}
          @click=${() => handleItemChoice(host, item)}
        >
          ${item.label}
        </button>`,
    )}
  </div>`;
}

/** A notice with Retry, for the parts too heavy to stand in for. */
export function renderRetryNotice(host: PopoverHost) {
  return html`<div part="error" role="alert">
    ${host.text('popoverError')}
    <button type="button" @click=${() => loadFailedFeatures(host)}>
      ${host.text('popoverRetry')}
    </button>
  </div>`;
}
