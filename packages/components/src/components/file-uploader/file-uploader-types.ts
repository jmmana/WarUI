import type { Transport, UploadRequest } from './upload.js';
import type { MappedResult } from './server-responses.js';

/** One row of the file list. The application owns the upload and updates it. */
export interface WarFileUploaderItem {
  id: string;
  name: string;
  size?: number;
  file?: File;
  /** `verifying` is set by the application while its server checks a sent file. */
  status: 'checking' | 'pending' | 'uploading' | 'verifying' | 'paused' | 'done' | 'error';
  /** Replaces the built-in status text, for a step of the application's own. */
  statusText?: string;
  /** Higher numbers upload first. */
  priority?: number;
  /** What the server answered. */
  response?: unknown;
  /** Hex digest when `checksum` is set. */
  checksum?: string;
  /** Retries used by the last attempt. */
  attempts?: number;
  group?: string;
  /** Values of `metadataFields`, sent with the file. */
  meta?: Record<string, string>;
  selected?: boolean;
  hidden?: boolean;
  /** Mapped server answer. */
  result?: MappedResult;
  /** Address of a stored file. */
  url?: string;
  /** The row came from the server, not from the picker. */
  existing?: boolean;
  /** Path relative to a dropped or picked folder. */
  path?: string;
  /** Percent from 0 to 100; omit while uploading for an indeterminate bar. */
  progress?: number;
  error?: string;
}

/** A file that was not added, with the reason. */
export interface WarFileUploaderReject {
  file: File;
  reason:
    | 'type'
    | 'count'
    | 'size'
    | 'empty'
    | 'total'
    | 'duplicate'
    | 'name'
    | 'mismatch'
    | 'custom'
    | 'image'
    | 'media'
    | 'document';
  message: string;
}

export type WarFileUploaderTransport = Transport;

export type WarFileUploaderRequest = UploadRequest;

export type WarFileUploaderResult = MappedResult;

/** Counts and support flags; no names and no content. */
export interface WarFileUploaderDiagnostics {
  rows: number;
  byStatus: Record<string, number>;
  activeUploads: number;
  objectUrls: number;
  errors: { source: string; message: string }[];
  support: Record<string, boolean>;
}
