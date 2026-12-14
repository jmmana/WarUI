import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';
import { markCreated, forgetCreated } from './editcreate.js';
import { hitTest, mark, type ReorderHost } from './reorder.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewFileRejection {
  file: File;
  reason: 'type' | 'size' | 'count' | 'empty' | 'folder';
}

export interface WarDataViewFileDrop {
  /** Accepted types: MIME patterns ('image/*') or extensions ('.pdf'). */
  acceptFileTypes?: string[];
  /** Largest accepted file in bytes. */
  maxFileSize?: number;
  /** Most files accepted per drop. */
  maxFiles?: number;
  /** Maps a File to an item. */
  fileToItem?: (file: File) => Item;
  /** Uploads one file; report progress 0-100. */
  uploadHandler?: (
    file: File,
    progress: (percent: number) => void,
  ) => Promise<Item | void>;
  /** Accept dropped folders. Default false (rejected). */
  allowFolders?: boolean;
  /** 'indicator' inserts at the drop position, 'append' at the end. */
  position?: 'indicator' | 'append';
}

declare module './edit.js' {
  interface WarDataViewEditing {
    fileDrop?: WarDataViewFileDrop;
  }
}

interface FileHost extends ReorderHost {
  editing?: WarDataViewEditing;
  announcement: string;
  requestUpdate(): void;
  removeItems(keys: Key[]): unknown;
}

interface Upload {
  file: File;
  progress: number;
  state: 'uploading' | 'error';
  message?: string;
}
const uploads = new WeakMap<object, Map<Key, Upload>>();
const rejections = new WeakMap<object, WarDataViewFileRejection[]>();
const installed = new WeakSet<object>();
let counter = 0;

const uploadsOf = (host: object): Map<Key, Upload> => {
  let map = uploads.get(host);
  if (!map) uploads.set(host, (map = new Map<Key, Upload>()));
  return map;
};

