import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type TemplateResult, nothing, html } from 'lit';
import { childrenStateOf } from './grouplazy.js';
import { msg } from './paging-state.js';
import { type TreeHost, type Key, expandedOf, internal, parentKeys, decor, flattenTree, treeVisible } from './grouptree-visibility.js';

/** Sets expansion and emits itemToggle once per change. */
export function setItemExpanded(
  host: TreeHost,
  keys: Key[],
  expanded: boolean,
  source: 'user' | 'api',
): void {
  const open = expandedOf(host);
  const changed = keys.filter((key) => open.has(key) !== expanded);
  if (!changed.length) return;
  for (const key of changed) {
    if (expanded) {
      open.add(key);
      if (host.treeData?.loadChildren)
        dataViewFeatures.loadChildren?.(host, key);
    } else {
      open.delete(key);
      dataViewFeatures.cancelChildren?.(host, key);
    }
    host.emit('item-toggle', { key, expanded, source });
  }
  if (!host.expandedItems) internal.set(host, open);
  host.requestUpdate();
}


/** Expands every ancestor of an item and scrolls it into view. */
function openToItem(host: TreeHost, key: Key, drawn = false): void {
  const map = parentKeys.get(host);
  if (!map?.has(key)) {
    // Asked before the tree was drawn: try once more after the next draw.
    if (!drawn)
      void (host as { updateComplete?: Promise<unknown> }).updateComplete?.then(() =>
        openToItem(host, key, true),
      );
    return;
  }
  const chain: Key[] = [];
  for (let at = map.get(key) ?? null; at !== null; at = map.get(at) ?? null)
    chain.push(at);
  setItemExpanded(host, chain, true, 'api');
  void (host as { updateComplete?: Promise<unknown> }).updateComplete?.then(
    () => {
      host.shadowRoot
        ?.querySelector<HTMLElement>(
          `[data-war-row][data-key="${CSS.escape(String(key))}"]`,
        )
        ?.scrollIntoView?.({ block: 'nearest' });
    },
  );
}


export function treeRowAttributes(
  host: TreeHost,
  key: Key,
): {
  level?: number;
  expanded?: string;
  size?: number;
  position?: number;
  indent?: string;
} {
  const d = decor.get(host)?.get(key);
  if (!d || !host.treeData) return {};
  return {
    level: d.depth + 1,
    expanded: d.hasChildren ? String(d.expanded) : undefined,
    size: d.size,
    position: d.position,
    indent: `${d.depth * (host.treeData.indent ?? 20)}px`,
  };
}


/** Draws the expander of a tree row, or its loading, empty or retry state. */
export function renderTreeToggle(
  host: TreeHost,
  key: Key,
): TemplateResult | typeof nothing {
  const d = decor.get(host)?.get(key);
  if (!d || !host.treeData) return nothing;
  const state = childrenStateOf(host, key);
  if (state === 'loading' || state === 'error')
    return html`<span part="tree-indent"
      >${
        state === 'loading'
          ? html`<span part="tree-loading" role="status">${msg(host, 'group.loading', 'Loading')}</span>`
          : html`<button
              type="button"
              part="tree-retry"
              @click=${(event: Event) => {
                event.stopPropagation();
                dataViewFeatures.reloadChildren?.(host, key);
              }}
            >
              ${msg(host, 'group.retry', 'Retry')}
            </button>`
      }</span
    >`;
  if (state === 'empty' && d.expanded)
    return html`<span part="tree-indent"><span part="tree-empty" role="status">${msg(host, 'empty.title', 'No items')}</span></span>`;
  return html`<span
    part="tree-indent"
    data-lines=${String(!!host.treeData.lines)}
    >${
      d.hasChildren
        ? html`<button
            type="button"
            part="tree-toggle"
            aria-label=${d.expanded ? msg(host, 'group.collapse', 'Collapse') : msg(host, 'group.expand', 'Expand')}
            @click=${(event: Event) => {
              event.stopPropagation();
              setItemExpanded(host, [key], !d.expanded, 'user');
            }}
          >
            ${d.expanded ? '▾' : '▸'}
          </button>`
        : nothing
    }</span
  >`;
}


registerDataViewFeatures({
  flattenTree,
  treeVisible,
  setItemExpanded,
  expandToItem: openToItem,
  treeRowAttributes,
  renderTreeToggle,
});

export { openToItem as expandToItem };
