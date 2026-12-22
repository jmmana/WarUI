/** The pane about the selected item, with a slot for the application. */
import { css, html } from 'lit';
import { getItemIcon, renderIcon } from '../file-manager-icons.js';
import type { FileManagerState } from '../file-manager-state.js';
import type { WarFileItem } from '../file-manager-types.js';
import {
  getDateLabel,
  getSizeLabel,
  getTypeLabel,
} from '../file-manager-view.js';

export const styles = css`
  .details-body {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.75rem;
  }
  .details-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: 1em;
  }
  .details-preview {
    display: grid;
    place-items: center;
    block-size: 8rem;
  }
  .details-preview img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }
  .details-preview .icon {
    inline-size: 4rem;
    block-size: 4rem;
    stroke-width: 1;
  }
  .details-name {
    overflow-wrap: anywhere;
    font-weight: 600;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.25rem 0.75rem;
    margin: 0;
  }
  dt {
    color: var(--fm-muted);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;

function renderItem(host: FileManagerState, item: WarFileItem) {
  const locale = host.i18n.locale;
  const rows = [
    ['type', getTypeLabel(item, host.message)],
    ['size', getSizeLabel(item, locale)],
    ['modified', getDateLabel(item, locale)],
  ];
  return html`<div class="details-preview" part="preview">
      ${
        item.thumbnail
          ? html`<img src=${item.thumbnail} alt="" />`
          : renderIcon(getItemIcon(item))
      }
    </div>
    <bdi class="details-name">${item.name}</bdi>
    <dl>
      ${rows
        .filter(([, value]) => value)
        .map(
          ([key, value]) =>
            html`<dt>${host.message(`fileManager.${key}`)}</dt>
              <dd><bdi>${value}</bdi></dd>`,
        )}
    </dl>
    <slot name="details"></slot>`;
}

/** What is known about the selection. */
export function render(host: FileManagerState) {
  const items = host.getSelectedItems();
  const title = host.message('fileManager.details');
  return html`<section class="details-body" aria-label=${title}>
    <h2 class="details-head">
      ${title}
      <button
        type="button"
        class="small"
        aria-label=${host.message('fileManager.closeDetails')}
        @click=${() => {
          host.details = false;
        }}
      >
        ${renderIcon('close')}
      </button>
    </h2>
    ${
      items.length === 1
        ? renderItem(host, items[0]!)
        : html`<p>
            ${
              items.length
                ? host.message('fileManager.selected', { count: items.length })
                : host.message('fileManager.noSelection')
            }
          </p>`
    }
  </section>`;
}
