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

/** The canvas density in use. */
export function getEffectivePixelRatio(host: DocumentViewerHost): number {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.pixelRatio();

}

/** The scale a page canvas was rendered at, after the size limits. */
export function getRenderScale(host: DocumentViewerHost, page: number): number {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getRenderScale(page);

}

/** The tiles on a page (1-based), nearest the viewport first. */
export function getVisibleTiles(host: DocumentViewerHost, page: number,): ReturnType<WarDocumentViewerRenderer['getVisibleTiles']> {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getVisibleTiles(page);

}

/** What the render pass found so far. */
export function getRenderDiagnostics(host: DocumentViewerHost): WarDocumentViewerRenderDiagnostics {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.diagnostics();

}

/** The element of a page (1-based), or null. */
export function getPageElement(host: DocumentViewerHost, page: number): HTMLElement | null {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getPageElement(page);

}

/** Turns a layer on or off. Throws for a layer name that does not exist. */
export function setLayerEnabled(host: DocumentViewerHost, name: WarDocumentViewerLayerName, enabled: boolean): void {
  const internals = getDocumentViewerInternals(host);
  if (!isLayerName(name))
    throw new WarDocumentViewerError(
      'format',
      `Unknown layer "${String(name)}".`,
      {
        subtype: 'unknown-layer',
      },
    );
  host.layers = { ...host.layers, [name]: enabled };
  internals.renderer.syncLayers();

}

/** How many times each layer was built; a disabled layer does no work. */
export function getLayerBuildCount(host: DocumentViewerHost): Record<string, number> {
  const internals = getDocumentViewerInternals(host);
  return { ...internals.renderer.layerBuilds };

}
