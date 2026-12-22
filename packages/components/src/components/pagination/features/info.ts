/** The summary text and its live region. Loaded once `show-info` is set. */
import { html, nothing } from 'lit';
import type { PaginationHost } from '../pagination-host.js';

/** Renders the summary text. */
export function render(host: PaginationHost) {
  const total = host.totalItems;
  const exact =
    host.numberNotation === 'compact' && total !== undefined
      ? new Intl.NumberFormat(host.localize.locale).format(total)
      : nothing;
  return html`<span
      part="info"
      data-placement=${host.infoPlacement}
      title=${exact}
      ><slot name="info">${host.infoText}</slot></span
    ><span class="live" role="status" aria-live=${host.announcePoliteness}
      >${host.announcement}</span
    >`;
}
