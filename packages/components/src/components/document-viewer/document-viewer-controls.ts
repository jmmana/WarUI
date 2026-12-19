import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { type WarDocumentViewerInfo } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { disposeCurrentDocument, handleLoadCancelled, setLoadState } from './document-viewer-lifecycle.js';
import './document-viewer-loading.js';

/** Saves the bytes of the file that was opened or rejected. */
export function download(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  const bytes = internals.current?.bytes ?? internals.lastBytes;
  if (!bytes) return;
  const name = internals.lastFacts.fileName || 'document';
  const blob = new Blob([bytes as BlobPart], {
    type: internals.lastFacts.mimeType,
  });
  const a = host.ownerDocument.createElement('a');
  if (typeof URL.createObjectURL === 'function') {
    const url = URL.createObjectURL(blob);
    a.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  a.download = name;
  host.emit('download', { fileName: name, size: bytes.byteLength });
  a.click();

}

/** Retries the last load. */
export function retryLoad(host: DocumentViewerHost): Promise<WarDocumentViewerInfo | null> {
  return host.load();

}

/** Plays an animated image. */
export function playAnimation(host: DocumentViewerHost): void {
  setAnimationState(host, 'playing');

}

/** Pauses an animated image on its first frame. */
export function pauseAnimation(host: DocumentViewerHost): void {
  setAnimationState(host, 'paused');

}

/** Executes setAnimationState for WarDocumentViewer. */
export function setAnimationState(host: DocumentViewerHost, state: 'playing' | 'paused'): void {
  const internals = getDocumentViewerInternals(host);
  internals.animation = state;
  for (const page of host.renderRoot?.querySelectorAll<HTMLElement>(
    '.page[data-animation]',
  ) ?? [])
    page.dataset['animation'] = state;
  host.emit('animationstatechange', { state });

}

/** Cancels the load in progress. */
export function cancelLoad(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  if (!internals.controller) return;
  const id = host.loadId;
  internals.handled = id;
  internals.controller.abort();
  internals.controller = null;
  internals.passwordResolve?.(null);
  handleLoadCancelled(host, id, 'cancelled');

}

/** Loads the current source again. */
export function reload(host: DocumentViewerHost): Promise<WarDocumentViewerInfo | null> {
  return host.load();

}

/** Opens the file chooser. */
export function openFilePicker(host: DocumentViewerHost): void {
  host.renderRoot
    ?.querySelector<HTMLInputElement>('input[type=file]')
    ?.click();

}

/** Closes the document, cancels any load and returns to the empty state. */
export function close(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  const had = internals.current !== null || internals.controller !== null;
  internals.handled = host.loadId;
  internals.controller?.abort();
  internals.controller = null;
  internals.passwordResolve?.(null);
  disposeCurrentDocument(host);
  host.documentInfo = null;
  host.lastError = null;
  host.rejection = null;
  host.passwordPrompt = null;
  internals.lastSource = host.source;
  setLoadState(host, 'idle');
  if (had) host.emit('documentclosed', { loadId: host.loadId });

}

/** Closes the document and stops accepting loads. */
export function destroy(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  host.close();
  internals.renderer.dispose();
  internals.destroyed = true;

}
