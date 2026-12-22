import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarPaginationVariant } from './pagination-types.js';
import './pagination-constants.js';
import { hasFeatureFailed, loadFailedFeatures } from '../../base/feature-failure.js';
import type { PaginationHost } from './pagination-host.js';

/** Draws the load-more button with the `more` feature, or a Retry notice if it failed to load. */
export function renderMore(host: PaginationHost, variant: WarPaginationVariant) {
  return hasFeatureFailed(host, 'more')
    ? renderLoadError(host, true)
    : host.renderFeature('more', variant);
}

/** Draws the summary text with the `info` feature. */
export function renderInfo(host: PaginationHost) {
  // The slotted summary is the user's: it shows even if the feature never loads.
  const drawn = host.renderFeature('info');
  return drawn !== nothing
    ? drawn
    : html`<span part="info"><slot name="info">${host.infoText}</slot></span>`;
}

/** Executes renderSize for WarPagination. */
export function renderSize(host: PaginationHost) {
  return host.renderFeature('size');
}

/** Executes renderJumper for WarPagination. */
export function renderJumper(host: PaginationHost) {
  return host.renderFeature('jumper');
}

/** Renders the page items as a list, with the summary item in the compact variant. */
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

/** Renders the message of a failed page or control load with its retry button. */
function renderLoadError(host: PaginationHost, isBroken: boolean) {
  return host.error || isBroken
    ? html`<span part="error" role="alert"
        >${host.text('paginationLoadError')}
        <button
          type="button"
          @click=${() => void (isBroken ? loadFailedFeatures(host) : host.retry())}
        >
          ${host.text('paginationRetry')}
        </button></span
      >`
    : nothing;
}

/** Renders the pager, or nothing when it is set to hide. */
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
  const error = renderLoadError(
    host,
    (host.showPageSizeSelector && hasFeatureFailed(host, 'size')) ||
      (host.showQuickJumper && hasFeatureFailed(host, 'jumper')),
  );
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
