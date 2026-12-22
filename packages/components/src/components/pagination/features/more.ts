/** The `load-more` and `infinite` button. Loaded once `variant` or `breakpoints` is set. */
import { html, nothing } from 'lit';
import type { WarPaginationVariant } from '../pagination-types.js';
import type { PaginationHost } from '../pagination-host.js';

/** Renders the load-more button. */
export function render(host: PaginationHost, variant: WarPaginationVariant) {
  const done = host.clampPage(host.page) >= host.pageCount;
  return html`${
      variant === 'infinite' && !done && !host.loading && !host.error
        ? html`<span class="sentinel">&nbsp;</span>`
        : nothing
    }<button
      type="button"
      part="more"
      ?disabled=${done || host.disabled || host.loading}
      @click=${() => host.loadMore()}
    >
      ${host.text(host.loading ? 'paginationLoading' : 'paginationLoadMore')}
    </button>`;
}
