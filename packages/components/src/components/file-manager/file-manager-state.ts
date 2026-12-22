import { en } from '@warlockcode/warui-core/i18n/messages/file-manager';
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { loadFeature } from '../../base/features.js';
import { registerMessages } from '../../base/messages.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { ConflictAnswer } from './file-manager-names.js';
import { renderIcon } from './file-manager-icons.js';
import { isAllowed, isOffered } from './file-manager-permissions.js';
import { FileManagerProperties } from './file-manager-properties.js';
import { FileSource, isFolder } from './file-manager-source.js';
import type {
  WarFileAction,
  WarFileItem,
  WarFileSortKey,
} from './file-manager-types.js';
import { getVisibleItems } from './file-manager-view.js';

registerMessages('file-manager', 'en', en);

/** A name being typed: a new folder when `id` is undefined. */
export interface FileEdit {
  id: string | undefined;
  error: string;
}

export type FileDialog =
  | { kind: 'delete'; items: WarFileItem[] }
  | { kind: 'move' | 'copy'; items: WarFileItem[] }
  | FileConflict;

/** The question about a name that is already taken. */
export interface FileConflict {
  kind: 'conflict';
  name: string;
  canReplace: boolean;
  /** Taken names still to be asked about. */
  remaining: number;
  done: (answer: ConflictAnswer | undefined) => void;
}

export interface FileClipboard {
  mode: 'move' | 'copy';
  items: WarFileItem[];
}

/** Data, navigation and selection, shared by the element and its features. */
export class FileManagerState extends FileManagerProperties {
  /** @internal */
  readonly source = new FileSource(
    () => this.requestUpdate(),
    (error) => this.fire('error', { action: 'list', error }),
  );
  /** @internal */
  readonly i18n = new LocalizeController(this);
  readonly #live = new LiveRegionController(this);
  #visible: { key: unknown[]; list: WarFileItem[] } | undefined;

  /** @internal Item that holds the tab stop. */
  focusedId: string | undefined;
  /** @internal */
  anchorId: string | undefined;
  /** @internal */
  wantsFocus = false;
  /** @internal The folder tree is open over the content, on a narrow screen. */
  isTreeOpen = false;
  /** @internal */
  editing: FileEdit | undefined;
  /** @internal */
  dialog: FileDialog | undefined;
  /** @internal */
  clipboard: FileClipboard | undefined;
  /** @internal A problem shown above the content, with its way to try again. */
  notice: { key: string; retry?: () => void } | undefined;
  /** @internal */
  isBusy = false;

  /** @internal Text of a message, in the current language. */
  message = (key: string, values?: Record<string, string | number>): string =>
    this.i18n.message(key, values);

  /** @internal */
  announce(text: string): void {
    this.#live.announce(text);
  }

  /** @internal */
  fire<T>(name: string, detail: T, cancelable = false): boolean {
    return this.emit(name, detail, { cancelable });
  }

