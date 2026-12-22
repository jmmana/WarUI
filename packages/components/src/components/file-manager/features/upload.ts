/** Uploading through the provider, with progress, cancel, retry and limits. */
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '../../progress-bar/war-progress-bar.js';
import { formatBytes } from '../../file-uploader/format.js';
import { accepts, renameFile } from '../../file-uploader/logic.js';
import { handleInnerEvent } from '../file-manager-events.js';
import { getNameResults, isReplaceable } from '../file-manager-names.js';
import { isFolder } from '../file-manager-source.js';
import { renderIcon } from '../file-manager-icons.js';
import type { FileManagerState } from '../file-manager-state.js';
import type { WarFileItem } from '../file-manager-types.js';
import { styles as uploadStyles } from '../file-manager-upload-styles.js';

export const styles = uploadStyles;

/** Uploads that run at the same time. */
const PARALLEL = 3;

export interface Upload {
  key: number;
  file: File;
  folderId: string;
  progress: number;
  status: 'waiting' | 'uploading' | 'done' | 'error' | 'rejected';
  error: string;
  abort?: AbortController | undefined;
  /** The stored item this one takes the place of. */
  replace?: WarFileItem | undefined;
}

const queues = new WeakMap<FileManagerState, Upload[]>();
let lastKey = 0;

/** The uploads of a manager, newest last. */
export function getUploads(host: FileManagerState): Upload[] {
  let queue = queues.get(host);
  if (!queue) queues.set(host, (queue = []));
  return queue;
}

/** Why a file is not accepted, or an empty string. */
function getRejection(host: FileManagerState, file: File, at: number): string {
  if (host.maxFiles > 0 && at >= host.maxFiles)
    return host.message('fileManager.tooMany', { count: host.maxFiles });
  if (!accepts(file, host.accept)) return host.message('fileManager.wrongType');
  if (host.maxSize > 0 && file.size > host.maxSize)
    return host.message('fileManager.tooLarge', {
      size: formatBytes(host.maxSize, { locale: host.i18n.locale }),
    });
  return '';
}

/** A file waiting to be sent, or refused with the reason. */
const getUpload = (file: File, folderId: string, error = ''): Upload => ({
  key: ++lastKey,
  file,
  folderId,
  progress: 0,
  status: error ? 'rejected' : 'waiting',
  error,
});

/** Asks about the taken names; the files to send, renamed where asked. */
async function getAccepted(
  host: FileManagerState,
  files: readonly File[],
  folderId: string,
): Promise<Upload[]> {
  const pending = getUploads(host)
    .filter((u) => u.folderId === folderId && u.status !== 'done')
    .filter((u) => u.status !== 'rejected')
    .map((u) => u.file.name);
  const results = await getNameResults(
    host,
    folderId,
    files.map((file) => ({
      value: file,
      name: file.name,
      canReplace: (existing: WarFileItem) =>
        !isFolder(existing) && isReplaceable(host, existing),
    })),
    pending,
  );
  return (results ?? []).map(({ value, name, replace }) => ({
    ...getUpload(renameFile(value, name), folderId),
    replace,
  }));
}

/** Takes files for a folder: checks them, announces them and sends them. */
export async function handleFiles(
  host: FileManagerState,
  files: readonly File[],
  folderId: string,
): Promise<void> {
  const target = host.source.item(folderId);
  if (!host.isOffered('upload') || target?.permissions?.upload === false)
    return;
  const good: File[] = [];
  for (const [at, file] of files.entries()) {
    const error = getRejection(host, file, at);
    if (!error) good.push(file);
    else {
      getUploads(host).push(getUpload(file, folderId, error));
      host.announce(`${file.name}: ${error}`);
    }
  }
  host.requestUpdate();
  if (!good.length) return;
  const entries = await getAccepted(host, good, folderId);
  if (!entries.length) return;
  const detail = {
    files: entries.map((entry) => entry.file),
    folderId,
    replace: entries.flatMap((entry) => entry.replace ?? []),
  };
  if (!host.fire('upload', detail, true) || !host.provider?.upload) return;
  getUploads(host).push(...entries);
  handleQueue(host);
}

