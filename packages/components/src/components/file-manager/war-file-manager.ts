import { html, nothing } from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  renderNotice,
  renderPath,
  renderStatus,
  renderToolbar,
  setTreeOpen,
} from './file-manager-chrome.js';
import { renderContent } from './file-manager-content.js';
import {
  handleDragEnd,
  handleDragLeave,
  handleDragOver,
  handleDragStart,
  handleDrop,
} from './file-manager-dnd.js';
import { FileManagerInteraction } from './file-manager-interaction.js';
import { LONG_FOLDER } from './file-manager-rows.js';
import { fileManagerStyles } from './file-manager-styles.js';

export type * from './file-manager-types.js';

/**
 * Folders and files of an application: a tree, a path, a list or grid view,
 * selection, search, create, rename, delete, move, copy, download and upload.
 * The data is `items` (with `children`) or a `provider`; the element never
 * talks to a server itself. Each change is a cancelable event, then the
 * provider method, if there is one. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-file-manager
 *
 * @slot toolbar-start - Before the built-in commands.
 * @slot toolbar-end - After the built-in commands.
 * @slot empty - Replaces the text of an empty folder.
 * @slot details - The application's content about the one selected item.
 * @csspart base - The whole manager.
 * @csspart toolbar - The toolbar.
 * @csspart command - A toolbar button.
 * @csspart search - The search box.
 * @csspart breadcrumb - The folder path.
 * @csspart crumb - A step of the path.
 * @csspart tree-pane - The side that holds the folder tree.
 * @csspart splitter - The handle that resizes the folder tree.
 * @csspart details - The pane about the selected item.
 * @csspart preview - The image or icon of the selected item.
 * @csspart content - The side that holds the files.
 * @csspart list - The list view.
 * @csspart header - The column headers.
 * @csspart row - A row of the list.
 * @csspart grid - The grid view.
 * @csspart tile - A tile of the grid.
 * @csspart name - The name of an item.
 * @csspart thumbnail - The image of a tile.
 * @csspart checkbox - The selection box of an item.
 * @csspart more - The button that opens the menu of an item.
 * @csspart uploads - The upload panel.
 * @csspart upload - One upload.
 * @csspart notice - A problem that is not about reading the folder.
 * @csspart error - The folder could not be read.
 * @csspart retry - A Retry button.
 * @csspart loading - Text shown while a folder is read.
 * @csspart empty - Text of a folder with nothing to show.
 * @csspart status - Counts under the content.
 * @cssprop --war-file-manager-height - Height of the manager.
 * @cssprop --war-file-manager-tree-width - Width of the folder tree.
 * @cssprop --war-file-manager-details-width - Width of the details pane.
 * @cssprop --war-file-manager-row-height - Height of a row.
 * @cssprop --war-file-manager-tile-size - Smallest width of a tile.
 * @cssprop --war-file-manager-selected - Background of a selected item.
 * @fires {CustomEvent<WarFileFolderDetail>} war-folder-change - Cancelable; another folder is about to show.
 * @fires {CustomEvent<WarFileSelectionDetail>} war-selection-change - The selection changed.
 * @fires {CustomEvent<WarFileOpenDetail>} war-file-open - Cancelable; a file was opened.
 * @fires {CustomEvent<WarFileCreateDetail>} war-create-folder - Cancelable.
 * @fires {CustomEvent<WarFileRenameDetail>} war-rename - Cancelable.
 * @fires {CustomEvent<WarFileItemsDetail>} war-delete - Cancelable; after the confirmation.
 * @fires {CustomEvent<WarFileTransferDetail>} war-move - Cancelable.
 * @fires {CustomEvent<WarFileTransferDetail>} war-copy - Cancelable.
 * @fires {CustomEvent<WarFileItemsDetail>} war-download - Cancelable.
 * @fires {CustomEvent<WarFileUploadDetail>} war-upload - Cancelable; files passed the limits.
 * @fires {CustomEvent<{file: File, folderId: string, item: unknown}>} war-upload-complete - The provider stored a file.
 * @fires {CustomEvent<WarFileErrorDetail>} war-error - A provider method failed.
 * @fires {CustomEvent<{view: string}>} war-view-change - The user changed the view.
 * @fires {CustomEvent<{sortBy: string, sortDirection: string}>} war-sort-change - The user changed the order.
 */
