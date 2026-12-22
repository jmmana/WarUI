/** The grid view: tiles with thumbnails, as a list box. */
import { css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getItemIcon, renderIcon } from '../file-manager-icons.js';
import { renderMore } from '../file-manager-list.js';
import type { FileManagerState } from '../file-manager-state.js';
import type { WarFileItem } from '../file-manager-types.js';
import { getSizeLabel } from '../file-manager-view.js';
import type * as Actions from './actions.js';

export const styles = css`
  .grid {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--war-file-manager-tile-size, 8.5rem), 1fr)
    );
    gap: 0.5rem;
    padding: 0.75rem;
    align-content: start;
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
  return html`<div
    part="tile"
    class="tile item"
    role="option"
    data-id=${item.id}
    draggable=${name ? 'false' : 'true'}
    tabindex=${isCurrent ? '0' : '-1'}
    aria-selected=${String(isSelected)}
    aria-label=${name ? nothing : item.name}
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
    <span class="meta">${getSizeLabel(item, host.i18n.locale)}</span>
    ${host.renderCheck(item, isSelected)}${host.renderMoreButton(item)}
  </div>`;
}

/** The whole grid view. */
export function render(
  host: FileManagerState,
  items: readonly WarFileItem[],
  current: string | undefined,
  draft: unknown,
) {
  const selected = new Set(host.selectedIds);
  return html`<div
      class="grid"
      part="grid"
      role="listbox"
      aria-label=${host.label || host.message('fileManager.label')}
      aria-multiselectable=${
        host.selectionMode === 'multiple' ? 'true' : nothing
      }
    >
      ${draft}
      ${repeat(
        items.slice(0, host.limit),
        (item) => item.id,
        (item) =>
          renderTile(host, item, selected.has(item.id), item.id === current),
      )}
    </div>
    ${renderMore(host, items.length)}`;
}