  /** The items on screen, filtered and sorted. */
  getVisibleItems(): readonly WarFileItem[] {
    const state = this.source.folder(this.folderId);
    const key = [
      state.items,
      this.source.version,
      this.query,
      this.sortBy,
      this.sortDirection,
      this.i18n.locale,
    ];
    if (this.#visible?.key.every((value, at) => value === key[at]))
      return this.#visible.list;
    const list = getVisibleItems(state.items, {
      query: this.query,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection,
      locale: this.i18n.locale,
      message: this.message,
    });
    this.#visible = { key, list };
    return list;
  }

  /** The selected items of the folder on screen, in screen order. */
  getSelectedItems(): WarFileItem[] {
    const selected = new Set(this.selectedIds);
    return this.getVisibleItems().filter((item) => selected.has(item.id));
  }

  /** @internal The known items with these ids. */
  getItems(ids: readonly string[]): WarFileItem[] {
    return ids.flatMap((id) => this.source.item(id) ?? []);
  }

  /** @internal The user's change of selection. */
  select(ids: readonly string[]): void {
    this.selectedIds = [...ids];
    const items = this.getItems(ids);
    this.fire('selection-change', { selectedIds: [...ids], items });
    this.announce(
      this.message('fileManager.selected', { count: items.length }),
    );
  }

  /** Selects every item on screen, when several can be selected. */
  selectAll(): void {
    if (this.selectionMode === 'multiple')
      this.select(this.getVisibleItems().map((item) => item.id));
  }

  clearSelection(): void {
    if (this.selectedIds.length) this.select([]);
  }

  /** Shows a folder; `war-folder-change` may cancel it. */
  openFolder(folderId: string): boolean {
    if (this.isTreeOpen) {
      this.isTreeOpen = false;
      this.wantsFocus = true;
      this.requestUpdate();
    }
    if (folderId === this.folderId) return false;
    if (!this.fire('folder-change', { folderId }, true)) return false;
    this.folderId = folderId;
    this.query = '';
    this.editing = undefined;
    const content = this.shadowRoot?.querySelector('.content');
    if (content) content.scrollTop = 0;
    this.clearSelection();
    return true;
  }

  /** Reads the folder on screen again. */
  async refresh(): Promise<void> {
    if (!this.source.isRemote) this.source.reset();
    else await this.source.load(this.folderId);
    this.requestUpdate();
  }

  /** @internal Opens a folder, or asks the application to open a file. */
  openItem(item: WarFileItem): void {
    if (item.permissions?.open === false || this.permissions?.open === false)
      return;
    if (!isFolder(item)) this.fire('file-open', { item }, true);
    else if (this.openFolder(item.id)) this.wantsFocus = true;
  }

  /** @internal */
  isOffered(action: WarFileAction): boolean {
    return isOffered(this, action);
  }

  /** @internal Allowed for these items, and by the folder that receives new content. */
  isAllowed(
    action: WarFileAction,
    items: readonly WarFileItem[] = [],
  ): boolean {
    const receives = action === 'upload' || action === 'create-folder';
    const folder = receives ? this.source.item(this.folderId) : undefined;
    return isAllowed(this, action, folder ? [folder] : items);
  }

  /** @internal Changes the sort column, or its direction. */
  sortOn(key: WarFileSortKey): void {
    this.sortDirection =
      this.sortBy === key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.sortBy = key;
    this.fire('sort-change', {
      sortBy: key,
      sortDirection: this.sortDirection,
    });
  }

  /** @internal The module of a part, once loaded. */
  loaded<T>(name: string): T | undefined {
    return this.feature<T>(name);
  }

  /** @internal The box that selects one item with the pointer. */
  renderCheck(item: WarFileItem, isSelected: boolean) {
    if (this.selectionMode !== 'multiple') return nothing;
    return html`<input
      type="checkbox"
      class="check"
      part="checkbox"
      tabindex="-1"
      aria-label=${this.message('fileManager.select', { name: item.name })}
      .checked=${live(isSelected)}
    />`;
  }

  /** @internal The button that opens the menu of one item. */
  renderMoreButton(item: WarFileItem) {
    return html`<button
      type="button"
      class="small more"
      part="more"
      tabindex="-1"
      aria-haspopup="menu"
      aria-label=${this.message('fileManager.more', { name: item.name })}
    >
      ${renderIcon('more')}
    </button>`;
  }

  /**
   * @internal Loads a part and uses it; a failed load shows a notice whose
   * Retry button tries the same thing again.
   */
  async withPart<T>(name: string, use: (part: T) => unknown): Promise<void> {
    const part = await loadFeature<T>(this, name);
    if (part) {
      if (this.notice?.key === 'fileManager.featureError')
        this.notice = undefined;
      await use(part);
    } else
      this.notice = {
        key: 'fileManager.featureError',
        retry: () => void this.withPart(name, use),
      };
    this.requestUpdate();
  }
}