const rowsOf = (host: FileHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

const fire = (host: FileHost, name: string, detail: unknown): void => {
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
};

const matches = (file: File, patterns: string[]): boolean =>
  patterns.some((pattern) => {
    const p = pattern.toLowerCase();
    if (p.startsWith('.')) return file.name.toLowerCase().endsWith(p);
    if (p.endsWith('/*')) return file.type.startsWith(p.slice(0, -1));
    return file.type === p;
  });

/** Validation pipeline: folder, empty, type, size, count. */
export function validateFiles(
  files: File[],
  options: WarDataViewFileDrop,
  folders: Set<File> = new Set(),
): { accepted: File[]; rejected: WarDataViewFileRejection[] } {
  const accepted: File[] = [];
  const rejected: WarDataViewFileRejection[] = [];
  for (const file of files) {
    const reason =
      folders.has(file) && !options.allowFolders
        ? 'folder'
        : file.size === 0
          ? 'empty'
          : options.acceptFileTypes?.length &&
              !matches(file, options.acceptFileTypes)
            ? 'type'
            : options.maxFileSize !== undefined &&
                file.size > options.maxFileSize
              ? 'size'
              : options.maxFiles !== undefined &&
                  accepted.length >= options.maxFiles
                ? 'count'
                : undefined;
    if (reason) rejected.push({ file, reason });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** Adds files as items; returns the created keys. */
export function addFiles(
  host: FileHost,
  files: File[],
  at?: number,
  folders?: Set<File>,
): Key[] {
  const options = host.editing?.fileDrop;
  if (!options) return [];
  const { accepted, rejected } = validateFiles(files, options, folders);
  rejections.set(host, rejected);
  for (const entry of rejected) fire(host, 'file-drop-rejected', entry);
  const rows = [...rowsOf(host)];
  const created: Item[] = [];
  for (const file of accepted) {
    const key = `file-${++counter}`;
    const base = options.fileToItem?.(file) ?? {
      name: file.name,
      size: file.size,
      type: file.type,
    };
    created.push({ ...base, [host.keyField]: key });
  }
  const index = at === undefined || at < 0 ? rows.length : at;
  const before = [...rows];
  rows.splice(index, 0, ...created);
  const keys = created.map((item) => item[host.keyField] as Key);
  if (created.length) {
    host.data = rows;
    markCreated(host, keys);
    const after = [...rows];
    dataViewFeatures.recordHistory?.(host as never, {
      label: `add ${created.length} files`,
      undo: () => {
        forgetCreated(host, keys);
        host.data = before;
      },
      redo: () => {
        markCreated(host, keys);
        host.data = after;
      },
    });
  }
  accepted.forEach((file, i) => startUpload(host, keys[i]!, file));
  fire(host, 'files-drop', { items: created, keys, rejected });
  host.announcement = `${created.length} ${created.length === 1 ? 'file' : 'files'} added${rejected.length ? `, ${rejected.length} rejected` : ''}`;
  host.requestUpdate();
  return keys;
}

function startUpload(host: FileHost, key: Key, file: File): void {
  const handler = host.editing?.fileDrop?.uploadHandler;
  if (!handler) return;
  const map = uploadsOf(host);
  const entry: Upload = { file, progress: 0, state: 'uploading' };
  map.set(key, entry);
  host.requestUpdate();
  void handler(file, (percent) => {
    entry.progress = Math.max(0, Math.min(100, percent));
    fire(host, 'upload-progress', { key, progress: entry.progress });
    host.requestUpdate();
  }).then(
    (result) => {
      map.delete(key);
      if (result)
        void (host as unknown as { updateItems(i: Item): unknown }).updateItems(
          { ...result, [host.keyField]: key },
        );
      fire(host, 'upload-complete', { key });
      host.requestUpdate();
    },
    (cause: unknown) => {
      entry.state = 'error';
      entry.message = cause instanceof Error ? cause.message : 'Upload failed';
      host.announcement = `Upload failed: ${entry.message}`;
      host.requestUpdate();
    },
  );
}

function retryUpload(host: FileHost, key: Key): void {
  const entry = uploadsOf(host).get(key);
  if (entry) startUpload(host, key, entry.file);
}

function removeUpload(host: FileHost, key: Key): void {
  uploadsOf(host).delete(key);
  forgetCreated(host, [key]);
  void host.removeItems([key]);
}

function folderSet(event: DragEvent, files: File[]): Set<File> {
  const folders = new Set<File>();
  const items = event.dataTransfer?.items;
  if (items)
    [...items].forEach((entry, i) => {
      const dir = (
        entry as DataTransferItem & {
          webkitGetAsEntry?: () => { isDirectory: boolean } | null;
        }
      ).webkitGetAsEntry?.()?.isDirectory;
      if (dir && files[i]) folders.add(files[i]);
    });
  return folders;
}

function install(host: FileHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const isFiles = (event: DragEvent): boolean =>
    !!event.dataTransfer && [...event.dataTransfer.types].includes('Files');
  const target = (event: DragEvent) =>
    hitTest(host, event.clientX, event.clientY);
  const clear = (): void => {
    host.removeAttribute('data-file-drag');
    mark(host);
  };
  const over = (event: DragEvent): void => {
    if (!host.editing?.fileDrop || !isFiles(event)) return;
    event.preventDefault();
    host.setAttribute('data-file-drag', '');
    if (host.editing.fileDrop.position === 'append') return;
    const hit = target(event);
    mark(host, hit ? { ...hit, allowed: true } : undefined);
  };
  host.addEventListener('dragenter', over);
  host.addEventListener('dragover', over);
  host.addEventListener('dragleave', (event) => {
    if (!host.contains(event.relatedTarget as Node | null)) clear();
  });
  host.addEventListener('drop', (event) => {
    const options = host.editing?.fileDrop;
    if (!options || !isFiles(event)) return;
    event.preventDefault();
    const hit = options.position === 'append' ? undefined : target(event);
    clear();
    const files = [...(event.dataTransfer?.files ?? [])];
    const rows = rowsOf(host);
    let at: number | undefined;
    if (hit) {
      const i = rows.findIndex((row) => row[host.keyField] === hit.key);
      at = i < 0 ? undefined : hit.position === 'before' ? i : i + 1;
    }
    addFiles(host, files, at, folderSet(event, files));
  });
}

export function renderFileDrop(
  host: FileHost,
): TemplateResult | typeof nothing {
  const options = host.editing?.fileDrop;
  if (!options) return nothing;
  install(host);
  const rejected = rejections.get(host) ?? [];
  const accept = options.acceptFileTypes?.join(',');
  return html`<div part="file-drop">
    <button
      type="button"
      part="file-browse"
      @click=${(event: Event) =>
        (
          (event.target as HTMLElement).nextElementSibling as HTMLInputElement
        ).click()}
    >
      Browse files
    </button>
    <input
      type="file"
      multiple
      hidden
      accept=${accept ?? ''}
      @change=${(event: Event) => {
        const input = event.target as HTMLInputElement;
        addFiles(host, [...(input.files ?? [])]);
        input.value = '';
      }}
    />
    ${
      rejected.length
        ? html`<ul part="file-rejections" role="status">
            ${rejected.map(
              (entry) => html`<li>${entry.file.name}: ${entry.reason}</li>`,
            )}
          </ul>`
        : nothing
    }
  </div>`;
}

export function renderUploadMark(
  host: FileHost,
  key: Key,
): TemplateResult | typeof nothing {
  const entry = uploads.get(host)?.get(key);
  if (!entry) return nothing;
  if (entry.state === 'uploading')
    return html`<progress
      part="upload-progress"
      role="progressbar"
      max="100"
      value=${entry.progress}
      aria-valuenow=${entry.progress}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Uploading"
    ></progress>`;
  return html`<span part="upload-error" role="alert"
    >${entry.message}
    <button
      type="button"
      part="upload-retry"
      @click=${() => retryUpload(host, key)}
    >
      Retry
    </button>
    <button
      type="button"
      part="upload-remove"
      @click=${() => removeUpload(host, key)}
    >
      Remove
    </button></span
  >`;
}

registerDataViewFeatures({
  renderFileDrop: renderFileDrop,
  renderUploadMark: renderUploadMark,
});
