import { html, nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Renders what an empty list shows while its source loads or after it failed. */
export function renderSourceState(host: AutocompleteHost): unknown {
  if (host.source?.state === 'loading')
    return host.source.showLoading
      ? html`<div part="empty loading" role="presentation">
          ${host.loadingTemplate?.() ?? host.loadingText}
        </div>`
      : nothing;
  if (host.source?.state !== 'error') return nothing;
  return host.errorTemplate
    ? html`<div part="empty error" role="presentation">
        ${host.errorTemplate(host.source.error, () => host.source?.retry())}
      </div>`
    : html`<div part="empty error" role="presentation">
        ${host.errorText}
        <button
          part="retry"
          type="button"
          tabindex="-1"
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => host.source?.retry()}
        >
          ${host.retryText}
        </button>
      </div>`;
}
