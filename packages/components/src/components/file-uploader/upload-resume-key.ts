/** Where the reached offset of a resumable upload is remembered. */
import { fingerprint } from './logic.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import type { FileUploaderHost } from './file-uploader-host.js';

/** Returns the storage key of one row. */
export function getResumeStorageKey(host: FileUploaderHost, item: WarFileUploaderItem): string {
  return `war-uploader:${host.resumeKey}:${item.file ? fingerprint(item.file) : item.id}`;
}
