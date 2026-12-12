/** Public types of the document viewer. Every name starts with WarDocumentViewer. */
import type {
  WarDocumentViewerAnnotationItem,
  WarDocumentViewerFontInfo,
  WarDocumentViewerFormFieldItem,
  WarDocumentViewerPaintContext,
  WarDocumentViewerTextItem,
} from './viewer-render-types.js';

/** Why a load failed. */
export type WarDocumentViewerErrorCode =
  | 'http'
  | 'network'
  | 'cors'
  | 'timeout'
  | 'format'
  | 'corrupt'
  | 'unsupported-type'
  | 'too-large'
  | 'password'
  | 'source'
  | 'decoder';

/** Which phase of a load a state belongs to. */
export type WarDocumentViewerLoadState =
  'idle' | 'loading' | 'password' | 'loaded' | 'error';

/** How the bytes of a document arrived. */
export type WarDocumentViewerLoadMode = 'full' | 'range' | 'memory' | 'stream';

/** Everything the viewer accepts as a document source. */
export type WarDocumentViewerSource =
  | string
  | ArrayBuffer
  | Uint8Array
  | Blob
  | ReadableStream<Uint8Array>
  | null
  | undefined;

/** How a string source is interpreted. */
export type WarDocumentViewerSourceEncoding =
  'auto' | 'url' | 'base64' | 'data-uri' | 'base64url';

/** Typed failure of a load. */
export class WarDocumentViewerError extends Error {
  readonly code: WarDocumentViewerErrorCode;
  readonly status: number | undefined;
  readonly subtype: string | undefined;
  override readonly cause: unknown;
  constructor(
    code: WarDocumentViewerErrorCode,
    message: string,
    extra: { status?: number; subtype?: string; cause?: unknown } = {},
  ) {
    super(message);
    this.name = 'WarDocumentViewerError';
    this.code = code;
    this.status = extra.status;
    this.subtype = extra.subtype;
    this.cause = extra.cause;
  }
}

/** Facts about the open document. */
export interface WarDocumentViewerInfo {
  format: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
  loadMode: WarDocumentViewerLoadMode;
  encrypted: boolean;
}

/** Download progress; total is null when the length is unknown. */
export interface WarDocumentViewerProgress {
  loaded: number;
  total: number | null;
  percent: number | null;
}

/** A fetch implementation the viewer can call. */
export type WarDocumentViewerFetch = (
  url: string,
  init: RequestInit,
) => Promise<Response>;

/** Automatic retry policy. */
export interface WarDocumentViewerRetry {
  attempts?: number;
  baseDelay?: number;
  maxDelay?: number;
  retryOn?: readonly number[] | ((error: WarDocumentViewerError) => boolean);
}

/** Result of an auth challenge: a bearer token or headers to merge. */
export type WarDocumentViewerAuthResult = string | Record<string, string>;

/** Called on 401/403 so the host can refresh credentials. */
export type WarDocumentViewerAuthChallenge = (info: {
  status: number;
  url: string;
}) => Promise<WarDocumentViewerAuthResult>;

/** Why the password is being requested. */
export interface WarDocumentViewerPasswordRequest {
  attempt: number;
  reason: 'need' | 'incorrect';
}

/** Supplies a password without showing the built-in prompt. */
export type WarDocumentViewerPasswordProvider = (
  request: WarDocumentViewerPasswordRequest,
) => Promise<string>;

/** Context handed to the loading and error templates. */
export interface WarDocumentViewerTemplateContext {
  state: WarDocumentViewerLoadState;
  progress: WarDocumentViewerProgress;
  error: WarDocumentViewerError | null;
}

/** Streaming reader over a source; used by decoders that fetch lazily. */
export interface WarDocumentViewerBytes {
  bytes: Uint8Array;
  info: WarDocumentViewerInfo;
}

/** What a decoder returns for an opened document. */
export interface WarDocumentViewerDecoded {
  pageCount: number;
  /** Paints page one (or all pages) into the host. */
  render(host: HTMLElement): void;
  dispose?(): void;
}

/** A pluggable format decoder. */
export interface WarDocumentViewerDecoder {
  name: string;
  formats: readonly string[];
  /** Higher wins when several decoders handle a format; ties go to the first registered. */
  priority?: number;
  capabilities?: WarDocumentViewerCapabilities;
  /** Extra signature check, run when the format was not decided another way. */
  detect?(bytes: Uint8Array): boolean;
  /** Worker script that can run the decoding off the main thread. */
  workerUrl?: string;
  decode?(
    input: WarDocumentViewerBytes,
    options: { password?: string },
  ): Promise<WarDocumentViewerDecoded>;
  /** Page-by-page alternative to `decode`. */
  open?(
    input: WarDocumentViewerBytes,
    options: { password?: string; signal?: AbortSignal; prepared?: unknown },
  ): Promise<WarDocumentViewerDocumentHandle>;
  /** Optional: paint a preview from the first bytes while loading continues. */
  decodeFirstPage?(
    prefix: Uint8Array,
    host: HTMLElement,
    info: WarDocumentViewerInfo,
  ): boolean;
}

/** Memory estimate in bytes. */
export interface WarDocumentViewerMemoryUsage {
  documentBytes: number;
  total: number;
}

