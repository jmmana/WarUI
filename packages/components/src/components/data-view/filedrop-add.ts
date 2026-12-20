import type { WarDataViewEditing } from './edit.js';
import type { ReorderHost } from './reorder.js';
import { markCreated, forgetCreated } from './editcreate.js';
import { dataViewFeatures } from './features.js';
import { startUpload } from './filedrop-upload.js';

export type Key = string | number;

export type Item = Record<string, unknown>;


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


export interface FileHost extends ReorderHost {
  editing?: WarDataViewEditing;
  announcement: string;
  requestUpdate(): void;
  removeItems(keys: Key[]): unknown;
}


export interface Upload {
  file: File;
  progress: number;
  state: 'uploading' | 'error';
  message?: string;
}

export const uploads = new WeakMap<object, Map<Key, Upload>>();

export const rejections = new WeakMap<object, WarDataViewFileRejection[]>();

export const installed = new WeakSet<object>();

let counter = 0;


export const uploadsOf = (host: object): Map<Key, Upload> => {
  let map = uploads.get(host);
  if (!map) uploads.set(host, (map = new Map<Key, Upload>()));
  return map;
};


export const rowsOf = (host: FileHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];


export const fire = (host: FileHost, name: string, detail: unknown): void => {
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
