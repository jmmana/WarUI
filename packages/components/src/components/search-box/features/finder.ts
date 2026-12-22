import { stepFind } from '../search-box-query.js';
import { msg } from '../search-box-api.js';
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;

export function render(host: Host) {
  if (!host.findIn || !host.value) return nothing;
  const { current, total } = host.findState;
  return html`<div class="find" part="find">
    <span>${msg(host, 'searchBoxFindCount', { current, total })}</span>
    <button
      type="button"
      aria-label=${msg(host, 'searchBoxFindPrevious')}
      ?disabled=${!total}
      @click=${() => stepFind(host, -1)}
    >
      ↑
    </button>
    <button
      type="button"
      aria-label=${msg(host, 'searchBoxFindNext')}
      ?disabled=${!total}
      @click=${() => stepFind(host, 1)}
    >
      ↓
    </button>
  </div>`;
}
