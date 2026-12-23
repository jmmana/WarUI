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

/** Loads more when the sentinel of the `infinite` variant scrolls into view. */
export function syncSentinel(host: PaginationHost): void {
  const target = host.shadowRoot?.querySelector('.sentinel') ?? undefined;
  if (target === host.watched) return;
  host.sentinel?.disconnect();
  host.watched = target;
  if (!target || typeof IntersectionObserver === 'undefined') return;
  host.sentinel = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) host.loadMore();
  });
  host.sentinel.observe(target);
}
