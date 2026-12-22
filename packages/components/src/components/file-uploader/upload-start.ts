/** An upload asked for before the sending code arrived. */
import { loadFeature } from '../../base/features.js';
import type { WarElement } from '../../base/war-element.js';
import { getFileUploaderHost, type FileUploaderHost } from './file-uploader-host.js';
import type * as Upload from './features/upload.js';

type Stop = NonNullable<ReturnType<FileUploaderHost['runs']['get']>>['stop'];

/** Settles a row whose sending code did not arrive, so that `retry` can ask for it again. */
function handleUnsentUpload(host: FileUploaderHost, id: string, stop: Stop): void {
  if (stop === 'pause') host.updateItem(id, { status: 'paused' });
  else if (stop === 'offline') host.updateItem(id, { status: 'pending' });
  else {
    if (stop === 'cancel') host.offsets.delete(id);
    const message = host.t(stop === 'cancel' ? 'fileCancelled' : 'fileNetworkError');
    host.updateItem(id, { status: 'error', error: message });
    host.emit('file-failed', { id, error: message });
  }
}

/** Registers the run, so pause and cancel work, then loads the sending code. */
export async function handleDeferredUpload(element: WarElement, id: string): Promise<void> {
  const host = getFileUploaderHost(element);
  const waiting: NonNullable<ReturnType<typeof host.runs.get>> = {
    ctrl: new AbortController(),
    offset: 0,
    stop: undefined,
  };
  host.runs.set(id, waiting);
  const upload = await loadFeature<typeof Upload>(element, 'upload').catch(() => undefined);
  if (host.runs.get(id) !== waiting) return;
  host.runs.delete(id);
  if (upload && !waiting.stop) return upload.handleUploadRun(host, id);
  if (upload) upload.handleUploadFailure(host, id, waiting.stop, undefined);
  else handleUnsentUpload(host, id, waiting.stop);
  host.pump();
}
