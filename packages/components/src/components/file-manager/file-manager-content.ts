/** What fills the content pane: loading, error, empty, list or grid. */
import { html, nothing } from 'lit';
import type * as Actions from './features/actions.js';
import type * as Grid from './features/grid.js';
import { renderIcon } from './file-manager-icons.js';
import { renderList } from './file-manager-list.js';
import type { FileManagerState } from './file-manager-state.js';

/** The row or tile where the name of a new folder is typed. */
function renderDraft(host: FileManagerState) {
  if (!host.editing || host.editing.id !== undefined) return nothing;
  const actions = host.loaded<typeof Actions>('actions');
  if (!actions) return nothing;
  const isGrid = host.view === 'grid';
  const name = html`${renderIcon('folder')}${actions.renderEditor(host, '')}`;
  return isGrid
    ? html`<div class="tile-row" role="row">
        <div class="tile" part="tile" role="gridcell">${name}</div>
      </div>`
    : html`<div class="row" part="row" role="row">
        <div class="cell name" role="gridcell">${name}</div>
      </div>`;
}

const renderMessage = (text: unknown, part: string) =>
  html`<div part=${part} class="message">${text}</div>`;

/** The content of the folder on screen. */
export function renderContent(host: FileManagerState) {
  const folder = host.source.folder(host.folderId);
  const items = host.getVisibleItems();
  const isDrafting = host.editing && host.editing.id === undefined;
  if (folder.status === 'error')
    return html`<div part="error" class="message" role="alert">
      ${host.message('fileManager.loadError')}
      <button type="button" part="retry" @click=${() => void host.refresh()}>
        ${host.message('fileManager.retry')}
      </button>
    </div>`;
  if (!items.length && !isDrafting) {
    if (folder.status === 'loading')
      return renderMessage(host.message('fileManager.loading'), 'loading');
    return host.query
      ? renderMessage(host.message('fileManager.noMatches'), 'empty')
      : renderMessage(
          html`<slot name="empty">${host.message('fileManager.empty')}</slot>`,
          'empty',
        );
  }
  const current = items.some((item) => item.id === host.focusedId)
    ? host.focusedId
    : (items.find((item) => host.selectedIds.includes(item.id))?.id ??
      items[0]?.id);
  if (host.view !== 'grid')
    return renderList(host, items, current, renderDraft(host));
  const grid = host.loaded<typeof Grid>('grid');
  return grid
    ? grid.render(host, items, current, renderDraft(host))
    : renderMessage(host.message('fileManager.loading'), 'loading');
}