export class WarFileManager extends FileManagerInteraction {
  static override styles = [WarElement.styles, fileManagerStyles];
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override features = defineFeatures({
    grid: {
      props: { view: 'list' },
      load: () => import('./features/grid.js'),
    },
    tree: { props: {}, load: () => import('./features/tree.js') },
    actions: { props: {}, load: () => import('./features/actions.js') },
    details: {
      props: { details: false },
      load: () => import('./features/details.js'),
    },
    dialogs: { props: {}, load: () => import('./features/dialogs.js') },
    menu: { props: {}, load: () => import('./features/menu.js') },
    upload: { props: {}, load: () => import('./features/upload.js') },
    virtual: { props: {}, load: () => import('./features/virtual.js') },
  });

  #hasKeptFocus = false;
  #hasAskedForTree = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => this.source.abort());
    // A reconnected element reads again what was still on its way.
    if (this.hasUpdated) this.requestUpdate();
  }

  override willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed);
    this.source.sync(this.items, this.provider);
    // The server never connects an element, so it never asks the provider.
    if (this.isConnected) {
      this.source.ensure(this.folderId);
      if (changed.has('folderId') || changed.has('provider'))
        void this.source.loadPath(this.folderId);
    }
    this.#hasKeptFocus = !!this.shadowRoot?.activeElement?.matches('.item');
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    this.#syncFocus();
    if (this.getVisibleItems().length > LONG_FOLDER && !this.loaded('virtual'))
      void this.withPart('virtual', () => {});
    if (!this.hideTree && !this.#hasAskedForTree) {
      this.#hasAskedForTree = true;
      void this.withPart('tree', () => {});
    }
  }

  /** Focuses the current item when asked, or when the focused one has gone. */
  #syncFocus(): void {
    const lost =
      this.#hasKeptFocus && !this.shadowRoot?.activeElement?.matches('.item');
    if (!this.wantsFocus && !lost) return;
    if (this.editing || this.dialog) return;
    const item = this.renderRoot.querySelector<HTMLElement>(
      '.item[tabindex="0"]',
    );
    if (!item && this.source.folder(this.folderId).status === 'loading') return;
    this.wantsFocus = false;
    (item ?? this.renderRoot.querySelector<HTMLElement>('.content'))?.focus();
  }

  #renderTreePane() {
    if (this.hideTree) return nothing;
    return html`<div
      class="tree-pane ${this.isTreeOpen ? 'open' : ''}"
      part="tree-pane"
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Escape' && this.isTreeOpen)
          void setTreeOpen(this, false);
      }}
    >
      ${this.renderFeature('tree')}
    </div>`;
  }

  #renderContentPane() {
    const folder = this.source.folder(this.folderId);
    return html`<div
      class="content"
      part="content"
      tabindex="-1"
      aria-busy=${folder.status === 'loading' || this.isBusy ? 'true' : nothing}
      @pointerdown=${this.handlePointerDown}
      @click=${this.handleClick}
      @dblclick=${this.handleDoubleClick}
      @contextmenu=${this.handleContextMenu}
      @keydown=${this.handleKeydown}
      @focusin=${this.handleFocus}
    >
      ${renderContent(this)}
    </div>`;
  }

  override render() {
    const count = this.getVisibleItems().length;
    return html`<div
      part="base"
      class="base"
      role="group"
      aria-label=${this.label || this.message('fileManager.label')}
      @dragstart=${(event: DragEvent) => handleDragStart(this, event)}
      @dragover=${(event: DragEvent) => handleDragOver(this, event)}
      @dragleave=${(event: DragEvent) => handleDragLeave(this, event)}
      @dragend=${() => handleDragEnd(this)}
      @drop=${(event: DragEvent) => handleDrop(this, event)}
    >
      ${renderToolbar(this)}${renderPath(this)}${renderNotice(this)}
      <div class="body">
        ${this.#renderTreePane()} ${this.#renderContentPane()}
        ${
          this.details
            ? html`<div class="details-pane" part="details">
                ${this.renderFeature('details')}
              </div>`
            : nothing
        }
      </div>
      ${this.renderFeature('upload')}${renderStatus(this, count)}
      ${this.renderFeature('menu')}${this.renderFeature('dialogs')}
      <input
        type="file"
        multiple
        hidden
        accept=${this.accept || nothing}
        @change=${this.handleFileInput}
      />
    </div>`;
  }
}

defineWarElement('file-manager', WarFileManager);

declare global {
  interface HTMLElementTagNameMap {
    'war-file-manager': WarFileManager;
  }
}
