import { html, nothing } from 'lit';
import { virtualScrollerGroupId } from './virtual-scroller-groups.js';
import type { WarVirtualScrollerGroup, WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { handleReduced } from './virtual-scroller-scroll-animation.js';
import { handleContent } from './virtual-scroller-search.js';

/** Executes getStickyInset for WarVirtualScroller. */
export function getStickyInset(host: VirtualScrollerHost): number {
  if (!host.rows || !handleStickyVisible(host)) return host.stickyOffsetTop;
  let inset = host.stickyOffsetTop;
  for (let i = 0; i < host.pinnedItems && i < host.rows.length; i++)
    inset += host.sizeOf(i);
  if (host.stickyHeaders)
    inset += host.stackHeaders().reduce(
      (n, g) => n + host.sizeOf(g.start),
      0,
    );
  return inset;
}

/** Executes insetFor for WarVirtualScroller. */
export function handleInsetFor(host: VirtualScrollerHost, index: number): number {
  const row = host.rows?.[index];
  if (!row || host.tree) return host.stickyOffsetTop;
  const path = row.kind === 'header' ? row.path.slice(0, -1) : row.path;
  let inset = host.stickyOffsetTop;
  for (let i = 0; i < host.pinnedItems && i < host.rows!.length; i++)
    inset += host.sizeOf(i);
  if (host.stickyHeaders)
    inset += host.stackHeaders(path).reduce(
      (n, g) => n + host.sizeOf(g.start),
      0,
    );
  return inset;
}

/** Executes stickyVisible for WarVirtualScroller. */
export function handleStickyVisible(host: VirtualScrollerHost): boolean {
  return host.scrollOffset >= host.padStart;
}

/** Executes stackHeaders for WarVirtualScroller. */
export function handleStackHeaders(host: VirtualScrollerHost, path: unknown[] = host.activePath,): WarVirtualScrollerGroup[] {
  if (!path.length || host.tree) return [];
  const levels = Math.max(1, host.stickyLevels);
  const shown = Math.min(levels, path.length);
  const picks: WarVirtualScrollerGroup[] = [];
  const from = host.stackMode === 'replace-deepest-only' ? shown - 1 : 0;
  for (let l = from; l < shown; l++) {
    const g = host.groupList.find(
      (x) => x.key === virtualScrollerGroupId(path.slice(0, l + 1)),
    );
    if (g) picks.push(g);
  }
  return picks;
}

/** Emits the active group change when the top row's group path changed. */
function syncActiveGroup(host: VirtualScrollerHost, rows: NonNullable<VirtualScrollerHost['rows']>): void {
  const top =
    rows[
      Math.min(rows.length - 1, handleRangeOf(host).visibleStart + host.pinnedItems)
    ];
  const path = top?.path ?? [];
  if (path.join('\u0001') === host.activePath.join('\u0001')) return;
  host.activePath = path;
  host.send('activegroupchange', {
    key: path.length ? virtualScrollerGroupId(path) : undefined,
    path,
  });
  host.requestUpdate();
}

/** Computes how far the next header pushes the stuck header up. */
function computePushOffset(host: VirtualScrollerHost, rows: NonNullable<VirtualScrollerHost['rows']>, last: { start: number; path: unknown[] } | undefined, inset: number): number {
  if (host.stickyTransition !== 'push' || !last || handleReduced(host)) return 0;
  const height = host.sizeOf(last.start);
  const bottom = host.scrollOffset + inset;
  const range = handleRangeOf(host);
  for (
    let i = Math.max(last.start + 1, range.visibleStart);
    i < Math.min(rows.length, range.visibleEnd + 1);
    i++
  ) {
    const row = rows[i]!;
    if (row.kind === 'header' && row.level <= last.path.length - 1) {
      const overlap = bottom - host.offsetOf(i);
      return overlap > 0 ? Math.min(height, overlap) : 0;
    }
  }
  return 0;
}

/** Executes trackSticky for WarVirtualScroller. */
export function handleTrackSticky(host: VirtualScrollerHost): void {
  if (!host.rows || host.tree) return;
  syncActiveGroup(host, host.rows);
  const last = host.stackHeaders().at(-1);
  const inset = host.getStickyInset();
  if (inset !== host.lastInset) {
    host.lastInset = inset;
    host.send('stickystackchange', { height: inset });
  }
  const push = computePushOffset(host, host.rows, last, inset);
  if (push !== host.pushPx) {
    host.pushPx = push;
    const height = last ? host.sizeOf(last.start) : 1;
    const progress = height ? push / height : 0;
    if (progress !== host.lastProgress) {
      host.lastProgress = progress;
      host.send('stickyprogress', { progress });
    }
    host.requestUpdate();
  }
}

/** Executes renderSticky for WarVirtualScroller. */
export function renderSticky(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.rows || host.tree || !handleStickyVisible(host)) return nothing;
  const pins = Array.from(
    { length: Math.min(host.pinnedItems, host.rows.length) },
    (_, i) => i,
  );
  const stack = host.stickyHeaders ? host.stackHeaders() : [];
  if (!pins.length && !stack.length) return nothing;
  return html`<div class="sticky" part="sticky">
    ${pins.map(
      (i) =>
        html`<div class="pin" data-index=${i} data-pinned>
          ${handleContent(host, i, false)}
        </div>`,
    )}
    ${stack.map(
      (g, n) =>
        html`<div
          class="stack"
          part="sticky-header"
          data-level=${g.path.length - 1}
          ?data-last=${n === stack.length - 1}
        >
          ${handleHeaderContent(host, host.rows![g.start]!, true)}
        </div>`,
    )}
  </div>`;
}

/** Executes headerContent for WarVirtualScroller. */
export function handleHeaderContent(host: VirtualScrollerHost, row: WarVirtualScrollerRow, sticky: boolean,): WarVirtualScrollerTemplateResult | string {
  const id = virtualScrollerGroupId(row.path);
  const info = {
    key: id,
    path: row.path,
    level: row.level,
    count: row.count ?? 0,
    expanded: row.expanded ?? true,
    sticky,
  };
  return (
    host.renderGroupHeader?.(info) ??
    html`${host.collapsible ? html`<span aria-hidden="true">${info.expanded ? '▾' : '▸'}</span> ` : nothing}${String(row.path.at(-1))}
      <small>${info.count}</small>`
  );
}
