import { type PropertyValues } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError, type WarDocumentViewerLoadState } from './viewer-types.js';
import './viewer-render-math.js';
import './viewer-render.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import type { WarDocumentViewer } from './war-document-viewer.js';
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import './document-viewer-controls.js';
import './document-viewer-loading.js';

/** Estimated memory held by the open document, in bytes. */
export function getMemoryUsage(host: DocumentViewerHost): number {
  const internals = getDocumentViewerInternals(host);
  return internals.current?.bytes.byteLength ?? 0;

}

/** The bytes of the open document, or null. */
export function getDocumentBytes(host: DocumentViewerHost): Uint8Array | null {
  const internals = getDocumentViewerInternals(host);
  return internals.current?.bytes ?? null;

}

/** Executes handleViewerUpdated for WarDocumentViewer. */
export function handleViewerUpdated(host: DocumentViewerHost, changed: PropertyValues): void {
  const internals = getDocumentViewerInternals(host);
  if (changed.has('layers')) internals.renderer.syncLayers();
  if (changed.has('zoom') && changed.get('zoom') !== undefined)
    void internals.renderer.refresh({ canvas: true, layout: true });
  if (
    (changed.has('maxCanvasPixels') || changed.has('maxCanvasDimension')) &&
    (changed.get('maxCanvasPixels') ?? changed.get('maxCanvasDimension')) !==
      undefined
  )
    void internals.renderer.refresh({ canvas: true });
  if (
    [
      'imageSmoothing',
      'imageSmoothingQuality',
      'respectInterpolateFlag',
    ].some(
      (key) =>
        changed.has(key as keyof WarDocumentViewer) &&
        changed.get(key as keyof WarDocumentViewer) !== undefined,
    )
  )
    void internals.renderer.refresh({ canvas: true });
  if (
    (changed.has('pageBackground') &&
      changed.get('pageBackground') !== undefined) ||
    (changed.has('pageBorder') && changed.get('pageBorder') !== undefined)
  )
    void internals.renderer.restyle();
  if (changed.has('progressive') && changed.get('progressive') !== undefined)
    void internals.renderer.refresh({ canvas: true });
  if (changed.has('tiling') && changed.get('tiling') !== undefined)
    void internals.renderer.refresh({ canvas: true });
  if (changed.has('pixelRatio') && changed.get('pixelRatio') !== undefined)
    void internals.renderer.refresh({ canvas: true });
  if (changed.has('source') && host.source !== internals.lastSource) {
    if (
      host.source === null ||
      host.source === undefined ||
      host.source === ''
    ) {
      if (internals.lastSource !== undefined && internals.lastSource !== null)
        host.close();
      internals.lastSource = host.source;
    } else void host.load().catch(() => undefined);
  }

}

/** Executes handleViewerDisconnected for WarDocumentViewer. */
export function handleViewerDisconnected(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  internals.controller?.abort();
  internals.renderer.dispose();
  internals.dragDepth = 0;

}

/** Executes setLoadState for WarDocumentViewer. */
export function setLoadState(host: DocumentViewerHost, next: WarDocumentViewerLoadState): void {
  if (host.loadState === next) return;
  const previous = host.loadState;
  host.loadState = next;
  host.emit('loadstatechange', {
    state: next,
    previous,
    loadId: host.loadId,
  });

}

/** Executes failLoad for WarDocumentViewer. */
export function failLoad(host: DocumentViewerHost, id: number, error: WarDocumentViewerError): void {
  disposeCurrentDocument(host);
  host.lastError = error;
  host.documentInfo = null;
  setLoadState(host, 'error');
  host.emit('loaderror', { loadId: id, error });

}

/** Executes disposeCurrentDocument for WarDocumentViewer. */
export function disposeCurrentDocument(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  internals.renderer.clear();
  internals.current?.handle.dispose();
  internals.current = null;
  host.capabilities = {};
  getPagesHost(host)?.replaceChildren();

}

/** Executes getPagesHost for WarDocumentViewer. */
export function getPagesHost(host: DocumentViewerHost): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('.pages') ?? null;

}

/** Executes supersedeLoad for WarDocumentViewer. */
export function supersedeLoad(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  if (!internals.controller) return;
  const id = host.loadId;
  internals.controller.abort();
  internals.controller = null;
  internals.passwordResolve?.(null);
  internals.passwordResolve = null;
  host.emit('loadcancelled', { loadId: id, reason: 'superseded' });

}

/** Executes handleLoadCancelled for WarDocumentViewer. */
export function handleLoadCancelled(host: DocumentViewerHost, id: number, reason: string): void {
  const internals = getDocumentViewerInternals(host);
  host.passwordPrompt = null;
  if (host.keepPreviousOnCancel && internals.current) {
    host.documentInfo = internals.current.info;
    setLoadState(host, 'loaded');
  } else {
    disposeCurrentDocument(host);
    host.documentInfo = null;
    setLoadState(host, 'idle');
  }
  host.emit('loadcancelled', { loadId: id, reason });

}
