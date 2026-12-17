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
export type WarDocumentViewerTemplateResult = TemplateResult;

export const DEFAULT_MESSAGES: Record<WarDocumentViewerErrorCode, string> = {
  http: 'The server could not deliver the document.',
  network: 'The document could not be reached. Check the connection.',
  cors: 'The browser blocked the request (CORS). The server must allow this origin.',
  timeout: 'The document took too long to load.',
  format: 'The document data is not in a valid format.',
  corrupt: 'The document is damaged or incomplete.',
  'unsupported-type': 'This kind of document cannot be opened.',
  'too-large': 'The document is larger than the allowed size.',
  password: 'The document could not be unlocked.',
  source: 'There is no document to open.',
  decoder: 'The document could not be read.',
};

export const EXTENSION_ACCEPT: Record<string, string> = {
  pdf: '.pdf',
  png: '.png',
  jpeg: '.jpg,.jpeg',
  gif: '.gif',
  webp: '.webp',
  avif: '.avif',
  tiff: '.tif,.tiff',
  svg: '.svg',
  markdown: '.md,.markdown',
  text: '.txt',
};

export const ABORT = (): DOMException =>
  new DOMException('The load was cancelled.', 'AbortError');


export const formatPercent = (loaded: number, total: number | null): number | null =>
  total && total > 0 ? Math.min(100, Math.floor((loaded / total) * 100)) : null;


/** Maps a normalized format name to its MIME type. */
export function mimeOf(format: string): string {
  return detectMime[format] ?? 'application/octet-stream';
}
const detectMime: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  tiff: 'image/tiff',
  svg: 'image/svg+xml',
  markdown: 'text/markdown',
  text: 'text/plain',
};
