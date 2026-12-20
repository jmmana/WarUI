import { html, nothing } from 'lit';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleRetryAfterError } from './virtual-scroller-data-source.js';
import { handleAllShown } from './virtual-scroller-selection.js';
import { handleFound } from './virtual-scroller-click-handling.js';
import { handleDefaultText } from './virtual-scroller-masonry.js';

/** Executes renderRefresh for WarVirtualScroller. */
export function renderRefresh(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.pullToRefresh || (!host.pullState?.dy && !host.refreshing))
    return nothing;
  const pull = host.pullState?.dy ?? 0;
  return html`<div
    class="refresh"
    part="refresh-indicator"
    role="status"
    ?data-ready=${pull >= host.pullThreshold}
    ?data-refreshing=${host.refreshing}
  >
    ${
      host.renderRefreshIndicator?.({ pull, refreshing: host.refreshing }) ??
      (host.refreshing
        ? (host.messages?.refreshing ?? 'Refreshing')
        : pull >= host.pullThreshold
          ? (host.messages?.release ?? 'Release to refresh')
          : (host.messages?.pull ?? 'Pull to refresh'))
    }
  </div>`;
}

/** Executes footerContent for WarVirtualScroller. */
export function handleFooterContent(host: VirtualScrollerHost, row: WarVirtualScrollerRow,): WarVirtualScrollerTemplateResult | string {
  const items = (host.items ?? []).filter((item, i) => {
    const levels = Array.isArray(host.groupBy)
      ? host.groupBy
      : [host.groupBy!];
    return levels.every((f, l) => f(item, i) === row.path[l]);
  });
  const aggregate = host.groupAggregate?.(items);
  return (
    host.renderGroupFooter?.({
      key: virtualScrollerGroupId(row.path),
      count: row.count ?? 0,
      items,
      aggregate,
    }) ??
    `${row.count} ${aggregate === undefined ? '' : `${aggregate as string | number}`}`
  );
}

/** Executes renderStyleLink for WarVirtualScroller. */
export function renderStyleLink(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  return host.styleInjection === 'link' && host.styleHref
    ? html`<link
        rel="stylesheet"
        href=${host.styleHref}
        nonce=${host.nonce || nothing}
      />`
    : nothing;
}

/** Executes renderStates for WarVirtualScroller. */
export function renderStates(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  const reason = host.emptyReason;
  if (host.error && !host.isLoading)
    return html`<div
      class="state"
      part="error"
      role="status"
      aria-live="polite"
      data-kind="listerror"
    >
      <slot name="error">${host.error}</slot>
      <button type="button" @click=${() => handleRetryAfterError(host)}>
        ${host.t('retry')}
      </button>
    </div>`;
  if (reason)
    return html`<div
      class="state"
      part="empty"
      role="status"
      aria-live="polite"
      tabindex=${host.role === 'feed' ? '0' : nothing}
    >
      ${
        host.renderEmpty?.({ reason }) ??
        html`<slot name="empty"
          >${host.t(reason === 'filtered' ? 'noResults' : 'noData')}</slot
        >`
      }
    </div>`;
  if (
    host.fetchRange &&
    !host.src.done &&
    host.src.getCacheState().some((b) => b.status === 'error')
  )
    return html`<div class="state" part="error" role="alert">
      ${host.t('failed')}
      <button type="button" @click=${() => host.src.retryFailed()}>
        ${host.t('retry')}
      </button>
    </div>`;
  if (host.isLoading || (host.skeleton && host.fetchRange && !host.src.done))
    return html`<div
      class="state"
      part="loading loader"
      role="status"
      aria-live="polite"
      data-edge=${host.loaderPosition === 'start' || (host.hasMoreBefore && !host.hasMore) ? 'start' : 'end'}
    >
      ${host.renderLoading?.() ?? html`<slot name="loader">${host.t('loading')}</slot>`}
    </div>`;
  if (!host.hasMore && host.renderEnd && host.totalItems)
    return html`<div class="state" part="end">${host.renderEnd()}</div>`;
  return nothing;
}

/** Executes renderFallback for WarVirtualScroller. */
export function renderFallback(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  const strategy = host.fallbackStrategy;
  if (!strategy || host.fetchRange) return nothing;
  const big = host.totalItems > host.renderAllThreshold;
  return html`<div class="fallback" part="fallback">
    ${
      strategy === 'render-all'
        ? html`<button
              type="button"
              class="fallbacktoggle"
              aria-pressed=${String(handleAllShown(host))}
              aria-describedby=${big ? `${host.uid}-big` : nothing}
              ?disabled=${big}
              @click=${host.toggleAll}
            >
              ${host.t('showAll')}
            </button>
            ${
              big
                ? html`<span id="${host.uid}-big"
                    >${host.t('showAllTooLarge')}</span
                  >`
                : nothing
            }`
        : nothing
    }
    ${
      strategy === 'search-box' || big
        ? html`<input
              type="search"
              class="fallbacksearch"
              aria-label=${host.t('search')}
              @input=${host.onSearchInput}
            /><span class="fallbackcount" role="status"
              >${host.found ? host.t('searchResult', { count: host.found }) : ''}</span
            >`
        : nothing
    }
  </div>`;
}

/** Executes renderFound for WarVirtualScroller. */
export function renderFound(host: VirtualScrollerHost, indices: number[],): WarVirtualScrollerTemplateResult | typeof nothing {
  const total = host.totalItems;
  if (
    host.fallbackStrategy !== 'hidden-until-found' ||
    host.fetchRange ||
    total > host.renderAllThreshold
  )
    return nothing;
  const mounted = new Set(indices);
  const out: WarVirtualScrollerTemplateResult[] = [];
  for (let i = 0; i < total; i++)
    if (!mounted.has(i))
      out.push(
        html`<div
          class="found"
          hidden="until-found"
          data-found=${i}
          @beforematch=${() => handleFound(host, i)}
        >
          ${host.getItemText?.(host.itemAt(i), i) ?? handleDefaultText(host, i)}
        </div>`,
      );
  return html`${out}`;
}
