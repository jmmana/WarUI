/** Pointer, context menu and key events of the content. */
import type * as Menu from './features/menu.js';
import type * as Upload from './features/upload.js';
import {
  focusItem,
  handleItemKey,
  selectItem,
} from './file-manager-keyboard.js';
import { FileManagerState } from './file-manager-state.js';

/** The element of the item an event happened on. */
const getItemElement = (event: Event): HTMLElement | null =>
  (event.target as HTMLElement).closest<HTMLElement>('.item[data-id]');

export class FileManagerInteraction extends FileManagerState {
  #isTouch = false;

  protected handlePointerDown(event: PointerEvent): void {
    this.#isTouch = event.pointerType === 'touch';
  }

  protected handleClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const row = getItemElement(event);
    if (!row) {
      if (!target.closest('button, input, [role="row"]')) this.clearSelection();
      return;
    }
    const id = row.dataset['id']!;
    const item = this.source.item(id);
    if (!item) return;
    this.focusedId = id;
    if (target.closest('.more')) {
      const box = target.closest('.more')!.getBoundingClientRect();
      this.openContextMenu(box.left, box.bottom, item.id);
    } else if (target.closest('.check'))
      selectItem(this, id, { toggle: true, range: event.shiftKey });
    else if (this.#isTouch && !this.selectedIds.length) this.openItem(item);
    else {
      selectItem(this, id, {
        toggle: this.#isTouch || event.ctrlKey || event.metaKey,
        range: event.shiftKey,
      });
      focusItem(this, id);
    }
    this.requestUpdate();
  }

  protected handleDoubleClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('.check, .more')) return;
    const item = this.source.item(getItemElement(event)?.dataset['id'] ?? '');
    if (item) this.openItem(item);
  }

  /** Opens the menu for an item (selecting it) or for the folder itself. */
  protected openContextMenu(x: number, y: number, id?: string): void {
    if (id) this.focusedId = id;
    if (id && !this.selectedIds.includes(id)) selectItem(this, id, {});
    const ids = id
      ? this.selectedIds.includes(id)
        ? this.selectedIds
        : [id]
      : [];
    void this.withPart<typeof Menu>('menu', (part) =>
      part.openMenu(this, x, y, ids),
    );
  }

  protected handleContextMenu(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('input:not(.check)')) return;
    event.preventDefault();
    const row = getItemElement(event);
    const box = (
      row ?? (event.currentTarget as HTMLElement)
    ).getBoundingClientRect();
    const byKeyboard = !event.clientX && !event.clientY;
    this.openContextMenu(
      byKeyboard ? box.left + 24 : event.clientX,
      byKeyboard ? box.top + 24 : event.clientY,
      row?.dataset['id'],
    );
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing) return;
    const target = event.target as HTMLElement;
    if (!target.classList.contains('item')) return;
    const id = target.dataset['id']!;
    if (
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10')
    ) {
      event.preventDefault();
      const box = target.getBoundingClientRect();
      this.openContextMenu(box.left + 24, box.top + 24, id);
    } else if (handleItemKey(this, event, id)) event.preventDefault();
  }

  protected handleFocus(event: FocusEvent): void {
    const id = getItemElement(event)?.dataset['id'];
    if (id === undefined || id === this.focusedId) return;
    this.focusedId = id;
    this.requestUpdate();
  }

  protected handleFileInput(event: Event): void {
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (files.length) this.upload(files);
  }

  /** Uploads files into the folder on screen, within the limits. */
  upload(files: readonly File[]): void {
    const folderId = this.folderId;
    void this.withPart<typeof Upload>('upload', (part) =>
      part.addFiles(this, files, folderId),
    );
  }
}
