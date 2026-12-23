/** Public types of the document viewer. Every name starts with WarDocumentViewer. */
import type {
  WarDocumentViewerAnnotationItem,
  WarDocumentViewerFontInfo,
  WarDocumentViewerFormFieldItem,
  WarDocumentViewerPaintContext,
  WarDocumentViewerTextItem,
} from './viewer-render-types.js';

/** Why a load failed. */
import type { WarDocumentViewerInfo } from './viewer-error.js';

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
