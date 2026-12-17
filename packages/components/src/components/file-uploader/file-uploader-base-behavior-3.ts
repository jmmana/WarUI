import { selectAll, removeSelected, retrySelected, bulkEdit, updateItem, removeItem, undo, finishRemove, retry, clear } from './file-uploader-items.js';
import { getFileUploaderHost } from './file-uploader-host.js';
import { missingGroups } from './file-uploader-validation.js';
import { type WarFileUploaderItem } from './file-uploader-types.js';
import { onChange, onDragOver, onDragLeave, onDrop, onDialogKey } from './file-uploader-interaction.js';
import { renderItem, renderName, renderThumb } from './file-uploader-render-item.js';
import { renderDialog } from './file-uploader-render-dialog.js';
import { renderQuota, renderSummary, renderLists, render } from './file-uploader-render.js';
import { FileUploaderBaseBehavior2 } from './file-uploader-base-behavior-2.js';

/** Behavior group 3 of the file-uploader. */
export class FileUploaderBaseBehavior3 extends FileUploaderBaseBehavior2 {
  selectAll(selected = true): void { selectAll(getFileUploaderHost(this), selected); }

  /** Removes every ticked row. */
  removeSelected(): void { removeSelected(getFileUploaderHost(this)); }

  retrySelected(): void { retrySelected(getFileUploaderHost(this)); }

  /** Sets metadata on several rows at once; all rows when `ids` is omitted. */
  bulkEdit(patch: Record<string, string>, ids?: readonly string[]): void { bulkEdit(getFileUploaderHost(this), patch, ids); }

  /** Group ids that are required and still empty. */
  get missingGroups(): string[] { return missingGroups(getFileUploaderHost(this)); }

  /** Changes the status, progress or error of one row. */
  updateItem(id: string, patch: Partial<WarFileUploaderItem>): void { updateItem(getFileUploaderHost(this), id, patch); }

  /** Removes one row. */
  removeItem(id: string): void { removeItem(getFileUploaderHost(this), id); }

  /** Restores a row removed during `undoWindow`. */
  undo(id: string): void { undo(getFileUploaderHost(this), id); }

  protected finishRemove(id: string): void { finishRemove(getFileUploaderHost(this), id); }

  /** Puts a failed row back to pending and asks the application to retry. */
  retry(id: string): void { retry(getFileUploaderHost(this), id); }

  /** Empties the list and the rejection messages. */
  clear(): void { clear(getFileUploaderHost(this)); }

  protected readonly onChange = (event: Event): void => onChange(getFileUploaderHost(this), event);

  protected readonly onDragOver = (event: DragEvent): void => onDragOver(getFileUploaderHost(this), event);

  protected readonly onDragLeave = (): void => onDragLeave(getFileUploaderHost(this));

  protected readonly onDrop = (event: DragEvent): void => onDrop(getFileUploaderHost(this), event);

  protected renderItem(item: WarFileUploaderItem) { return renderItem(getFileUploaderHost(this), item); }

  protected renderName(item: WarFileUploaderItem) { return renderName(getFileUploaderHost(this), item); }

  protected renderThumb(item: WarFileUploaderItem) { return renderThumb(getFileUploaderHost(this), item); }

  protected renderDialog() { return renderDialog(getFileUploaderHost(this)); }

  protected readonly onDialogKey = (event: KeyboardEvent): void => onDialogKey(getFileUploaderHost(this), event);

  protected renderQuota() { return renderQuota(getFileUploaderHost(this)); }

  protected renderSummary() { return renderSummary(getFileUploaderHost(this)); }

  protected renderLists() { return renderLists(getFileUploaderHost(this)); }

  override render() { return render(getFileUploaderHost(this)); }
}
