import { html,nothing } from 'lit';
import type { DataListHost } from './data-list-host.js';
import { getLayoutStrategy } from './layout.js';
import { treeActive } from './data-list-scroll-grouping-persist.js';
import { getEmptyStateView } from './data-list-server-query.js';

type LayoutStrategy = ReturnType<typeof getLayoutStrategy>;
type LayoutName = ReturnType<DataListHost['currentLayout']>;

/** Builds the error view with its retry button. */
export function renderErrorView(host: DataListHost, errored: boolean, errorValue: unknown) {
  const retry = () => {
    host.event('retry', { error: errorValue });
    host.error = undefined;
    host.retry();
  };
  return errored
    ? html`<div role="alert" class=${`error ${host.errorPlacement}`}>
        ${host.errorTemplate?.(errorValue, retry) ?? html`${errorValue instanceof Error ? errorValue.message : 'Unable to load items'} <button @click=${retry}>Retry</button>`}
      </div>`
    : nothing;
}

/** Resolves the content shown when the list has no rows. */
export function resolveEmptyContent(host: DataListHost) {
  const stateView = getEmptyStateView(host);
  return stateView !== undefined
    ? stateView
    : typeof host.emptyTemplate === 'function'
      ? host.emptyTemplate({
          reason: host.emptyReason || (host.filter ? 'no-results' : 'no-data'),
          query: host.filter,
        })
      : host.emptyTemplate;
}

/** Computes the inline grid track style of the list element. */
export function computeTrackStyle(host: DataListHost, layout: LayoutName, strategy: LayoutStrategy, columns: number) {
  const gap =
    layout === 'masonry' ? host.masonryOptions.gap : host.gridOptions.gap;
  const trackStyle: Record<string, string> =
    layout === 'list' && !strategy?.measure
      ? {}
      : {
          'grid-template-columns': `repeat(${columns}, minmax(0, 1fr))`,
          ...(gap === undefined ? {} : { gap: `${gap}px` }),
        };
  if (layout === 'grid' && host.gridOptions.tileAspectRatio)
    trackStyle['--_tile-ratio'] = String(host.gridOptions.tileAspectRatio);
  return trackStyle;
}

/** Resolves the aria role of the list element. */
export function resolveListRole(host: DataListHost, strategy: LayoutStrategy) {
  return treeActive(host)
    ? 'tree'
    : host.ariaRole === 'listbox' || host.ariaRole === 'feed'
      ? host.ariaRole
      : strategy?.role === 'grid'
        ? 'grid'
        : strategy?.role === 'none'
          ? 'presentation'
          : 'list';
}
