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
import { close } from './document-viewer-controls.js';
import { load } from './document-viewer-loading.js';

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
