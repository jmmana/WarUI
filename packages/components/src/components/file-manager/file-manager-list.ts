/** The list view: a grid of rows with sortable columns. */
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type * as Actions from './features/actions.js';
import { getItemIcon, renderIcon } from './file-manager-icons.js';
import { PAGE, type FileManagerState } from './file-manager-state.js';
import type { WarFileItem, WarFileSortKey } from './file-manager-types.js';
import {
  getDateLabel,
  getSizeLabel,
  getTypeLabel,
} from './file-manager-view.js';

const COLUMNS: readonly WarFileSortKey[] = ['name', 'type', 'size', 'modified'];

/** The button that draws the next page of a long folder. */
export function renderMore(host: FileManagerState, count: number) {
  if (count <= host.limit) return nothing;
  return html`<button
    type="button"
    class="link show-more"
    part="show-more"
    @click=${() => {
      host.limit += PAGE;
      host.requestUpdate();
    }}
  >
    ${host.message('fileManager.showMore')}
  </button>`;
}

function renderHeader(host: FileManagerState, column: WarFileSortKey) {
  const active = host.sortBy === column;
  const order = host.sortDirection === 'asc' ? 'ascending' : 'descending';
  return html`<div
    role="columnheader"
    class="cell ${column}"
    aria-sort=${active ? order : nothing}
  >
    <button type="button" part="sort" @click=${() => host.sortOn(column)}>
      ${host.message(`fileManager.${column}`)}
      <span class="arrow ${active ? host.sortDirection : ''}">
        ${active ? renderIcon('up') : nothing}
      </span>
    </button>
  </div>`;
}

function renderRow(
  host: FileManagerState,
  item: WarFileItem,
  isSelected: boolean,
  isCurrent: boolean,
) {
  const editing = host.editing?.id === item.id && host.editing;
  const actions = editing ? host.loaded<typeof Actions>('actions') : undefined;
  const locale = host.i18n.locale;
  return html`<div
    part="row"
    class="row item"
    role="row"
    data-id=${item.id}
    draggable=${editing ? 'false' : 'true'}
    tabindex=${isCurrent ? '0' : '-1'}
    aria-selected=${
      host.selectionMode === 'none' ? nothing : String(isSelected)
    }
  >
    <div role="gridcell" class="cell name">
      ${host.renderCheck(item, isSelected)}${renderIcon(getItemIcon(item))}
      ${
        actions
          ? actions.renderEditor(host, item.name)
          : html`<bdi class="label" part="name">${item.name}</bdi>`
      }
    </div>
    <div role="gridcell" class="cell type">
      <bdi>${getTypeLabel(item, host.message)}</bdi>
    </div>
    <div role="gridcell" class="cell size">
      <bdi>${getSizeLabel(item, locale)}</bdi>
    </div>
    <div role="gridcell" class="cell modified">
      <bdi>${getDateLabel(item, locale)}</bdi>
    </div>
    <div role="gridcell" class="cell actions">
      ${host.renderMoreButton(item)}
    </div>
  </div>`;
}

/** The whole list view. */
export function renderList(
  host: FileManagerState,
  items: readonly WarFileItem[],
  current: string | undefined,
  draft: unknown,
) {
  const selected = new Set(host.selectedIds);
  return html`<div
      class="list"
      part="list"
      role="grid"
      aria-label=${host.label || host.message('fileManager.label')}
      aria-multiselectable=${
        host.selectionMode === 'multiple' ? 'true' : nothing
      }
    >
      <div role="row" class="row head" part="header">
        ${COLUMNS.map((column) => renderHeader(host, column))}
        <div role="columnheader" class="cell actions"></div>
      </div>
      ${draft}
      ${repeat(
        items.slice(0, host.limit),
        (item) => item.id,
        (item) =>
          renderRow(host, item, selected.has(item.id), item.id === current),
      )}
    </div>
    ${renderMore(host, items.length)}`;
}
