import { html,nothing } from 'lit';
import { isPlaceholder } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import type { WarDataListItem,WarDataListKey,WarDataListSelectionDescriptor } from './types.js';
import { syncFollowFocus } from './data-list-observers-focus.js';

/** Executes renderAfterRow for WarDataList. */
export function renderAfterRow(host: DataListHost, row: Row) {
  const state = host.childState.get(row.key);
  const open = host.detailTemplate && host.detailOpen.has(row.key);
  return html`${
    open
      ? html`<div
          class="detail"
          role="region"
          id=${`detail-${String(row.key)}`}
          aria-label=${`Details for ${host.label(row)}`}
        >
          ${host.detailTemplate!(row.item, { key: row.key, index: row.index })}
        </div>`
      : nothing
  }${
    state?.status === 'loading'
      ? html`<div
          class="child-status"
          role="status"
          data-level=${row.node ? row.node.level + 1 : 0}
        >
          Loading children
        </div>`
      : nothing
  }${
    state?.status === 'error'
      ? html`<div class="child-status" role="alert">
          Could not load children
          <button type="button" @click=${() => host.retryChildren(row.key)}>
            Retry
          </button>
        </div>`
      : nothing
  }${
    state?.status === 'done' &&
    state.hasMore &&
    host.expandedNodes.has(row.key)
      ? html`<div class="child-status">
          <button
            type="button"
            @click=${() => host.loadMoreChildren(row.key)}
          >
            Load more children
          </button>
        </div>`
      : nothing
  }`;
}

/** Executes treeKeys for WarDataList. */
export function handleTreeKeys(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  const node = row.node;
  if (!node) return false;
  const expanded = host.expandedNodes.has(row.key);
  const focusRow = (target?: Row) => {
    if (!target) return;
    syncFollowFocus(host, target.index);
    void host.updateComplete.then(() =>
      host.shadowRoot
        ?.querySelector<HTMLElement>(`[data-index="${target.index}"]`)
        ?.focus(),
    );
  };
  switch (event.key) {
    case 'ArrowRight':
      event.preventDefault();
      if (node.hasChildren && !expanded) host.toggleNode(row.key, true);
      else if (node.hasChildren) focusRow(host.rows[row.index + 1]);
      return true;
    case 'ArrowLeft':
      event.preventDefault();
      if (node.hasChildren && expanded) host.toggleNode(row.key, false);
      else if (node.parentKey !== undefined)
        focusRow(host.byKey.get(node.parentKey));
      return true;
    case '*':
      event.preventDefault();
      for (const sibling of host.rows.filter(
        (r) =>
          r.node &&
          r.node.level === node.level &&
          r.node.parentKey === node.parentKey,
      ))
        if (sibling.node!.hasChildren) host.toggleNode(sibling.key, true);
      return true;
    default:
      return false;
  }
}

/** Executes disabled for WarDataList. */
export function disabled(host: DataListHost, row: Row): boolean {
  if (isPlaceholder(row.item)) return true;
  return (
    !!host.disabledKeys?.includes(row.key) ||
    !!host.isItemDisabled?.(row.item)
  );
}

/** Executes selectableRow for WarDataList. */
export function selectableRow(host: DataListHost, row: Row): boolean {
  return (
    !host.disabled(row) &&
    host.selectionMode !== 'none' &&
    (host.isItemSelectable?.(row.item) ?? true)
  );
}

/** Executes selectableKeys for WarDataList. */
export function getSelectableKeys(host: DataListHost, scope: 'page' | 'loaded' | 'dataset' = 'loaded',): WarDataListKey[] {
  let pool = host.rows;
  if (
    scope === 'page' &&
    host.pagingMode !== 'pages' &&
    host.pageSize > 0 &&
    host.page !== undefined
  )
    pool = pool.slice(
      host.page * host.pageSize,
      (host.page + 1) * host.pageSize,
    );
  return pool.filter((row) => selectableRow(host, row)).map((row) => row.key);
}

/** Executes isSelected for WarDataList. */
export function isSelected(host: DataListHost, key: WarDataListKey): boolean {
  return host.allMode
    ? !host.exceptions.has(key)
    : host.selectedKeys.includes(key);
}

/** Executes getSelectedKeys for WarDataList. */
export function getSelectedKeys(host: DataListHost): WarDataListKey[] {
  return [...host.selectedKeys];
}

/** Executes getSelectedItems for WarDataList. */
export function getSelectedItems(host: DataListHost): WarDataListItem[] {
  return host.rows
    .filter((row) => host.isSelected(row.key))
    .map((row) => row.item);
}

/** Computes selectedCount for WarDataList. */
export function selectedCount(host: DataListHost): number {
  return host.allMode
    ? Math.max(
        0,
        (host.totalCount ?? host.total ?? host.rows.length) -
          host.exceptions.size,
      )
    : host.selectedKeys.length;
}

/** Executes getSelectionAnchor for WarDataList. */
export function getSelectionAnchor(host: DataListHost): WarDataListKey | undefined {
  return host.anchorKey;
}

/** Executes getHiddenSelectedCount for WarDataList. */
export function getHiddenSelectedCount(host: DataListHost): number {
  const shown = new Set(host.rows.map((row) => row.key));
  return host.selectedKeys.filter((key) => !shown.has(key)).length;
}

/** Executes getSelectionDescriptor for WarDataList. */
export function getSelectionDescriptor(host: DataListHost): WarDataListSelectionDescriptor {
  return {
    all: host.allMode,
    keys: host.allMode ? [] : [...host.selectedKeys],
    exceptions: [...host.exceptions],
    filter: host.filter,
    count: host.selectedCount,
  };
}
