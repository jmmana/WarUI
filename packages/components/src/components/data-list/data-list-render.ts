import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { DataListHost } from './data-list-host.js';
import { renderAnnouncers,renderLayoutToggle,renderLoadFooter,renderViewportButtons } from './data-list-render-footer.js';
import { renderGroupedBody,renderMasonryBody,renderPlainBody } from './data-list-render-rows.js';
import { computeTrackStyle,renderErrorView,resolveEmptyContent,resolveListRole } from './data-list-render-states.js';
import { getLayoutStrategy } from './layout.js';
import { handleListScroll } from './data-list-loading-pages.js';
import { skeletons } from './data-list-render-body.js';
import { newItemsIndicator } from './data-list-scroll-grouping-persist.js';
import { renderSelectAll, getSelectionBarTemplate, renderMenu } from './data-list-swipe-checkboxes.js';

type LayoutName = ReturnType<DataListHost['currentLayout']>;
type RenderState = {
  layout: LayoutName;
  strategy: ReturnType<typeof getLayoutStrategy>;
  context: { total: number; visibleCount: number; layout: LayoutName };
  errored: boolean;
  showSkeleton: boolean;
  errorView: unknown;
  empty: unknown;
  body: unknown;
  trackStyle: Record<string, string>;
};

/** Picks the rows that are visible in the current window. */
function pickVisibleRows(host: DataListHost, grouped: boolean) {
  return host.virtualize && !host.rangeMode && !grouped
    ? host.rows.slice(host.viewportStart, host.viewportStart + host.viewportCount)
    : host.rows;
}

/** Builds the row body for the grouped, masonry or plain layout. */
function buildBody(host: DataListHost, layout: LayoutName, grouped: boolean, visible: ReturnType<typeof pickVisibleRows>, columns: number) {
  if (grouped) return renderGroupedBody(host, layout);
  if (layout === 'masonry') return renderMasonryBody(host, visible, columns, layout);
  return renderPlainBody(host, visible, layout);
}

/** Computes everything the template needs from the host. */
function computeRenderState(host: DataListHost): RenderState {
  const layout = host.currentLayout();
  const strategy = getLayoutStrategy(layout);
  const grouped = !!host.display && layout !== 'masonry';
  const visible = pickVisibleRows(host, grouped);
  const errored = host.dataState === 'error' || host.error != null;
  const errorValue = host.error ?? host.loadError;
  const hideRows =
    errored && host.errorPlacement === 'replace' && !host.keepStaleOnError;
  const columns = host.columns();
  return {
    layout,
    strategy,
    context: {
      total: host.total ?? host.rows.length,
      visibleCount: visible.length,
      layout,
    },
    errored,
    showSkeleton:
      (host.dataState === 'loading' && host.showLoading && !host.loadingMore) ||
      (host.loading && !host.rows.length),
    errorView: renderErrorView(host, errored, errorValue),
    empty: resolveEmptyContent(host),
    body: hideRows ? nothing : buildBody(host, layout, grouped, visible, columns),
    trackStyle: computeTrackStyle(host, layout, strategy, columns),
  };
}

/** Renders the list element with skeleton, error, rows and empty state. */
function renderListElement(host: DataListHost, state: RenderState) {
  const { layout, errored, showSkeleton, errorView, empty, body } = state;
  return html`<div
        role=${resolveListRole(host, state.strategy)}
        class=${`list ${layout}`}
        style=${styleMap(state.trackStyle)}
        aria-label=${host.headerTemplate ? nothing : (host.getAttribute('aria-label') ?? 'Items')}
        aria-multiselectable=${host.ariaRole === 'listbox' && host.selectionMode === 'multiple' ? 'true' : nothing}
        aria-orientation=${host.orientation === 'horizontal' ? 'horizontal' : nothing}
        aria-activedescendant=${host.focusModel === 'activedescendant' && host.activeKey !== undefined ? `item-${String(host.activeKey)}` : nothing}
        aria-labelledby=${host.headerTemplate ? 'header' : nothing}
        aria-busy=${String(host.dataState === 'loading' || (host.loading && !host.rows.length))}
        @scroll=${(event: Event) => handleListScroll(host, event)}
      >
        ${showSkeleton ? html`<div role="status" class="skeletons"><span class="sr-only">Loading</span>${skeletons(host, layout)}</div>` : nothing}
        ${errored && host.errorPlacement === 'replace' ? errorView : nothing}
        ${errored && host.errorPlacement === 'inline' ? errorView : nothing}
        ${body} ${host.renderFeature('indexbar')}
        ${!host.rows.length && !showSkeleton && !errored ? html`<div class="empty">${empty}</div>` : nothing}
      </div>`;
}

/** Renders the scroller with toolbar, header, list and footer template. */
function renderScroller(host: DataListHost, state: RenderState) {
  const { layout, context, errored, errorView } = state;
  return html`<div
      class="scroller"
      data-density=${host.currentDensity()}
      data-layout=${layout}
      data-sized=${host.sizeMode}
      data-motion=${host.isReducedMotion() ? 'reduce' : 'full'}
      style=${styleMap(host.transitions ? { '--_dur': `${host.transitions.duration ?? 200}ms`, '--_ease': host.transitions.easing ?? 'ease' } : {})}
      @scroll=${(event: Event) => handleListScroll(host, event)}
    >
      ${host.searchable || host.showSortSelector || host.showActiveFilters || host.facets?.length ? host.renderFeature('toolbar') : nothing}
      ${host.renderFeature('pager', 'top')}
      ${host.showSelectAllCheckbox ? renderSelectAll(host) : nothing}
      ${host.selectionBarPosition !== 'bottom' ? getSelectionBarTemplate(host) : nothing}
      ${host.headerTemplate ? html`<div class=${`header${host.stickyHeader ? ' sticky' : ''}`} id="header" part="header">${host.headerTemplate(context)}</div>` : nothing}
      ${errored && host.errorPlacement === 'banner' ? errorView : nothing}
      ${renderListElement(host, state)}
      ${host.footerTemplate ? html`<div class=${`footer-template${host.stickyFooter ? ' sticky' : ''}`} part="footer">${host.footerTemplate(context)}</div>` : nothing}
    </div>`;
}

/** Executes render for WarDataList. */
export function render(host: DataListHost) {
  const state = computeRenderState(host);
  return html` ${(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV && host.itemKey === undefined ? html`<small>Index keys: set itemKey to preserve identity when reordering.</small>` : nothing}
    ${renderScroller(host, state)}
    ${renderLoadFooter(host)}
    ${renderViewportButtons(host)}
    ${host.renderFeature('pager', 'bottom')} ${newItemsIndicator(host)}
    ${host.selectionBarPosition === 'bottom' ? getSelectionBarTemplate(host) : nothing}
    ${renderMenu(host)}
    ${renderLayoutToggle(host, state.layout)}
    ${renderAnnouncers(host)}`;
}
