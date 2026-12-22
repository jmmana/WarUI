/** What the user may do; each one can be turned off for the manager or per item. */
export type WarFileAction =
  | 'open'
  | 'download'
  | 'rename'
  | 'move'
  | 'copy'
  | 'delete'
  | 'create-folder'
  | 'upload';

/** Actions that are not allowed are `false`; the rest are allowed. */
export type WarFilePermissions = Partial<Record<WarFileAction, boolean>>;

/** One file or folder. */
export interface WarFileItem {
  id: string;
  name: string;
  /** `folder` for folders; anything else is a file. */
  kind?: 'file' | 'folder';
  /** Bytes. */
  size?: number;
  /** A `Date`, a timestamp in milliseconds or an ISO string. */
  modified?: Date | number | string;
  /** MIME type. */
  type?: string;
  /** Image address shown in the grid view; the application builds it. */
  thumbnail?: string;
  permissions?: WarFilePermissions;
  /** The content of a folder, when the data is given as `items`. */
  children?: readonly WarFileItem[];
  [field: string]: unknown;
}

export interface WarUploadContext {
  signal: AbortSignal;
  /** Reports how much was sent, from 0 to 100. */
  onProgress: (percent: number) => void;
  /** The stored item this file takes the place of. */
  replace?: WarFileItem;
}

/** How taken names were settled for a move or a copy. */
export interface WarTransferOptions {
  /** Items of the destination to overwrite. */
  replace: WarFileItem[];
  /** New names, by item id, of the items kept beside another one. */
  names: Record<string, string>;
}

/**
 * The application's side of the manager. Every method is optional; without
 * `list` the content comes from `items`. A folder id of `''` is the root.
 */
export interface WarFileProvider {
  list?(
    folderId: string,
    context: { signal: AbortSignal },
  ): Promise<readonly WarFileItem[]>;
  /** The folders from the root down to `folderId`, for a deep first folder. */
  getPath?(folderId: string): Promise<readonly WarFileItem[]>;
  createFolder?(folderId: string, name: string): Promise<unknown>;
  rename?(item: WarFileItem, name: string): Promise<unknown>;
  remove?(items: readonly WarFileItem[]): Promise<unknown>;
  move?(
    items: readonly WarFileItem[],
    folderId: string,
    options: WarTransferOptions,
  ): Promise<unknown>;
  copy?(
    items: readonly WarFileItem[],
    folderId: string,
    options: WarTransferOptions,
  ): Promise<unknown>;
  download?(items: readonly WarFileItem[]): Promise<unknown>;
  upload?(
    file: File,
    folderId: string,
    context: WarUploadContext,
  ): Promise<unknown>;
}

export type WarFileView = 'list' | 'grid';
export type WarFileSortKey = 'name' | 'type' | 'size' | 'modified';
export type WarFileSortDirection = 'asc' | 'desc';
export type WarFileSelectionMode = 'none' | 'single' | 'multiple';

export interface WarFileFolderDetail {
  folderId: string;
}
export interface WarFileSelectionDetail {
  selectedIds: string[];
  items: WarFileItem[];
}
export interface WarFileItemsDetail {
  items: WarFileItem[];
}
export interface WarFileOpenDetail {
  item: WarFileItem;
}
export interface WarFileRenameDetail {
  item: WarFileItem;
  name: string;
}
export interface WarFileCreateDetail {
  folderId: string;
  name: string;
}
export interface WarFileTransferDetail {
  items: WarFileItem[];
  /** The folder that receives them; `''` is the root. */
  folderId: string;
  replace: WarFileItem[];
  names: Record<string, string>;
}
export interface WarFileUploadDetail {
  files: File[];
  folderId: string;
  /** Stored items the files take the place of. */
  replace: WarFileItem[];
}
export interface WarFileErrorDetail {
  action: WarFileAction | 'list';
  error: unknown;
}
