import { html, nothing } from 'lit';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { syncRows } from './virtual-scroller-groups-tree.js';
import { handleSaveView } from './virtual-scroller-scroll-restoration.js';
import { handleDefaultText } from './virtual-scroller-masonry.js';

/** Executes toggleNode for WarVirtualScroller. */
export function toggleNode(host: VirtualScrollerHost, key: unknown, open?: boolean): void {
  syncRows(host);
  const want = open ?? !host.expanded.has(key);
  host.reflow(() => {
    if (want) host.expanded.add(key);
    else host.expanded.delete(key);
  }, key);
  host.send('nodetoggle', { key, expanded: want });
  if (want) void host.loadNode(key);
  handleSaveView(host);
}

/** Executes expandToLevel for WarVirtualScroller. */
export function handleExpandToLevel(host: VirtualScrollerHost, level: number): void {
  const open = new Set<unknown>();
  const visit = (nodes: unknown[], depth: number) => {
    if (depth >= level) return;
    for (const node of nodes) {
      const kids =
        host.getChildren?.(node) ??
        (node as { children?: unknown[] } | null)?.children;
      if (kids?.length) {
        open.add(handleNodeKey(host, node));
        visit(kids, depth + 1);
      }
    }
  };
  host.reflow(() => {
    visit(host.items ?? [], 1);
    host.expanded = open;
  });
}

/** Executes loadNode for WarVirtualScroller. */
export async function loadNode(host: VirtualScrollerHost, key: unknown, force = false): Promise<void> {
  const node = host.items && host.rows?.find((r) => r.key === key)?.item;
  if (!node || !host.loadChildren) return;
  if (host.loadingNodes.has(key)) return;
  if (!force && host.loadedKids.has(key) && host.cacheChildren) return;
  if (
    (node as { children?: unknown[] }).children?.length ||
    !(
      (node as { hasChildren?: boolean }).hasChildren ??
      host.hasChildren?.(node)
    )
  )
    return;
  host.loadingNodes.add(key);
  host.failedNodes.delete(key);
  host.requestUpdate();
  try {
    const kids = await host.loadChildren(node);
    host.loadedKids.set(key, kids);
    host.loadingNodes.delete(key);
    if (host.expanded.has(key)) host.reflow(() => undefined, key);
  } catch {
    host.loadingNodes.delete(key);
    host.failedNodes.add(key);
    host.send('childrenfailed', { key });
    host.requestUpdate();
  }
}

/** Executes retryLoad for WarVirtualScroller. */
export function handleRetryLoad(host: VirtualScrollerHost, key: unknown): void {
  void host.loadNode(key, true);
}

/** Executes nodeKey for WarVirtualScroller. */
export function handleNodeKey(host: VirtualScrollerHost, node: unknown): unknown {
  if (host.getItemKey) return host.getItemKey(node, 0);
  return (node as { id?: unknown } | null)?.id ?? node;
}

/** Executes nodeContent for WarVirtualScroller. */
export function handleNodeContent(host: VirtualScrollerHost, row: WarVirtualScrollerRow, i: number,): WarVirtualScrollerTemplateResult | string {
  const body = host.renderItem
    ? host.renderItem(row.item, i)
    : handleDefaultText(host, i);
  const busy = host.loadingNodes.has(row.key);
  const failed = host.failedNodes.has(row.key);
  return html`${
    row.hasChildren
      ? html`<button
          type="button"
          class="twisty"
          tabindex="-1"
          aria-label=${row.expanded ? 'Collapse' : 'Expand'}
          @click=${(e: Event) => {
            e.stopPropagation();
            host.toggleNode(row.key);
          }}
        >
          ${row.expanded ? '▾' : '▸'}
        </button>`
      : nothing
  }${body}${busy ? html` <span class="spin" role="status">${host.t('loading')}</span>` : nothing}${
    failed
      ? html` <button type="button" @click=${() => host.retryLoad(row.key)}>
          ${host.t('retry')}
        </button>`
      : nothing
  }`;
}
