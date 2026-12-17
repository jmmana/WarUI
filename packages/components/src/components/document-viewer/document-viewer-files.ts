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
import { load } from './document-viewer-loading.js';

/** Executes rejectDroppedFile for WarDocumentViewer. */
export function rejectDroppedFile(host: DocumentViewerHost, error: WarDocumentViewerError): void {
  host.rejection = error;
  host.lastError = error;
  host.emit('loaderror', { loadId: host.loadId, error, rejected: true });

}

/** Validates a chosen or dropped file, then opens it. */
export async function openDroppedFile(host: DocumentViewerHost, file: File): Promise<void> {
  host.emit('fileopen', { file, name: file.name, size: file.size });
  if (host.maxFileSize > 0 && file.size > host.maxFileSize)
    return rejectDroppedFile(host, 
      new WarDocumentViewerError('too-large', 'The file is too large.'),
    );
  if (host.acceptedTypes.length) {
    const ext = file.name.split('.').pop() ?? '';
    const format = formatFromHint(file.type) ?? formatFromHint(ext);
    const ok = host.acceptedTypes.some((entry) => {
      if (entry === '*' || entry === '*/*') return true;
      if (entry.endsWith('/*'))
        return file.type.startsWith(entry.slice(0, -1));
      const wanted = formatFromHint(entry);
      return wanted !== null && wanted === format;
    });
    if (!ok)
      return rejectDroppedFile(host, 
        new WarDocumentViewerError(
          'unsupported-type',
          'That file type is not accepted.',
        ),
      );
  }
  await host.load(file).catch(() => undefined);

}

/** Handles handleFilePick for WarDocumentViewer. */
export function handleFilePick(host: DocumentViewerHost, event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (file) void openDroppedFile(host, file);

}

/** Handles handleDragEnter for WarDocumentViewer. */
export function handleDragEnter(host: DocumentViewerHost, event: DragEvent): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  event.preventDefault();
  internals.dragDepth += 1;
  host.dragging = true;

}

/** Handles handleDragOver for WarDocumentViewer. */
export function handleDragOver(host: DocumentViewerHost, event: DragEvent): void {
  if (host.allowDrop) event.preventDefault();

}

/** Handles handleDragLeave for WarDocumentViewer. */
export function handleDragLeave(host: DocumentViewerHost): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  internals.dragDepth = Math.max(0, internals.dragDepth - 1);
  if (!internals.dragDepth) host.dragging = false;

}

/** Handles handleFileDrop for WarDocumentViewer. */
export function handleFileDrop(host: DocumentViewerHost, event: DragEvent): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.allowDrop) return;
  event.preventDefault();
  internals.dragDepth = 0;
  host.dragging = false;
  const file = event.dataTransfer?.files?.[0];
  if (!file)
    return rejectDroppedFile(host, 
      new WarDocumentViewerError('source', 'Only files can be dropped here.'),
    );
  void openDroppedFile(host, file);

}
