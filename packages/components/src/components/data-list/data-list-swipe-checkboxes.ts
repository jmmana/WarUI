import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import type { WarDataListQueryCondition } from './query.js';
import { triState } from './selection.js';
import type { WarDataListSelectionChange } from './types.js';
import { focusIndex } from './data-list-observers-focus.js';
import { getCommitSelection, getUserSelectAll } from './data-list-selection-commit.js';
import { selectableRow } from './data-list-selection-render.js';
import { getSelectableKeys } from './data-list-selection-render.js';

/** Executes renderMenu for WarDataList. */
export function renderMenu(host: DataListHost) {
  if (!host.menu || !host.renderContextMenu) return nothing;
  const menu = host.menu;
  const row = host.byKey.get(menu.key);
  return html`<div
    class="context-menu"
    role="menu"
    style=${styleMap({ position: 'fixed', left: `${menu.x}px`, top: `${menu.y}px` })}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') host.closeContextMenu();
    }}
  >
    ${host.renderContextMenu({ item: row?.item, key: menu.key, targetKeys: menu.targets, close: () => host.closeContextMenu() })}
  </div>`;
}

/** Executes renderSwipe for WarDataList. */
export function renderSwipe(host: DataListHost, row: Row) {
  const open =
    host.swipeOpen?.key === row.key ? host.swipeOpen.side : undefined;
  if (!open) return nothing;
  const actions =
    open === 'leading' ? host.leadingSwipeActions : host.trailingSwipeActions;
  return html`<span class=${`swipe ${open}`}
    >${actions?.map(
      (action) =>
        html`<button
          type="button"
          @click=${(event: Event) => {
            event.stopPropagation();
            host.event('swipeAction', {
              action: action.id,
              item: row.item,
              key: row.key,
            });
            host.closeSwipe();
          }}
        >
          ${action.label}
        </button>`,
    )}</span
  >`;
}

/** Executes queryActive for WarDataList. */
export function queryActive(host: DataListHost): boolean {
  return (
    !!host.sortModel?.length ||
    !!host.searchTerm ||
    (Array.isArray(host.filterModel)
      ? host.filterModel.length > 0
      : !!host.filterModel?.children.length) ||
    Object.values(host.facetSelection).some((v) => v.length > 0)
  );
}

/** Executes facetModel for WarDataList. */
export function facetModel(host: DataListHost): WarDataListQueryCondition[] {
  return Object.entries(host.facetSelection)
    .filter(([, values]) => values.length)
    .map(([field, values]) => ({ field, operator: 'in', value: values }));
}

/** Executes pruneMissing for WarDataList. */
export function pruneMissing(host: DataListHost, reason: 'immediate' | 'refresh'): void {
  if (!host.selectedKeys.length || host.allMode) return;
  const shown = new Set(host.rows.map((row) => row.key));
  const keep = host.selectedKeys.filter((key) => shown.has(key));
  if (keep.length !== host.selectedKeys.length) {
    const removed = host.selectedKeys.filter((key) => !shown.has(key));
    host.selectedKeys = keep;
    host.event('selectionChange', {
      keys: keep,
      added: [],
      removed,
      reason: 'data-removed',
      source: 'data',
    } satisfies WarDataListSelectionChange);
    void reason;
  }
}

/** Executes selectionUpdated for WarDataList. */
export function getSelectionUpdated(host: DataListHost): void {
  if (host.pruneMissingKeys === 'immediate' && host.dataState !== 'loading')
    pruneMissing(host, 'immediate');
  else if (
    host.pruneNext &&
    host.pruneMissingKeys === 'onRefresh' &&
    host.dataState === 'ready'
  ) {
    host.pruneNext = false;
    pruneMissing(host, 'refresh');
  }
  if (!host.preserveSelectionOnDataChange && host.selectedKeys.length) {
    /* selection does not survive data changes */
  }
}

/** Executes checkboxTemplate for WarDataList. */
export function getCheckboxTemplate(host: DataListHost, row: Row) {
  if (!host.checkboxSelection) return nothing;
  const selectable = selectableRow(host, row);
  if (!selectable && !host.checkboxPlaceholder) return nothing;
  if (host.renderCheckbox)
    return host.renderCheckbox(row.item, host.isSelected(row.key));
  return html`<input
    type="checkbox"
    class="select"
    part="checkbox"
    .checked=${host.isSelected(row.key)}
    ?disabled=${!selectable}
    aria-label=${`Select ${host.label(row)}`}
    aria-disabled=${String(!selectable || (host.maxSelection > 0 && host.selectedKeys.length >= host.maxSelection && !host.isSelected(row.key)))}
    tabindex="-1"
  />`;
}

/** Executes renderSelectAll for WarDataList. */
export function renderSelectAll(host: DataListHost) {
  const keys = getSelectableKeys(host, 
    host.selectAllScope === 'page' ? 'page' : 'loaded',
  );
  const state = triState(keys, host.selectedKeys);
  const total = host.totalCount ?? host.total;
  return html`<div class="selectall">
    <label
      ><input
        type="checkbox"
        class="select-all"
        .checked=${state === 'all'}
        .indeterminate=${state === 'some'}
        @change=${(event: Event) => {
          if ((event.target as HTMLInputElement).checked)
            getUserSelectAll(host, 'user');
          else {
            host.allMode = false;
            host.exceptions.clear();
            getCommitSelection(host, 
              host.selectedKeys.filter((k) => !keys.includes(k)),
              'select-all',
              'user',
            );
            host.event('selectAllChange', {
              scope: host.selectAllScope,
              count: host.selectedCount,
              checked: false,
            });
          }
        }}
      />${host.selectAllLabel}</label
    ><span class="count" role="status">${host.selectedCount} selected</span
    >${host.selectAllScope === 'dataset' && state === 'all' && total !== undefined && total > keys.length && !host.allMode ? html`<button type="button" class="banner" @click=${() => host.selectAllDataset()}>Select all ${total}</button>` : nothing}
  </div>`;
}

/** Executes selectionBarTemplate for WarDataList. */
export function getSelectionBarTemplate(host: DataListHost) {
  if (!host.selectedCount) return nothing;
  const total = host.totalCount ?? host.total ?? host.rows.length;
  const context = {
    count: host.selectedCount,
    total,
    keys: [...host.selectedKeys],
    clear: () => host.clearSelection(),
  };
  return html`<div
    class=${`selection-bar ${host.selectionBarPosition}`}
    role="region"
    aria-label="Selection"
  >
    ${
      host.renderSelectionBar
        ? host.renderSelectionBar(context)
        : html`${context.count} selected
            <button
              type="button"
              @click=${() => {
                host.clearSelection();
                focusIndex(host, 0);
              }}
            >
              Clear
            </button>`
    }
  </div>`;
}
