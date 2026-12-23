import { handleFilesAdd } from './file-uploader-add.js';
import { browse } from './file-uploader-interaction.js';
import { getFileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploaderReject, WarFileUploaderItem } from './file-uploader-types.js';
import { willUpdate, announceChange } from './file-uploader-lifecycle.js';
import { uploads, pump, startPending, start, uploadAll, pause, resume, cancel } from './file-uploader-queue-control.js';
import { getResumeStorageKey as resumeStorageKey } from './upload-resume-key.js';
import { handleDeferredUpload } from './upload-start.js';
import type * as Upload from './features/upload.js';
import { limitFor, getAsyncChecks } from './file-uploader-validation.js';
import { addFromUrl, replace, summaryData, selection, sort, moveUp, moveDown, move } from './file-uploader-items.js';
import type { QueueSummary, SortKey } from './queue.js';
import { FileUploaderBaseBehavior1 } from './file-uploader-base-behavior-1.js';

/** Behavior group 2 of the file-uploader. */
export class FileUploaderBaseBehavior2 extends FileUploaderBaseBehavior1 {
  /** Opens the system file dialog. */
  browse(group?: string): void { browse(getFileUploaderHost(this), group); }

  /** Validates and adds files, as the picker and the drop zone do. */
  addFiles(files: readonly File[], group?: string): void {
    handleFilesAdd(getFileUploaderHost(this), files, group);
  }

  override willUpdate(changed: Map<string, unknown>): void { willUpdate(getFileUploaderHost(this), changed); }

  protected announceChange(before: WarFileUploaderItem[] | undefined): void { announceChange(getFileUploaderHost(this), before); }

  protected get uploads(): boolean { return uploads(getFileUploaderHost(this)); }

  /** Starts as many waiting rows as `concurrency` allows, highest priority first. */
  protected pump(): void { pump(getFileUploaderHost(this)); }

  protected startPending(): void { startPending(getFileUploaderHost(this)); }

  /** Starts one row now, or all waiting rows when no id is given. */
  start(id?: string): void { start(getFileUploaderHost(this), id); }

  /** Starts every waiting row, ignoring `concurrency`. */
  uploadAll(): void { uploadAll(getFileUploaderHost(this)); }

  /** Stops the request of one row; `resume` continues from the last part. */
  pause(id: string): void { pause(getFileUploaderHost(this), id); }

  resume(id: string): void { resume(getFileUploaderHost(this), id); }

  /** Aborts the request and marks the row as failed. */
  cancel(id: string): void { cancel(getFileUploaderHost(this), id); }

  protected resumeStorageKey(item: WarFileUploaderItem): string { return resumeStorageKey(getFileUploaderHost(this), item); }

  /** Sends one row; the sending code loads with the upload target. */
  protected async run(id: string): Promise<void> {
    const upload = this.feature<typeof Upload>('upload');
    return upload ? upload.handleUploadRun(getFileUploaderHost(this), id) : handleDeferredUpload(this, id);
  }

  protected limitFor(file: File): number { return limitFor(getFileUploaderHost(this), file); }

  /** Asynchronous checks; undefined when the file needs none. */
  protected asyncChecks(file: File,): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined { return getAsyncChecks(getFileUploaderHost(this), file); }

  /** Fetches a file from a URL and adds it. */
  async addFromUrl(url: string): Promise<void> { return addFromUrl(getFileUploaderHost(this), url); }

  /** Swaps the file of one row for a new file. */
  replace(id: string, file: File): void { replace(getFileUploaderHost(this), id, file); }

  /** Totals over the whole list. */
  get summaryData(): QueueSummary { return summaryData(getFileUploaderHost(this)); }

  /** Rows that are ticked. */
  get selection(): WarFileUploaderItem[] { return selection(getFileUploaderHost(this)); }

  /** Orders the list by `sortBy` and reports the new order. */
  sort(key: SortKey = getFileUploaderHost(this).sortBy): void { sort(getFileUploaderHost(this), key); }

  moveUp(id: string): void { moveUp(getFileUploaderHost(this), id); }

  moveDown(id: string): void { moveDown(getFileUploaderHost(this), id); }

  protected move(id: string, delta: number): void { move(getFileUploaderHost(this), id, delta); }
}
