import { applyFindStep } from '../search-box-query.js';
import { msg } from '../search-box-api.js';
import type { SearchBoxHost } from '../search-box-host.js';
import { html, nothing } from 'lit';


/** Renders the match count and the previous and next buttons. */
export function render(host: SearchBoxHost) {
  if (!host.findIn || !host.value) return nothing;
  const { current, total } = host.findState;
  return html`<div class="find" part="find">
    <span>${msg(host, 'searchBoxFindCount', { current, total })}</span>
    <button
      type="button"
      aria-label=${msg(host, 'searchBoxFindPrevious')}
      ?disabled=${!total}
      @click=${() => applyFindStep(host, -1)}
    >
      ↑
    </button>
    <button
      type="button"
      aria-label=${msg(host, 'searchBoxFindNext')}
      ?disabled=${!total}
      @click=${() => applyFindStep(host, 1)}
    >
      ↓
    </button>
  </div>`;
}
