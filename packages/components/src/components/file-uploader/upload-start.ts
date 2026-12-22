/** An upload asked for before the sending code arrived. */
import { loadFeature } from '../../base/features.js';
import type { WarElement } from '../../base/war-element.js';
import { getFileUploaderHost } from './file-uploader-host.js';
import type * as Upload from './features/upload.js';

/** Registers the run, so pause and cancel work, then loads the sending code. */
export async function handleDeferredUpload(element: WarElement, id: string): Promise<void> {
  const host = getFileUploaderHost(element);
  const waiting: NonNullable<ReturnType<typeof host.runs.get>> = {
    ctrl: new AbortController(),
    offset: 0,
    stop: undefined,
  };
  host.runs.set(id, waiting);
  const upload = await loadFeature<typeof Upload>(element, 'upload');
  if (host.runs.get(id) !== waiting) return;
  host.runs.delete(id);
  if (!upload || !waiting.stop) return upload?.handleUploadRun(host, id);
  upload.handleUploadFailure(host, id, waiting.stop, undefined);
  host.pump();
}
