import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarPaginationVariant } from './pagination-types.js';
import './pagination-constants.js';
import type { PaginationHost } from './pagination-host.js';

/** Executes renderMore for WarPagination. */
export function renderMore(host: PaginationHost, variant: WarPaginationVariant) {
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

/** Executes renderInfo for WarPagination. */
export function renderInfo(host: PaginationHost) {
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

/** Executes renderSize for WarPagination. */
export function renderSize(host: PaginationHost) {
  return host.renderFeature('size');
}

/** Executes renderJumper for WarPagination. */
export function renderJumper(host: PaginationHost) {
  return host.renderFeature('jumper');
}

/** Renders the page items as a list, with the summary item in the compact variant. @exception default-path */
function renderItemList(host: PaginationHost, items: PaginationHost['items']) {
  return html`<ul @keydown=${(event: KeyboardEvent) => host.onKeydown(event)}>
        ${repeat(
          items,
          (item) => `${item.type}-${item.page ?? ''}`,
          (item) =>
            item.type === 'summary'
              ? html`<li part="summary">
                  ${host.text('paginationPageOf', {
                    page: host.pageText(host.clampPage(host.page)),
                    count: host.pageText(host.pageCount),
                  })}
                </li>`
              : host.renderItem(item),
        )}
      </ul>`;
}

/** Renders the load error message with its retry button. @exception default-path */
function renderLoadError(host: PaginationHost) {
  return host.error
    ? html`<span part="error" role="alert"
        >${host.text('paginationLoadError')}
        <button type="button" @click=${() => void host.retry()}>
          ${host.text('paginationRetry')}
        </button></span
      >`
    : nothing;
}

/** Executes render for WarPagination. @exception default-path */
export function render(host: PaginationHost) {
  if (host.isEmpty && host.hideWhenEmpty) return nothing;
  if (host.hideOnSinglePage && host.pageCount <= 1) return nothing;
  const rule = host.activeBreakpoint;
  const variant = rule?.variant ?? host.variant;
  const more = variant === 'load-more' || variant === 'infinite';
  const items = host.items;
  if (variant === 'compact')
    items.splice(items.findIndex((item) => item.type === 'previous') + 1, 0, {
      type: 'summary',
    });
  const list = more ? host.renderMore(variant) : renderItemList(host, items);
  const busy = host.loading || host.pending ? 'true' : nothing;
  const pager = host.landmark
    ? html`<nav part="nav" aria-label=${host.name()} aria-busy=${busy}>
        ${list}
      </nav>`
    : html`<div part="nav" aria-busy=${busy}>${list}</div>`;
  const error = renderLoadError(host);
  const layout = rule?.layout ?? host.layout;
  if (
    !host.showInfo &&
    !host.showPageSizeSelector &&
    !host.showQuickJumper &&
    !host.error
  )
    return pager;
  const parts: Record<string, () => unknown> = {
    info: () => (host.showInfo ? host.renderInfo() : nothing),
    size: () => (host.showPageSizeSelector ? host.renderSize() : nothing),
    pager: () => pager,
    jumper: () => (host.showQuickJumper ? host.renderJumper() : nothing),
  };
  return html`<div class="root" part="root">
    ${layout.split(',').map((name) => parts[name.trim()]?.())}${error}
  </div>`;
}
