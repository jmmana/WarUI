import { shared } from './file-uploader-shared.js';
import { browse } from './file-uploader-interaction.js';
import { getFileUploaderHost } from './file-uploader-host.js';
import { type WarFileUploaderReject, type WarFileUploaderItem } from './file-uploader-types.js';
import { fingerprint, matchesPattern, renameFile, sanitizeName, formatSize, accepts, uniqueName } from './logic.js';
import { isDangerousName } from './server.js';
import { willUpdate, announceChange } from './file-uploader-lifecycle.js';
import { uploads, pump, startPending, start, uploadAll, pause, resume, cancel } from './file-uploader-queue-control.js';
import { resumeStorageKey, run } from './file-uploader-runner.js';
import { limitFor, asyncChecks } from './file-uploader-validation.js';
import { addFromUrl, replace, summaryData, selection, sort, moveUp, moveDown, move } from './file-uploader-items.js';
import { type QueueSummary, type SortKey } from './queue.js';
import { FileUploaderBaseBehavior1 } from './file-uploader-base-behavior-1.js';

/** Behavior group 2 of the file-uploader. */
export class FileUploaderBaseBehavior2 extends FileUploaderBaseBehavior1 {
  /** Opens the system file dialog. */
  browse(group?: string): void { browse(getFileUploaderHost(this), group); }

