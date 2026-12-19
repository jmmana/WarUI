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
  type LoaderOptions, type LoadedBytes,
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
import { ABORT, formatPercent, mimeOf } from './document-viewer-constants.js';
import { buildDecoderRegistry, getDecoders, loadLazyDecoder, renderDocumentPages } from './document-viewer-decoders.js';
import { disposeCurrentDocument, failLoad, getPagesHost, handleLoadCancelled, setLoadState, supersedeLoad } from './document-viewer-lifecycle.js';
import { openDocumentHandle } from './document-viewer-open.js';

/**
* Opens a document. Resolves with its info, or null when the load was
* cancelled or replaced; rejects with a typed error otherwise.
*
* @param source A new source; omitted, the `source` property is used.
*/
/** Classifies a load failure as cancellation or WarDocumentViewerError and emits failure state. */
import { detectAndResolveDecoder, commitLoadedDocument } from './document-viewer-detection.js';

/** Classifies a load failure as cancellation or WarDocumentViewerError and emits failure state. */
function handleLoadFailure(host: DocumentViewerHost, raw: unknown, id: number, controller: AbortController): null {
  const internals = getDocumentViewerInternals(host);
    if (isAbort(raw) || controller.signal.aborted) {
      if (id === host.loadId && internals.handled !== id)
        handleLoadCancelled(host, id, 'cancelled');
      return null;
    }
    const error =
      raw instanceof WarDocumentViewerError
        ? raw
        : new WarDocumentViewerError(
            'decoder',
            'The document could not be read.',
            {
              cause: raw,
            },
          );
    if (id === host.loadId) failLoad(host, id, error);
    throw error;
}

/** Executes load. */
export async function load(host: DocumentViewerHost, source?: WarDocumentViewerSource, options: { signal?: AbortSignal } = {},): Promise<WarDocumentViewerInfo | null> {
  const internals = getDocumentViewerInternals(host);
  if (internals.destroyed) return null;
  if (source !== undefined) {
    internals.lastSource = source;
    host.source = source;
  } else internals.lastSource = host.source;
  const given = source !== undefined ? source : host.source;
  supersedeLoad(host);
  const controller = new AbortController();
  internals.controller = controller;
  const id = host.loadId + 1;
  host.loadId = id;
  host.rejection = null;
  host.lastError = null;
  internals.firstPage = false;
  const link = (): void => controller.abort();
  const extra = options.signal;
  host.signal?.addEventListener('abort', link, { once: true });
  extra?.addEventListener('abort', link, { once: true });
  if (host.signal?.aborted || extra?.aborted) controller.abort();
  host.loadProgress = { loaded: 0, total: null, percent: null };
  setLoadState(host, 'loading');
  host.emit('loadstart', { loadId: id });
  try {
    return await runDocumentLoad(host, given, id, controller);
  } catch (raw) {
    return handleLoadFailure(host, raw, id, controller);
  } finally {
    host.signal?.removeEventListener('abort', link);
    extra?.removeEventListener('abort', link);
    if (internals.controller === controller) internals.controller = null;
  }

}

