/** The grid view: tiles with thumbnails, as a list box. */
import { css, html, nothing, type ReactiveController } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getItemIcon, renderIcon } from '../file-manager-icons.js';
import { renderItemRows } from '../file-manager-rows.js';
import type { FileManagerState } from '../file-manager-state.js';
import type { WarFileItem } from '../file-manager-types.js';
import { getSizeLabel } from '../file-manager-view.js';
import type * as Actions from './actions.js';

export const styles = css`
  .grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem;
  }
  .tile-row {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(var(--war-file-manager-tile-size, 8.5rem), 100%), 1fr)
    );
    gap: 0.5rem;
  }
  .tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem;
    border: 1px solid transparent;
    border-radius: var(--war-radius-md, 0.375rem);
    cursor: default;
    min-inline-size: 0;
    text-align: center;
  }
  .tile:hover {
    background: var(--fm-hover);
  }
  .tile[aria-selected='true'] {
    background: var(--fm-selected);
    border-color: var(--fm-accent);
  }
  .preview {
    display: grid;
    place-items: center;
    inline-size: 100%;
    aspect-ratio: 4 / 3;
  }
  .preview img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    border-radius: var(--war-radius-sm, 0.25rem);
  }
  .preview .icon {
    inline-size: 2.75rem;
    block-size: 2.75rem;
    stroke-width: 1.25;
  }
  .tile .label {
    max-inline-size: 100%;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
  .tile .editor,
  .tile .editor input {
    inline-size: 100%;
  }
  .tile .meta {
    color: var(--fm-muted);
    font-size: 0.8em;
  }
  .tile .check,
  .tile .more {
    position: absolute;
    inset-block-start: 0.25rem;
  }
  .tile .check {
    inset-inline-start: 0.25rem;
  }
  .tile .more {
    inset-inline-end: 0.25rem;
  }
`;

function renderTile(
  host: FileManagerState,
  item: WarFileItem,
  isSelected: boolean,
  isCurrent: boolean,
) {
  const name = host.editing?.id === item.id && host.editing;
  const actions = name ? host.loaded<typeof Actions>('actions') : undefined;
  const size = getSizeLabel(item, host.i18n.locale);
  return html`<div
    part="tile"
    class="tile item"
    role="gridcell"
    data-id=${item.id}
    draggable=${name ? 'false' : 'true'}
    tabindex=${isCurrent ? '0' : '-1'}
    aria-selected=${String(isSelected)}
    aria-label=${name ? nothing : `${item.name} ${size}`.trim()}
  >
    <span class="preview">
      ${
        item.thumbnail
          ? html`<img
              part="thumbnail"
              src=${item.thumbnail}
              alt=""
              loading="lazy"
              draggable="false"
            />`
          : renderIcon(getItemIcon(item))
      }
    </span>
    ${
      actions
        ? actions.renderEditor(host, item.name)
        : html`<bdi class="label" part="name">${item.name}</bdi>`
    }
    <span class="meta">${size}</span>
    ${host.renderCheck(item, isSelected)}${host.renderMoreButton(item)}
  </div>`;
}

/** How many tiles fit in one row of each manager. */
const columns = new WeakMap<FileManagerState, number>();

/** Tiles in one row, as the browser lays them out. */
export const getColumns = (host: FileManagerState): number =>
  columns.get(host) ?? 4;

/** Reads the number of columns again when the manager changes its width. */
export function createController(host: FileManagerState): ReactiveController {
  const measure = () => {
    const row = host.shadowRoot?.querySelector('.tile-row');
    if (!row) return;
    const tracks = getComputedStyle(row).gridTemplateColumns;
    const count = tracks.split(' ').filter(Boolean).length;
    if (!count || count === getColumns(host)) return;
    columns.set(host, count);
    host.requestUpdate();
  };
  let observer: ResizeObserver | undefined;
  return {
    hostConnected() {
      if (typeof ResizeObserver === 'undefined') return;
      observer = new ResizeObserver(measure);
      observer.observe(host);
    },
    hostUpdated: measure,
    hostDisconnected() {
      observer?.disconnect();
    },
  };
}

/** The whole grid view. */
export function render(
  host: FileManagerState,
  items: readonly WarFileItem[],
  current: string | undefined,
  draft: unknown,
) {
  const selected = new Set(host.selectedIds);
  const size = getColumns(host);
  const focused = items.findIndex((item) => item.id === current);
  const tile = (item: WarFileItem) =>
    renderTile(host, item, selected.has(item.id), item.id === current);
  return html`<div
    class="grid"
    part="grid"
    role="grid"
    aria-label=${host.label || host.message('fileManager.label')}
    aria-multiselectable=${host.selectionMode === 'multiple' ? 'true' : nothing}
  >
    ${draft}
    ${renderItemRows(host, {
      count: Math.ceil(items.length / size),
      columns: size,
      focused: focused < 0 ? -1 : Math.floor(focused / size),
      key: (row) => `row:${items[row * size]!.id}`,
      draw: (row) =>
        html`<div class="tile-row" role="row">
          ${repeat(
            items.slice(row * size, (row + 1) * size),
            (item) => item.id,
            tile,
          )}
        </div>`,
    })}
  </div>`;
}