function handleQueue(host: FileManagerState): void {
  const queue = getUploads(host);
  let free = PARALLEL - queue.filter((u) => u.status === 'uploading').length;
  for (const entry of queue)
    if (free > 0 && entry.status === 'waiting') {
      free--;
      void handleSend(host, entry);
    }
  host.requestUpdate();
}

async function handleSend(
  host: FileManagerState,
  entry: Upload,
): Promise<void> {
  const provider = host.provider;
  if (!provider?.upload) return;
  const abort = (entry.abort = new AbortController());
  Object.assign(entry, { status: 'uploading', progress: 0, error: '' });
  const { file, folderId, replace } = entry;
  const onProgress = (percent: number) => {
    entry.progress = Math.max(0, Math.min(100, Math.round(percent)));
    host.requestUpdate();
  };
  try {
    const item = await provider.upload(file, folderId, {
      signal: abort.signal,
      onProgress,
      ...(replace ? { replace } : {}),
    });
    if (abort.signal.aborted) return;
    Object.assign(entry, { status: 'done', progress: 100 });
    host.fire('upload-complete', { file, folderId, item });
    host.announce(`${file.name}: ${host.message('fileManager.uploaded')}`);
    if (host.source.isRemote) void host.source.load(folderId);
  } catch (error) {
    if (abort.signal.aborted) return;
    entry.status = 'error';
    entry.error = host.message('fileManager.uploadFailed');
    host.fire('error', { action: 'upload', error });
    host.announce(`${file.name}: ${entry.error}`);
  }
  handleQueue(host);
}

/** Stops an upload and takes it off the list. */
export function handleUploadCancel(
  host: FileManagerState,
  entry: Upload,
): void {
  entry.abort?.abort();
  const queue = getUploads(host);
  const at = queue.indexOf(entry);
  if (at >= 0) queue.splice(at, 1);
  handleQueue(host);
}

function handleUploadRetry(host: FileManagerState, entry: Upload): void {
  entry.status = 'waiting';
  entry.error = '';
  handleQueue(host);
}

function handleClearFinished(host: FileManagerState): void {
  const open = getUploads(host).filter(
    (entry) => entry.status === 'waiting' || entry.status === 'uploading',
  );
  queues.set(host, open);
  host.requestUpdate();
}

function renderUpload(host: FileManagerState, entry: Upload) {
  const { file, status } = entry;
  const name = { name: file.name };
  return html`<li part="upload" data-status=${status}>
    <bdi class="upload-name">${file.name}</bdi>
    <span class="upload-state">
      ${
        entry.error ||
        (status === 'done'
          ? host.message('fileManager.uploaded')
          : `${entry.progress}%`)
      }
    </span>
    ${
      status === 'error'
        ? html`<button
            type="button"
            class="small"
            aria-label=${host.message('fileManager.retryUpload', name)}
            @click=${() => handleUploadRetry(host, entry)}
          >
            ${renderIcon('refresh')}
          </button>`
        : nothing
    }
    <button
      type="button"
      class="small"
      aria-label=${host.message('fileManager.cancelUpload', name)}
      @click=${() => handleUploadCancel(host, entry)}
    >
      ${renderIcon('close')}
    </button>
    ${
      status === 'uploading' || status === 'waiting'
        ? html`<war-progress-bar
            .value=${entry.progress}
            label=${host.message('fileManager.uploading', name)}
            aria-label=${host.message('fileManager.uploading', name)}
            @war-change=${handleInnerEvent}
          ></war-progress-bar>`
        : nothing
    }
  </li>`;
}

/** The panel of uploads, while there is any. */
export function render(host: FileManagerState) {
  const queue = queues.get(host);
  if (!queue?.length) return nothing;
  return html`<section
    part="uploads"
    class="uploads"
    aria-label=${host.message('fileManager.uploads')}
  >
    <header>
      <strong>${host.message('fileManager.uploads')}</strong>
      <button
        type="button"
        class="link"
        @click=${() => handleClearFinished(host)}
      >
        ${host.message('fileManager.clearUploads')}
      </button>
    </header>
    <ul>
      ${repeat(
        queue,
        (entry) => entry.key,
        (entry) => renderUpload(host, entry),
      )}
    </ul>
  </section>`;
}