  /** Validates and adds files, as the picker and the drop zone do. */
  addFiles(files: readonly File[], group?: string): void {
    if (getFileUploaderHost(this).disabled || files.length === 0) return;
    if (!this.emit('beforeadd', { files }, { cancelable: true })) return;
    const base = getFileUploaderHost(this).multiple ? getFileUploaderHost(this).items : [];
    const rejected: WarFileUploaderReject[] = [];
    const added: File[] = [];
    const taken = new Set(base.map((i) => i.name));
    const seen = new Set(
      base.flatMap((i) => (i.file ? [fingerprint(i.file)] : [])),
    );
    let total = base.reduce((sum, i) => sum + (i.size ?? 0), 0);
    const reject = (
      file: File,
      reason: WarFileUploaderReject['reason'],
      key: string,
      params: Record<string, string> = {},
    ): void => {
      rejected.push({
        file,
        reason,
        message: getFileUploaderHost(this).t(key, { name: file.name, ...params }),
      });
    };
    for (const original of files) {
      if (getFileUploaderHost(this).directory && matchesPattern(original.name, getFileUploaderHost(this).ignorePatterns))
        continue;
      let file = getFileUploaderHost(this).sanitizeNames
        ? renameFile(original, sanitizeName(original.name))
        : original;
      const limit = this.limitFor(file);
      const accept =
        getFileUploaderHost(this).groups.find((g) => g.id === group)?.accept ?? getFileUploaderHost(this).accept;
      if (getFileUploaderHost(this).security === 'strict' && isDangerousName(file.name))
        reject(file, 'name', 'fileBadName');
      else if (
        getFileUploaderHost(this).quota > 0 &&
        getFileUploaderHost(this).usedBytes + total + file.size > getFileUploaderHost(this).quota
      )
        reject(file, 'total', 'fileTotalBig', { max: formatSize(getFileUploaderHost(this).quota) });
      else if (!accepts(file, accept)) reject(file, 'type', 'fileBadType');
      else if (!getFileUploaderHost(this).multiple && added.length > 0)
        reject(file, 'count', 'fileOnlyOne');
      else if (getFileUploaderHost(this).maxFiles > 0 && base.length + added.length >= getFileUploaderHost(this).maxFiles)
        reject(file, 'count', 'fileTooMany', { max: String(getFileUploaderHost(this).maxFiles) });
      else if (!getFileUploaderHost(this).allowEmpty && file.size === 0)
        reject(file, 'empty', 'fileEmpty');
      else if (getFileUploaderHost(this).minSize > 0 && file.size < getFileUploaderHost(this).minSize)
        reject(file, 'size', 'fileTooSmall', { min: formatSize(getFileUploaderHost(this).minSize) });
      else if (limit > 0 && file.size > limit)
        reject(file, 'size', 'fileTooBig', { max: formatSize(limit) });
      else if (getFileUploaderHost(this).maxTotalSize > 0 && total + file.size > getFileUploaderHost(this).maxTotalSize)
        reject(file, 'total', 'fileTotalBig', {
          max: formatSize(getFileUploaderHost(this).maxTotalSize),
        });
      else if (
        getFileUploaderHost(this).namePattern &&
        !new RegExp(getFileUploaderHost(this).namePattern).test(file.name)
      )
        reject(file, 'name', 'fileBadName');
      else {
        if (getFileUploaderHost(this).duplicates !== 'allow' && seen.has(fingerprint(file))) {
          if (getFileUploaderHost(this).duplicates === 'skip') {
            reject(file, 'duplicate', 'fileDuplicate');
            continue;
          }
          if (getFileUploaderHost(this).duplicates === 'rename')
            file = renameFile(file, uniqueName(file.name, taken));
        }
        seen.add(fingerprint(file));
        taken.add(file.name);
        total += file.size;
        added.push(file);
      }
    }
    getFileUploaderHost(this).rejected = rejected;
    if (rejected.length > 0) this.emit('files-reject', { rejected });
    if (added.length === 0) return;
    const checks = added.map((file) => {
      const check = this.asyncChecks(file);
      const options = getFileUploaderHost(this).processing;
      if (!options || !getFileUploaderHost(this).readable(file)) return check;
      return (async () => {
        const failure = await check;
        if (failure) return failure;
        // Rows exist by now: `check` is awaited after they are added.
        await Promise.resolve();
        try {
          const { processFile } = await import('./processing.js');
          const out = await processFile(file, options, getFileUploaderHost(this).imageRenderer);
          const row = getFileUploaderHost(this).items.find((i) => i.file === file);
          if (row && out !== file) {
            getFileUploaderHost(this).updateItem(row.id, {
              file: out,
              name: out.name,
              size: out.size,
            });
            this.emit('file-processed', {
              id: row.id,
              before: file.size,
              after: out.size,
            });
          }
        } catch (error) {
          // The original file is still good to send.
          getFileUploaderHost(this).report('processing', error);
        }
        return undefined;
      })();
    });
    const items: WarFileUploaderItem[] = added.map((file, i) => {
      const item: WarFileUploaderItem = {
        id: getFileUploaderHost(this).generateId?.() ?? `${getFileUploaderHost(this).uid}-${++shared.nextId}`,
        name: file.name,
        size: file.size,
        file,
        status: checks[i] ? 'checking' : 'pending',
      };
      if (group) item.group = group;
      const path = (file as File & { webkitRelativePath?: string })
        .webkitRelativePath;
      if (path) item.path = path;
      return item;
    });
    getFileUploaderHost(this).items = getFileUploaderHost(this).multiple ? [...getFileUploaderHost(this).items, ...items] : items;
    this.emit('files-add', { files: added, items });
    items.forEach((item, i) => {
      const check = checks[i];
      if (!check) return;
      void check.then((failure) => {
        // The row may have been removed while it was being checked.
        const row = getFileUploaderHost(this).items.find((x) => x.id === item.id);
        if (!row) return;
        if (failure) {
          getFileUploaderHost(this).items = getFileUploaderHost(this).items.filter((x) => x.id !== item.id);
          const entry = { file: added[i] as File, ...failure };
          getFileUploaderHost(this).rejected = [...getFileUploaderHost(this).rejected, entry];
          this.emit('files-reject', { rejected: [entry] });
        } else {
          getFileUploaderHost(this).updateItem(item.id, { status: 'pending' });
          this.pump();
        }
      });
    });
    this.pump();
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

  protected async run(id: string): Promise<void> { return run(getFileUploaderHost(this), id); }

  protected limitFor(file: File): number { return limitFor(getFileUploaderHost(this), file); }

  /** Asynchronous checks; undefined when the file needs none. */
  protected asyncChecks(file: File,): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined { return asyncChecks(getFileUploaderHost(this), file); }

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