/** One page produced by a decoder. */
export interface WarDocumentViewerPageHandle {
  /** Paints the page into the host. Optional when the page paints a canvas with `paint`. */
  render?(host: HTMLElement, signal?: AbortSignal): void | Promise<void>;
  /** Page size in page units (CSS pixels at zoom 1). */
  width?: number;
  height?: number;
  /** Page-space origin of the page box; the layers subtract it. */
  origin?: { x: number; y: number };
  /** Heavy parsing done before rasterising; counted as the parse phase. */
  parse?(signal: AbortSignal): void | Promise<void>;
  /** Draws the page onto a canvas, honouring pixel ratio, scale limits and tiles. */
  paint?(context: WarDocumentViewerPaintContext): void | Promise<void>;
  /** Positioned text for the selectable text layer. */
  getTextItems?(): readonly WarDocumentViewerTextItem[];
  /** Annotations for the annotation layer. */
  getAnnotations?(): readonly WarDocumentViewerAnnotationItem[];
  /** Fields for the form layer. */
  getFormFields?(): readonly WarDocumentViewerFormFieldItem[];
  /** Fonts the page references. */
  getFonts?(): readonly WarDocumentViewerFontInfo[];
  /** Data sent to the render worker when one is configured. */
  workerPayload?(): unknown;
  /** Page images carry their own interpolation hint. */
  interpolate?: boolean;
  /** A page that failed to decode; shown as an inline placeholder. */
  errorCode?: string;
}

/** An opened document from a decoder registered with `open`. */
export interface WarDocumentViewerDocumentHandle {
  pageCount: number;
  getPage(index: number): Promise<WarDocumentViewerPageHandle>;
  dispose(): void;
  /** Facts the decoder wants to show, such as image size or TIFF compression. */
  metadata?: Record<string, unknown>;
}

/** Features a decoder supports; the toolbar and panels adapt to them. */
export interface WarDocumentViewerCapabilities {
  search?: boolean;
  textLayer?: boolean;
  zoom?: boolean;
  rotate?: boolean;
  thumbnails?: boolean;
  print?: boolean;
  [key: string]: boolean | undefined;
}

/** Where a format decision came from. */
export type WarDocumentViewerDetectionSignal =
  'explicit' | 'sniff' | 'mime' | 'extension';

/** How the viewer decides the format. */
export interface WarDocumentViewerDetection {
  order?: readonly WarDocumentViewerDetectionSignal[];
  sniff?: boolean;
  sniffBytes?: number;
  conflictPolicy?: 'trust-content' | 'trust-declared' | 'reject';
}

/** Limits that stop hostile or oversized files before they allocate memory. */
export interface WarDocumentViewerPolicy {
  allowedFormats?: readonly string[];
  maxBytes?: number;
  maxPixels?: number;
  maxPages?: number;
  decodeTimeoutMs?: number;
}

/** What the viewer shows when a file cannot be opened. */
export interface WarDocumentViewerFallback {
  showDownload?: boolean;
  template?: (context: {
    fileName: string;
    fileSize: number;
    format: string;
    mimeType: string;
    reason: string;
    download: () => void;
  }) => import('lit').TemplateResult;
}

/** Image options. */
export interface WarDocumentViewerImageOptions {
  respectExifOrientation?: boolean;
  colorManagement?: 'auto' | 'none';
  animation?: boolean | { autoplay?: boolean };
}

/** SVG options. */
export interface WarDocumentViewerSvgOptions {
  mode?: 'sanitize' | 'img';
  allowExternalResources?: boolean;
}

/** Plain text options. */
export interface WarDocumentViewerTextOptions {
  encoding?: string;
  wrap?: boolean;
  lineNumbers?: boolean;
  tabSize?: number;
}

/** Markdown options. */
export interface WarDocumentViewerMarkdownOptions {
  allowHtml?: boolean;
  gfm?: boolean;
  linkPolicy?: 'allow' | 'intercept' | 'strip';
  resolveImageUrl?: (url: string) => string;
}

/** Worker options. */
export interface WarDocumentViewerWorkerOptions {
  enabled?: boolean;
  poolSize?: number;
  /** Same-origin URL of the render worker script (a blob URL works too). */
  src?: string;
  /** Draw in the worker on a transferred OffscreenCanvas when the browser has one. */
  useOffscreenCanvas?: boolean;
  /** What to do when the worker cannot run: render on the main thread or fail. */
  fallback?: 'main-thread' | 'error';
  /** Share one worker between all viewers that use the same script. */
  shared?: boolean;
  /** Milliseconds to wait for the worker to report ready. */
  readyTimeout?: number;
}

/** Diagnostics options. */
export interface WarDocumentViewerDiagnosticsOptions {
  enabled?: boolean;
  redact?: boolean;
}

/** One entry of the detection and decoding timeline. */
export interface WarDocumentViewerDiagnosticEntry {
  phase: string;
  detail: string;
  ms: number;
}

/** Loads a decoder on first use. */
export type WarDocumentViewerDecoderLoader = (
  name: string,
  assetBaseUrl: string,
) => Promise<WarDocumentViewerDecoder>;

/** A converter that turns one format into another, for example Office into PDF. */
export interface WarDocumentViewerConverter {
  name: string;
  /** Format names or extensions handled, for example `docx`. */
  formats: readonly string[];
  targetFormat: string;
  cacheKey?: (blob: Blob) => string;
  convert(blob: Blob, signal: AbortSignal): Promise<Blob>;
}
