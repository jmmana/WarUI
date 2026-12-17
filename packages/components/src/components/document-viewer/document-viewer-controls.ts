import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { createBuiltInDecoders } from './viewer-decoders.js';
import {
  createConverterDecoder,
  WarDocumentViewerWorkerPool,
  type WorkerLike,
} from './viewer-extend.js';
import {
  checkPolicy,
  decideFormat,
  WarDocumentViewerDiagnostics,
  WarDocumentViewerRegistry,
  runDecoderConformance,
  withDecodeTimeout,
  type WarDocumentViewerConformanceResult,
} from './viewer-formats.js';
import {
  detectFormat,
  formatFromHint,
  isAccepted,
  makeInfo,
} from './viewer-format.js';
import {
  isAbort,
  loadBytes,
  type ChunkState,
  type LoaderOptions,
} from './viewer-loader.js';
import { viewerStyles } from './viewer-styles.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerCapabilities,
  type WarDocumentViewerConverter,
  type WarDocumentViewerDecoderLoader,
  type WarDocumentViewerDetection,
  type WarDocumentViewerDiagnosticEntry,
  type WarDocumentViewerDiagnosticsOptions,
  type WarDocumentViewerDocumentHandle,
  type WarDocumentViewerFallback,
  type WarDocumentViewerImageOptions,
  type WarDocumentViewerMarkdownOptions,
  type WarDocumentViewerPolicy,
  type WarDocumentViewerSvgOptions,
  type WarDocumentViewerTextOptions,
  type WarDocumentViewerWorkerOptions,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerErrorCode,
  type WarDocumentViewerFetch,
  type WarDocumentViewerInfo,
  type WarDocumentViewerLoadState,
  type WarDocumentViewerPasswordProvider,
  type WarDocumentViewerProgress,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
  type WarDocumentViewerTemplateContext,
} from './viewer-types.js';
import {
  DEFAULT_MAX_CANVAS_DIMENSION,
  DEFAULT_MAX_CANVAS_PIXELS,
} from './viewer-render-math.js';
import {
  isLayerName,
  LAYER_ORDER,
  WarDocumentViewerRenderer,
} from './viewer-render.js';
import type {
  WarDocumentViewerLayerName,
  WarDocumentViewerLayers,
  WarDocumentViewerTiling,
  WarDocumentViewerProgressive,
  WarDocumentViewerRenderDiagnostics,
} from './viewer-render-types.js';
import { defineFeatures } from '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import type { WarDocumentViewer } from './war-document-viewer.js';
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';
import { disposeCurrentDocument, handleLoadCancelled, setLoadState } from './document-viewer-lifecycle.js';
import { load } from './document-viewer-loading.js';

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
