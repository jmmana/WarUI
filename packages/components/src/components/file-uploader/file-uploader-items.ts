import { moveItem, sortItems, summarize, type QueueSummary, type SortKey } from './queue.js';
import type { WarFileUploaderMetadata } from './processing.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Executes addInBatches for WarFileUploader. */
export async function addInBatches(host: FileUploaderHost, files: readonly File[], size = 50): Promise<void> {
  const scheduler = (
    globalThis as { scheduler?: { yield?(): Promise<void> } }
  ).scheduler;
  for (let at = 0; at < files.length; at += Math.max(1, size)) {
    host.addFiles(files.slice(at, at + Math.max(1, size)));
    host.emit('batch', {
      added: Math.min(at + size, files.length),
      total: files.length,
    });
    if (scheduler?.yield) await scheduler.yield();
    else await new Promise((r) => setTimeout(r, 0));
  }
}

/** Executes readable for WarFileUploader. */
export function readable(host: FileUploaderHost, file: Blob): boolean {
  return host.maxReadSize <= 0 || file.size <= host.maxReadSize;
}

/** Executes metadataOf for WarFileUploader. */
export async function metadataOf(host: FileUploaderHost, id: string): Promise<WarFileUploaderMetadata | undefined> {
  const file = host.items.find((i) => i.id === id)?.file;
  return file && host.readable(file)
    ? (await import('./processing.js')).readMetadata(file)
    : undefined;
}

/** Executes download for WarFileUploader. */
export function download(host: FileUploaderHost, id: string): void {
  const item = host.items.find((i) => i.id === id);
  const href =
    item?.url ?? (item?.file ? URL.createObjectURL(item.file) : '');
  if (!item || !href) return;
  const a = host.ownerDocument.createElement('a');
  a.href = href;
  if (host.openMode === 'download') a.download = item.name;
  else {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  a.click();
}

/** Executes addFromUrl for WarFileUploader. */
export async function addFromUrl(host: FileUploaderHost, url: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
  const blob = await response.blob();
  const name =
    decodeURIComponent(
      new URL(url, host.ownerDocument.baseURI).pathname.split('/').pop() ??
        '',
    ) || 'download';
  host.addFiles([new File([blob], name, { type: blob.type })]);
}

/** Executes replace for WarFileUploader. */
export function replace(host: FileUploaderHost, id: string, file: File): void {
  // The old request must not finish on behalf of the new file.
  host.cancel(id);
  host.runs.delete(id);
  host.offsets.delete(id);
  host.items = host.items.map((item) =>
    item.id === id
      ? { ...item, name: file.name, size: file.size, file, status: 'pending' }
      : item,
  );
  host.emit('file-replace', { id, file });
}

/** Computes summaryData for WarFileUploader. */
export function summaryData(host: FileUploaderHost): QueueSummary {
  return summarize(host.items);
}

/** Computes selection for WarFileUploader. */
export function selection(host: FileUploaderHost): WarFileUploaderItem[] {
  return host.items.filter((i) => i.selected);
}

/** Executes sort for WarFileUploader. */
export function sort(host: FileUploaderHost, key: SortKey = host.sortBy): void {
  host.items = sortItems(host.items, key);
  host.emit('files-reorder', { order: host.items.map((i) => i.id) });
}

/** Executes moveUp for WarFileUploader. */
export function moveUp(host: FileUploaderHost, id: string): void {
  host.move(id, -1);
}

/** Executes moveDown for WarFileUploader. */
export function moveDown(host: FileUploaderHost, id: string): void {
  host.move(id, 1);
}

/** Executes move for WarFileUploader. */
export function move(host: FileUploaderHost, id: string, delta: number): void {
  const from = host.items.findIndex((i) => i.id === id);
  if (from < 0 || from + delta < 0 || from + delta >= host.items.length)
    return;
  host.items = moveItem(host.items, from, from + delta);
  host.emit('files-reorder', { order: host.items.map((i) => i.id) });
}

/** Executes selectAll for WarFileUploader. */
export function selectAll(host: FileUploaderHost, selected = true): void {
  host.items = host.items.map((i) => ({ ...i, selected }));
}

/** Executes removeSelected for WarFileUploader. */
export function removeSelected(host: FileUploaderHost): void {
  for (const item of host.selection) host.removeItem(item.id);
}

/** Executes retrySelected for WarFileUploader. */
export function retrySelected(host: FileUploaderHost): void {
  for (const item of host.selection)
    if (item.status === 'error') host.retry(item.id);
}

/** Executes bulkEdit for WarFileUploader. */
export function bulkEdit(host: FileUploaderHost, patch: Record<string, string>, ids?: readonly string[]): void {
  host.items = host.items.map((i) =>
    !ids || ids.includes(i.id) ? { ...i, meta: { ...i.meta, ...patch } } : i,
  );
  host.emit('files-meta', { patch, ids: ids ?? host.items.map((i) => i.id) });
}

/** Executes updateItem for WarFileUploader. */
export function updateItem(host: FileUploaderHost, id: string, patch: Partial<WarFileUploaderItem>): void {
  host.items = host.items.map((item) =>
    item.id === id ? { ...item, ...patch, id } : item,
  );
}

/** Executes removeItem for WarFileUploader. */
export function removeItem(host: FileUploaderHost, id: string): void {
  host.cancel(id);
  const item = host.items.find((i) => i.id === id);
  if (item && host.undoWindow > 0) {
    host.updateItem(id, { hidden: true });
    host.emit('file-remove-pending', { id });
    host.undoTimers.set(
      id,
      setTimeout(() => {
        host.undoTimers.delete(id);
        host.finishRemove(id);
      }, host.undoWindow),
    );
    return;
  }
  host.finishRemove(id);
}

/** Executes undo for WarFileUploader. */
export function undo(host: FileUploaderHost, id: string): void {
  const timer = host.undoTimers.get(id);
  if (timer === undefined) return;
  clearTimeout(timer);
  host.undoTimers.delete(id);
  host.updateItem(id, { hidden: false });
  host.emit('file-remove-undone', { id });
}

/** Executes finishRemove for WarFileUploader. */
export function finishRemove(host: FileUploaderHost, id: string): void {
  const item = host.items.find((i) => i.id === id);
  host.items = host.items.filter((i) => i.id !== id);
  if (item) void host.onRemove?.(item);
  host.emit('file-remove', { id });
  void host.updateComplete.then(() => {
    host.focus();
  });
}

/** Executes retry for WarFileUploader. */
export function retry(host: FileUploaderHost, id: string): void {
  host.items = host.items.map((item) => {
    if (item.id !== id) return item;
    const next: WarFileUploaderItem = { ...item, status: 'pending' };
    delete next.error;
    delete next.progress;
    return next;
  });
  host.emit('file-retry', { id });
  host.pump();
}

/** Executes clear for WarFileUploader. */
export function clear(host: FileUploaderHost): void {
  host.items = [];
  host.rejected = [];
  host.emit('files-clear', undefined);
  void host.updateComplete.then(() => {
    host.focus();
  });
}