/** Executes runDocumentLoad for WarDocumentViewer. */
/** Builds LoaderOptions wired to the viewer's progress, retry, chunk, and prefix callbacks. */
function buildLoaderOptions(host: DocumentViewerHost, given: WarDocumentViewerSource, id: number, controller: AbortController): LoaderOptions {
  const internals = getDocumentViewerInternals(host);
  const retry = host.retry ?? {};
  const options: LoaderOptions = {
    source: given,
    sourceEncoding: host.sourceEncoding,
    transferBuffer: host.transferBuffer,
    fetchFn: host.fetchFn,
    signal: controller.signal,
    headers: { ...host.requestHeaders },
    credentials: host.withCredentials,
    mode: host.requestMode,
    referrerPolicy: host.referrerPolicy,
    retry: { attempts: retry.attempts ?? 0, baseDelay: retry.baseDelay ?? 500, maxDelay: retry.maxDelay ?? 8000, ...(retry.retryOn !== undefined ? { retryOn: retry.retryOn } : {}) },
    timeout: host.timeout,
    stallTimeout: host.stallTimeout,
    rangeRequests: host.rangeRequests,
    rangeFallback: host.rangeFallback,
    rangeChunkSize: Math.max(1, host.rangeChunkSize),
    maxConcurrentRequests: Math.max(1, host.maxConcurrentRequests),
    streamLength: host.streamLength,
    maxFileSize: host.maxFileSize,
    onAuthChallenge: host.onAuthChallenge,
    onProgress: (loaded, total) => {
      if (id !== host.loadId) return;
      const progress = {
        loaded,
        total,
        percent: formatPercent(loaded, total),
      };
      host.loadProgress = progress;
      host.emit('loadprogress', { loadId: id, ...progress });
    },
    onRetry: (attempt, delay, error) => {
      if (id === host.loadId)
        host.emit('loadretry', { loadId: id, attempt, delay, error });
    },
    onChunk: (index, count, size, state: ChunkState) => {
      if (id === host.loadId)
        host.emit('chunkloaded', { loadId: id, index, count, size, state });
    },
    onPrefix: (prefix) => {
      if (id === host.loadId) paintFirstPagePrefix(host, prefix, id);
    },
  };
  return options;
}

/** Records diagnostics and emits policyviolation when a document load fails. */
function handleRunError(host: DocumentViewerHost, id: number, diag: WarDocumentViewerDiagnostics, error: unknown): never {
  host.diagnosticsLog = diag.entries;
  if (error instanceof WarDocumentViewerError && error.subtype?.startsWith('policy:'))
    host.emit('policyviolation', { loadId: id, rule: error.subtype.slice(7), message: error.message });
  throw error;
}

/** Executes runDocumentLoad. */
export async function runDocumentLoad(host: DocumentViewerHost, given: WarDocumentViewerSource, id: number, controller: AbortController,): Promise<WarDocumentViewerInfo | null> {
  const internals = getDocumentViewerInternals(host);
  const options = buildLoaderOptions(host, given, id, controller);
  const loaded = await loadBytes(options);
  if (id !== host.loadId || controller.signal.aborted) throw ABORT();
  const diag = new WarDocumentViewerDiagnostics(
    host.diagnostics?.enabled === true,
    host.diagnostics?.redact === true,
  );
  diag.add('sniff', diag.summarize(loaded.bytes));
  internals.lastBytes = loaded.bytes;
  internals.lastFacts = { fileName: loaded.fileName, mimeType: loaded.mimeType };
  const registry = buildDecoderRegistry(host);
  const policy = host.policy ?? {};
  try {
    const { decision, mime, decoder } = await detectAndResolveDecoder(host, loaded, id, registry, policy, diag);
    const info = makeInfo(
      { format: decision.format, mime },
      {
        fileName: loaded.fileName,
        fileSize: loaded.bytes.byteLength,
        loadMode: loaded.mode,
      },
    );
    internals.lastInfo = info;
    const handle = await openDocumentHandle(host, 
      decoder,
      loaded.bytes,
      info,
      id,
      controller,
      diag,
    );
    if (id !== host.loadId || controller.signal.aborted) {
      handle.dispose();
      throw ABORT();
    }
    checkPolicy(policy, { pages: handle.pageCount });
    info.pageCount = handle.pageCount;
    return await commitLoadedDocument(host, handle, info, loaded.bytes, decoder, id, controller, diag);
  } catch (error) {
    handleRunError(host, id, diag, error);
  }
}
/** Executes paintFirstPagePrefix for WarDocumentViewer. */
export function paintFirstPagePrefix(host: DocumentViewerHost, prefix: Uint8Array, id: number): void {
  const internals = getDocumentViewerInternals(host);
  if (!host.progressiveRender || internals.firstPage) return;
  const detected = detectFormat(prefix);
  const decoder = buildDecoderRegistry(host).find(detected.format);
  const pagesHost = getPagesHost(host);
  if (!decoder?.decodeFirstPage || !pagesHost) return;
  const info = makeInfo(detected, { fileSize: prefix.byteLength });
  if (decoder.decodeFirstPage(prefix, pagesHost, info)) {
    internals.firstPage = true;
    host.emit('firstpagerendered', { loadId: id, partial: true });
  }

}
