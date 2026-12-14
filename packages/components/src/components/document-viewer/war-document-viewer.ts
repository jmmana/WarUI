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
  runDecoderConformance,
  WarDocumentViewerDiagnostics,
  WarDocumentViewerRegistry,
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

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
export type WarDocumentViewerTemplateResult = TemplateResult;

const DEFAULT_MESSAGES: Record<WarDocumentViewerErrorCode, string> = {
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

const EXTENSION_ACCEPT: Record<string, string> = {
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

const ABORT = (): DOMException =>
  new DOMException('The load was cancelled.', 'AbortError');

const formatPercent = (loaded: number, total: number | null): number | null =>
  total && total > 0 ? Math.min(100, Math.floor((loaded / total) * 100)) : null;

/**
 * A free document viewer: opens documents from URLs, memory, files, base64 and
 * streams, with typed loading states, retry, cancellation and password prompts.
 *
 * Built-in decoders paint images, SVG, text and Markdown, and read PDF
 * structure (page count, encryption). Painting PDF pages needs a decoder
 * plug-in registered through `decoders`.
 *
 * @tag war-document-viewer
 * @fires {CustomEvent} war-loadstart - A load began.
 * @fires {CustomEvent} war-loadprogress - Bytes arrived.
 * @fires {CustomEvent} war-loadcomplete - The document opened.
 * @fires {CustomEvent} war-loaderror - A load or a rejected file failed.
 * @fires {CustomEvent} war-loadcancelled - A load was cancelled or replaced.
 * @fires {CustomEvent} war-loadretry - A failed request will be retried.
 * @fires {CustomEvent} war-loadstatechange - The load state changed.
 * @fires {CustomEvent} war-fileopen - A user chose or dropped a file.
 * @fires {CustomEvent} war-passwordrequired - The document needs a password.
 * @fires {CustomEvent} war-chunkloaded - A range chunk arrived.
 * @fires {CustomEvent} war-firstpagerendered - The first page is visible.
 * @fires {CustomEvent} war-documentinteractive - The document can be used.
 * @fires {CustomEvent} war-documentclosed - The document was closed.
 * @fires {CustomEvent} war-pagerendered - One page finished with all its enabled layers.
 * @fires {CustomEvent} war-layerchange - A layer was turned on or off.
 * @fires {CustomEvent} war-renderqualityclamped - A canvas was rendered at a lower scale than requested.
 * @fires {CustomEvent} war-workerready - The render worker started.
 * @fires {CustomEvent} war-workererror - The render worker failed to start or crashed.
 * @fires {CustomEvent} war-renderfallback - Rendering moved to the main thread.
 * @fires {CustomEvent} war-rendererror - A page failed to render.
 * @fires {CustomEvent} war-previewrendered - A low-resolution preview of a page was shown.
 * @fires {CustomEvent} war-tilerendered - A tile of a zoomed page was painted.
 * @fires {CustomEvent} war-pixelratiochange - The device pixel ratio changed.
 * @csspart viewer - The outer frame.
 * @csspart pages - The page container.
 */
export class WarDocumentViewer extends WarElement {
  static override styles = [WarElement.styles, viewerStyles];
  static override properties: PropertyDeclarations = {
    source: { attribute: false },
    sourceEncoding: { attribute: 'source-encoding' },
    transferBuffer: { type: Boolean, attribute: 'transfer-buffer' },
    formatHint: { attribute: 'format-hint' },
    acceptedTypes: {
      attribute: 'accepted-types',
      converter: {
        fromAttribute: (v: string | null): string[] =>
          v
            ? v
                .split(',')
                .map((x) => x.trim())
                .filter(Boolean)
            : [],
        toAttribute: (v: string[]): string => v.join(','),
      },
    },
    maxFileSize: { type: Number, attribute: 'max-file-size' },
    showOpenButton: { type: Boolean, attribute: 'show-open-button' },
    allowDrop: { type: Boolean, attribute: 'allow-drop' },
    showCancelButton: { type: Boolean, attribute: 'show-cancel-button' },
    showLoadingIndicator: {
      type: Boolean,
      attribute: 'show-loading-indicator',
    },
    progressStyle: { attribute: 'progress-style' },
    keepPreviousOnCancel: {
      type: Boolean,
      attribute: 'keep-previous-on-cancel',
    },
    loadingTemplate: { attribute: false },
    progressTemplate: { attribute: false },
    errorTemplate: { attribute: false },
    dropOverlayTemplate: { attribute: false },
    passwordPromptTemplate: { attribute: false },
    errorMessages: { attribute: false },
    requestHeaders: { attribute: false },
    withCredentials: { attribute: 'with-credentials' },
    requestMode: { attribute: 'request-mode' },
    referrerPolicy: { attribute: 'referrer-policy' },
    fetchFn: { attribute: false },
    onAuthChallenge: { attribute: false },
    retry: { attribute: false },
    timeout: { type: Number },
    stallTimeout: { type: Number, attribute: 'stall-timeout' },
    rangeRequests: { attribute: 'range-requests' },
    rangeFallback: { attribute: 'range-fallback' },
    rangeChunkSize: { type: Number, attribute: 'range-chunk-size' },
    maxConcurrentRequests: {
      type: Number,
      attribute: 'max-concurrent-requests',
    },
    prefetchPages: { type: Number, attribute: 'prefetch-pages' },
    zoom: { type: Number },
    yieldInterval: { type: Number, attribute: 'yield-interval' },
    progressive: { attribute: false },
    tiling: { attribute: false },
    pageBackground: { attribute: 'page-background' },
    pageBorder: { type: Boolean, attribute: 'page-border' },
    imageSmoothing: { type: Boolean, attribute: 'image-smoothing' },
    imageSmoothingQuality: { attribute: 'image-smoothing-quality' },
    respectInterpolateFlag: {
      type: Boolean,
      attribute: 'respect-interpolate-flag',
    },
    maxCanvasPixels: { type: Number, attribute: 'max-canvas-pixels' },
    maxCanvasDimension: { type: Number, attribute: 'max-canvas-dimension' },
    pixelRatio: {
      attribute: 'pixel-ratio',
      converter: {
        fromAttribute: (v: string | null): 'auto' | number => {
          const n = Number(v);
          return v && Number.isFinite(n) && n > 0 ? n : 'auto';
        },
        toAttribute: (v: 'auto' | number): string => String(v),
      },
    },
    layers: { attribute: false },
    progressiveRender: { type: Boolean, attribute: 'progressive-render' },
    streamLength: { type: Number, attribute: 'stream-length' },
    passwordProvider: { attribute: false },
    maxPasswordAttempts: { type: Number, attribute: 'max-password-attempts' },
    decoders: { attribute: false },
    signal: { attribute: false },
    loadState: { reflect: true, attribute: 'load-state' },
    loadProgress: { attribute: false },
    lastError: { attribute: false },
    documentInfo: { attribute: false },
    loadId: { type: Number, attribute: false },
    policy: { attribute: false },
    detection: { attribute: false },
    fallback: { attribute: false },
    image: { attribute: false },
    svg: { attribute: false },
    text: { attribute: false },
    markdown: { attribute: false },
    worker: { attribute: false },
    diagnostics: { attribute: false },
    converters: { attribute: false },
    decoderLoader: { attribute: false },
    assetBaseUrl: { attribute: 'asset-base-url' },
    capabilities: { attribute: false },
    diagnosticsLog: { attribute: false },
    dragging: { state: true },
    rejection: { state: true },
    passwordPrompt: { state: true },
  };

  /** What to open: a URL, base64 text, bytes, a Blob or File, or a stream. */
  declare source: WarDocumentViewerSource;
  /** How a string source is read: auto-detected, base64, base64url or a data URI. */
  declare sourceEncoding: WarDocumentViewerSourceEncoding;
  /** Detach the caller's ArrayBuffer after copying it, so memory is not held twice. */
  declare transferBuffer: boolean;
  /** Forces the format instead of detecting it (a format name, MIME type or extension). */
  declare formatHint: string;
  /** Formats, MIME types or extensions that may be opened; empty accepts all. */
  declare acceptedTypes: string[];
  /** Largest file in bytes; 0 means no limit. */
  declare maxFileSize: number;
  /** Shows the Open button. */
  declare showOpenButton: boolean;
  /** Lets users drop a file onto the viewer. */
  declare allowDrop: boolean;
  /** Shows a Cancel button while loading. */
  declare showCancelButton: boolean;
  /** Shows the built-in loading indicator. */
  declare showLoadingIndicator: boolean;
  /** How the built-in progress looks: a bar or plain text. */
  declare progressStyle: 'bar' | 'text';
  /** After a cancel, restore the document that was open before. */
  declare keepPreviousOnCancel: boolean;
  /** Replaces the whole loading indicator. */
  declare loadingTemplate:
    | ((
        context: WarDocumentViewerTemplateContext,
      ) => WarDocumentViewerTemplateResult)
    | null;
  /** Replaces the progress display inside the loading indicator. */
  declare progressTemplate:
    | ((progress: WarDocumentViewerProgress) => WarDocumentViewerTemplateResult)
    | null;
  /** Replaces the error panel. */
  declare errorTemplate:
    | ((
        context: WarDocumentViewerTemplateContext,
      ) => WarDocumentViewerTemplateResult)
    | null;
  /** Replaces the drag-and-drop overlay. */
  declare dropOverlayTemplate: (() => WarDocumentViewerTemplateResult) | null;
  /** Replaces the password dialog. */
  declare passwordPromptTemplate:
    | ((request: {
        attempt: number;
        reason: 'need' | 'incorrect';
        submit: (password: string) => void;
        cancel: () => void;
      }) => WarDocumentViewerTemplateResult)
    | null;
  /** Overrides the message shown for an error code. */
  declare errorMessages: Partial<Record<WarDocumentViewerErrorCode, string>>;
  /** Headers sent with every request. */
  declare requestHeaders: Record<string, string>;
  /** Credentials policy of requests: omit, same-origin or include. */
  declare withCredentials: 'omit' | 'same-origin' | 'include';
  /** Fetch mode: cors, same-origin, no-cors or navigate; empty uses the default. */
  declare requestMode: RequestMode | '';
  /** Referrer policy of requests; empty uses the default. */
  declare referrerPolicy: ReferrerPolicy | '';
  /** Replaces fetch for URL sources. */
  declare fetchFn: WarDocumentViewerFetch | null;
  /** Called once on 401 or 403 so the host can refresh a token. */
  declare onAuthChallenge: WarDocumentViewerAuthChallenge | null;
  /** Retry policy; attempts default to 0. */
  declare retry: WarDocumentViewerRetry;
  /** Total request time limit in milliseconds; 0 means none. */
  declare timeout: number;
  /** Longest silence between chunks in milliseconds; 0 means none. */
  declare stallTimeout: number;
  /** Range requests: auto tries them, on requires them, off never uses them. */
  declare rangeRequests: 'auto' | 'on' | 'off';
  /** When ranges are required but missing: download everything or fail. */
  declare rangeFallback: 'full' | 'error';
  /** Bytes per range chunk. */
  declare rangeChunkSize: number;
  /** Chunk requests in flight at once. */
  declare maxConcurrentRequests: number;
  /** Pages fetched ahead of the current page by page-aware decoders. */
  declare prefetchPages: number;
  /** Page scale: CSS size of a page is its size in page units times zoom. */
  declare zoom: number;
  /** Milliseconds of main-thread rendering before the viewer yields to the event loop. */
  declare yieldInterval: number;
  /** Paints a low-resolution preview of each page before the full render. */
  declare progressive: WarDocumentViewerProgressive;
  /** Renders tiles instead of one canvas when the zoom passes `threshold`. */
  declare tiling: WarDocumentViewerTiling;
  /** What lies under the page content: `paper` (the theme paper colour), `transparent` or any CSS colour. */
  declare pageBackground: string;
  /** Draws a thin border around each page. */
  declare pageBorder: boolean;
  /** Interpolate scaled raster images; turn off to keep pixel art and barcodes crisp. */
  declare imageSmoothing: boolean;
  /** Interpolation quality where the browser supports it. */
  declare imageSmoothingQuality: 'low' | 'medium' | 'high';
  /** Keep images smooth that the document marks for interpolation. */
  declare respectInterpolateFlag: boolean;
  /** Largest canvas area in pixels; bigger renders lose density instead of failing. */
  declare maxCanvasPixels: number;
  /** Largest canvas width or height in pixels. */
  declare maxCanvasDimension: number;
  /** Canvas density: `auto` follows devicePixelRatio, or a fixed number. */
  declare pixelRatio: 'auto' | number;
  /** Which page layers are built; a missing key means enabled. */
  declare layers: WarDocumentViewerLayers;
  /** Paint the first page from the first bytes before the download ends. */
  declare progressiveRender: boolean;
  /** Total length of a stream source, when known. */
  declare streamLength: number | null;
  /** Supplies passwords in code instead of the built-in prompt. */
  declare passwordProvider: WarDocumentViewerPasswordProvider | null;
  /** Password attempts allowed; 0 means unlimited. */
  declare maxPasswordAttempts: number;
  /** Extra decoders, tried before the built-in ones. */
  declare decoders: WarDocumentViewerDecoder[];
  /** Cancels the current load when it aborts. */
  declare signal: AbortSignal | null;
  /** Where the load is: idle, loading, password, loaded or error. */
  declare loadState: WarDocumentViewerLoadState;
  /** Bytes received so far. */
  declare loadProgress: WarDocumentViewerProgress;
  /** The most recent failure, or null. */
  declare lastError: WarDocumentViewerError | null;
  /** Facts about the open document, or null. */
  declare documentInfo: WarDocumentViewerInfo | null;
  /** Identifier of the latest load. */
  declare loadId: number;
  /** Limits on size, pixels, pages and decode time. */
  declare policy: WarDocumentViewerPolicy;
  /** How the format is decided: signal order, sniffing and conflict handling. */
  declare detection: WarDocumentViewerDetection;
  /** What the unsupported-file panel shows. */
  declare fallback: WarDocumentViewerFallback;
  /** Image options: EXIF orientation, colour management, animation. */
  declare image: WarDocumentViewerImageOptions;
  /** SVG options: sanitising mode and external resources. */
  declare svg: WarDocumentViewerSvgOptions;
  /** Plain text options: encoding, wrapping, line numbers, tab size. */
  declare text: WarDocumentViewerTextOptions;
  /** Markdown options: HTML, GFM, link policy and image URL resolver. */
  declare markdown: WarDocumentViewerMarkdownOptions;
  /** Off-main-thread decoding options. */
  declare worker: WarDocumentViewerWorkerOptions;
  /** Diagnostics timeline options. */
  declare diagnostics: WarDocumentViewerDiagnosticsOptions;
  /** Converters that turn other formats, such as Office files, into a viewable one. */
  declare converters: WarDocumentViewerConverter[];
  /** Loads a decoder the first time its format is opened. */
  declare decoderLoader: WarDocumentViewerDecoderLoader | null;
  /** Base URL handed to the decoder loader. */
  declare assetBaseUrl: string;
  /** What the active decoder supports. */
  declare capabilities: WarDocumentViewerCapabilities;
  /** The timeline of the last load when diagnostics are on. */
  declare diagnosticsLog: WarDocumentViewerDiagnosticEntry[];
  declare dragging: boolean;
  declare rejection: WarDocumentViewerError | null;
  declare passwordPrompt: {
    attempt: number;
    reason: 'need' | 'incorrect';
  } | null;

  #controller: AbortController | null = null;
  #current: {
    handle: WarDocumentViewerDocumentHandle;
    info: WarDocumentViewerInfo;
    bytes: Uint8Array;
  } | null = null;
  #lastSource: WarDocumentViewerSource = undefined;
  #passwordResolve: ((value: string | null) => void) | null = null;
  #dragDepth = 0;
  #destroyed = false;
  #firstPage = false;
  #handled = -1;
  #registered: { decoder: WarDocumentViewerDecoder; override: boolean }[] = [];
  #lastBytes: Uint8Array | null = null;
  #lastFacts: { fileName: string; mimeType: string; format?: string } = {
    fileName: '',
    mimeType: '',
  };
  #lastInfo: WarDocumentViewerInfo | null = null;
  #pool: WarDocumentViewerWorkerPool | null = null;
  #renderer = new WarDocumentViewerRenderer({
    settings: () => ({
      zoom: this.zoom,
      layers: this.layers ?? {},
      prefetchPages: this.prefetchPages,
      pixelRatio: this.pixelRatio ?? 'auto',
      maxCanvasPixels: this.maxCanvasPixels,
      tiling: this.tiling ?? {},
      progressive: this.progressive ?? {},
      worker: this.worker ?? {},
      yieldInterval: this.yieldInterval,
      pageBackground: this.pageBackground ?? 'paper',
      pageBorder: this.pageBorder !== false,
      imageSmoothing: this.imageSmoothing !== false,
      imageSmoothingQuality: this.imageSmoothingQuality ?? 'low',
      respectInterpolateFlag: this.respectInterpolateFlag !== false,
      maxCanvasDimension: this.maxCanvasDimension,
    }),
    root: () => this.#pagesHost(),
    emit: (name, detail) => this.emit(name, detail),
  });
  #animation: 'playing' | 'paused' = 'playing';
  #builtIns = createBuiltInDecoders({
    image: () => this.image ?? {},
    svg: () => this.svg ?? {},
    text: () => this.text ?? {},
    markdown: () => this.markdown ?? {},
    checkPixels: (pixels) => checkPolicy(this.policy ?? {}, { pixels }),
    checkPages: (pages) => checkPolicy(this.policy ?? {}, { pages }),
    securityWarning: (blocked) => this.emit('securitywarning', { blocked }),
    linkClick: (href, event) => this.emit('linkclick', { href, event }),
    animationPlaying: () => this.#animation === 'playing',
    animationState: (state) => {
      this.#animation = state;
      this.emit('animationstatechange', { state });
    },
  });
  #converterDecoders = new Map<
    WarDocumentViewerConverter,
    WarDocumentViewerDecoder
  >();

  constructor() {
    super();
    this.source = null;
    this.sourceEncoding = 'auto';
    this.transferBuffer = false;
    this.formatHint = '';
    this.acceptedTypes = [];
    this.maxFileSize = 0;
    this.showOpenButton = false;
    this.allowDrop = false;
    this.showCancelButton = false;
    this.showLoadingIndicator = true;
    this.progressStyle = 'bar';
    this.keepPreviousOnCancel = false;
    this.loadingTemplate = null;
    this.progressTemplate = null;
    this.errorTemplate = null;
    this.dropOverlayTemplate = null;
    this.passwordPromptTemplate = null;
    this.errorMessages = {};
    this.requestHeaders = {};
    this.withCredentials = 'same-origin';
    this.requestMode = '';
    this.referrerPolicy = '';
    this.fetchFn = null;
    this.onAuthChallenge = null;
    this.retry = { attempts: 0, baseDelay: 500, maxDelay: 8000 };
    this.timeout = 0;
    this.stallTimeout = 0;
    this.rangeRequests = 'auto';
    this.rangeFallback = 'full';
    this.rangeChunkSize = 512 * 1024;
    this.maxConcurrentRequests = 4;
    this.prefetchPages = 2;
    this.zoom = 1;
    this.yieldInterval = 16;
    this.progressive = { enabled: false, previewScale: 0.25, fade: true };
    this.tiling = { enabled: false, threshold: 2, tileSize: 512, margin: 1 };
    this.pageBackground = 'paper';
    this.pageBorder = true;
    this.imageSmoothing = true;
    this.imageSmoothingQuality = 'low';
    this.respectInterpolateFlag = true;
    this.maxCanvasPixels = DEFAULT_MAX_CANVAS_PIXELS;
    this.maxCanvasDimension = DEFAULT_MAX_CANVAS_DIMENSION;
    this.pixelRatio = 'auto';
    this.layers = {};
    this.progressiveRender = false;
    this.streamLength = null;
    this.passwordProvider = null;
    this.maxPasswordAttempts = 3;
    this.decoders = [];
    this.signal = null;
    this.loadState = 'idle';
    this.loadProgress = { loaded: 0, total: null, percent: null };
    this.lastError = null;
    this.documentInfo = null;
    this.loadId = 0;
    this.policy = {};
    this.detection = {};
    this.fallback = {};
    this.image = {};
    this.svg = {};
    this.text = {};
    this.markdown = {};
    this.worker = {
      enabled: false,
      poolSize: 2,
      fallback: 'main-thread',
      useOffscreenCanvas: true,
    };
    this.diagnostics = { enabled: false, redact: false };
    this.converters = [];
    this.decoderLoader = null;
    this.assetBaseUrl = '';
    this.capabilities = {};
    this.diagnosticsLog = [];
    this.dragging = false;
    this.rejection = null;
    this.passwordPrompt = null;
  }

  /** Estimated memory held by the open document, in bytes. */
  get memoryUsage(): number {
    return this.#current?.bytes.byteLength ?? 0;
  }

  /** The bytes of the open document, or null. */
  getDocumentBytes(): Uint8Array | null {
    return this.#current?.bytes ?? null;
  }

  /** The built-in layers from the bottom to the top. */
  static readonly layerOrder: readonly WarDocumentViewerLayerName[] =
    LAYER_ORDER;

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('layers')) this.#renderer.syncLayers();
    if (changed.has('zoom') && changed.get('zoom') !== undefined)
      void this.#renderer.refresh({ canvas: true, layout: true });
    if (
      (changed.has('maxCanvasPixels') || changed.has('maxCanvasDimension')) &&
      (changed.get('maxCanvasPixels') ?? changed.get('maxCanvasDimension')) !==
        undefined
    )
      void this.#renderer.refresh({ canvas: true });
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
      void this.#renderer.refresh({ canvas: true });
    if (
      (changed.has('pageBackground') &&
        changed.get('pageBackground') !== undefined) ||
      (changed.has('pageBorder') && changed.get('pageBorder') !== undefined)
    )
      void this.#renderer.restyle();
    if (changed.has('progressive') && changed.get('progressive') !== undefined)
      void this.#renderer.refresh({ canvas: true });
    if (changed.has('tiling') && changed.get('tiling') !== undefined)
      void this.#renderer.refresh({ canvas: true });
    if (changed.has('pixelRatio') && changed.get('pixelRatio') !== undefined)
      void this.#renderer.refresh({ canvas: true });
    if (changed.has('source') && this.source !== this.#lastSource) {
      if (
        this.source === null ||
        this.source === undefined ||
        this.source === ''
      ) {
        if (this.#lastSource !== undefined && this.#lastSource !== null)
          this.close();
        this.#lastSource = this.source;
      } else void this.load().catch(() => undefined);
    }
  }

  override disconnectedCallback(): void {
    this.#controller?.abort();
    this.#renderer.dispose();
    this.#dragDepth = 0;
    super.disconnectedCallback();
  }

  #setState(next: WarDocumentViewerLoadState): void {
    if (this.loadState === next) return;
    const previous = this.loadState;
    this.loadState = next;
    this.emit('loadstatechange', {
      state: next,
      previous,
      loadId: this.loadId,
    });
  }

  #fail(id: number, error: WarDocumentViewerError): void {
    this.#disposeCurrent();
    this.lastError = error;
    this.documentInfo = null;
    this.#setState('error');
    this.emit('loaderror', { loadId: id, error });
  }

  #disposeCurrent(): void {
    this.#renderer.clear();
    this.#current?.handle.dispose();
    this.#current = null;
    this.capabilities = {};
    this.#pagesHost()?.replaceChildren();
  }

  #pagesHost(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.pages') ?? null;
  }

  /**
   * Opens a document. Resolves with its info, or null when the load was
   * cancelled or replaced; rejects with a typed error otherwise.
   *
   * @param source A new source; omitted, the `source` property is used.
   */
  async load(
    source?: WarDocumentViewerSource,
    options: { signal?: AbortSignal } = {},
  ): Promise<WarDocumentViewerInfo | null> {
    if (this.#destroyed) return null;
    if (source !== undefined) {
      this.#lastSource = source;
      this.source = source;
    } else this.#lastSource = this.source;
    const given = source !== undefined ? source : this.source;
    this.#supersede();
    const controller = new AbortController();
    this.#controller = controller;
    const id = this.loadId + 1;
    this.loadId = id;
    this.rejection = null;
    this.lastError = null;
    this.#firstPage = false;
    const link = (): void => controller.abort();
    const extra = options.signal;
    this.signal?.addEventListener('abort', link, { once: true });
    extra?.addEventListener('abort', link, { once: true });
    if (this.signal?.aborted || extra?.aborted) controller.abort();
    this.loadProgress = { loaded: 0, total: null, percent: null };
    this.#setState('loading');
    this.emit('loadstart', { loadId: id });
    try {
      return await this.#run(given, id, controller);
    } catch (raw) {
      if (isAbort(raw) || controller.signal.aborted) {
        if (id === this.loadId && this.#handled !== id)
          this.#cancelled(id, 'cancelled');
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
      if (id === this.loadId) this.#fail(id, error);
      throw error;
    } finally {
      this.signal?.removeEventListener('abort', link);
      extra?.removeEventListener('abort', link);
      if (this.#controller === controller) this.#controller = null;
    }
  }

  #supersede(): void {
    if (!this.#controller) return;
    const id = this.loadId;
    this.#controller.abort();
    this.#controller = null;
    this.#passwordResolve?.(null);
    this.#passwordResolve = null;
    this.emit('loadcancelled', { loadId: id, reason: 'superseded' });
  }

  #cancelled(id: number, reason: string): void {
    this.passwordPrompt = null;
    if (this.keepPreviousOnCancel && this.#current) {
      this.documentInfo = this.#current.info;
      this.#setState('loaded');
    } else {
      this.#disposeCurrent();
      this.documentInfo = null;
      this.#setState('idle');
    }
    this.emit('loadcancelled', { loadId: id, reason });
  }

  async #run(
    given: WarDocumentViewerSource,
    id: number,
    controller: AbortController,
  ): Promise<WarDocumentViewerInfo | null> {
    const retry = this.retry ?? {};
    const options: LoaderOptions = {
      source: given,
      sourceEncoding: this.sourceEncoding,
      transferBuffer: this.transferBuffer,
      fetchFn: this.fetchFn,
      signal: controller.signal,
      headers: { ...this.requestHeaders },
      credentials: this.withCredentials,
      mode: this.requestMode,
      referrerPolicy: this.referrerPolicy,
      retry: {
        attempts: retry.attempts ?? 0,
        baseDelay: retry.baseDelay ?? 500,
        maxDelay: retry.maxDelay ?? 8000,
        ...(retry.retryOn !== undefined ? { retryOn: retry.retryOn } : {}),
      },
      timeout: this.timeout,
      stallTimeout: this.stallTimeout,
      rangeRequests: this.rangeRequests,
      rangeFallback: this.rangeFallback,
      rangeChunkSize: Math.max(1, this.rangeChunkSize),
      maxConcurrentRequests: Math.max(1, this.maxConcurrentRequests),
      streamLength: this.streamLength,
      maxFileSize: this.maxFileSize,
      onAuthChallenge: this.onAuthChallenge,
      onProgress: (loaded, total) => {
        if (id !== this.loadId) return;
        const progress = {
          loaded,
          total,
          percent: formatPercent(loaded, total),
        };
        this.loadProgress = progress;
        this.emit('loadprogress', { loadId: id, ...progress });
      },
      onRetry: (attempt, delay, error) => {
        if (id === this.loadId)
          this.emit('loadretry', { loadId: id, attempt, delay, error });
      },
      onChunk: (index, count, size, state: ChunkState) => {
        if (id === this.loadId)
          this.emit('chunkloaded', { loadId: id, index, count, size, state });
      },
      onPrefix: (prefix) => {
        if (id === this.loadId) this.#paintPrefix(prefix, id);
      },
    };
    const loaded = await loadBytes(options);
    if (id !== this.loadId || controller.signal.aborted) throw ABORT();
    const diag = new WarDocumentViewerDiagnostics(
      this.diagnostics?.enabled === true,
      this.diagnostics?.redact === true,
    );
    diag.add('sniff', diag.summarize(loaded.bytes));
    this.#lastBytes = loaded.bytes;
    this.#lastFacts = { fileName: loaded.fileName, mimeType: loaded.mimeType };
    const registry = this.#buildRegistry();
    const policy = this.policy ?? {};
    try {
      checkPolicy(policy, { bytes: loaded.bytes.byteLength });
      const decision = decideFormat({
        bytes: loaded.bytes,
        mimeType: loaded.mimeType,
        fileName: loaded.fileName,
        explicit: this.formatHint,
        detection: this.detection ?? {},
        decoders: registry.getDecoders(),
      });
      diag.add(
        'detect',
        decision.considered
          .map((c) => `${c.signal}=${c.format ?? '-'}`)
          .join(' ') + ` -> ${decision.format} (${decision.signal})`,
      );
      this.#lastFacts.format = decision.format;
      const mime = mimeOf(decision.format);
      let decoder =
        decision.format === 'unknown'
          ? undefined
          : registry.find(decision.format);
      if (!decoder && this.decoderLoader && decision.format !== 'unknown')
        decoder = await this.#lazyDecoder(decision.format, registry);
      this.emit('formatdetected', {
        loadId: id,
        format: decision.format,
        signal: decision.signal,
        decoder: decoder?.name ?? null,
        considered: decision.considered,
      });
      if (decision.mismatch)
        this.emit('formatmismatch', { loadId: id, ...decision.mismatch });
      if (decision.format === 'unknown' || !decoder) {
        this.emit('unsupportedformat', {
          loadId: id,
          format: decision.format,
          fileName: loaded.fileName,
          fileSize: loaded.bytes.byteLength,
        });
        throw new WarDocumentViewerError(
          'unsupported-type',
          `No decoder is registered for ${decision.format}.`,
          { subtype: decision.format },
        );
      }
      checkPolicy(policy, { format: decision.format });
      if (!isAccepted({ format: decision.format, mime }, this.acceptedTypes))
        throw new WarDocumentViewerError(
          'unsupported-type',
          `Format ${decision.format} is not accepted.`,
          { subtype: decision.format },
        );
      const info = makeInfo(
        { format: decision.format, mime },
        {
          fileName: loaded.fileName,
          fileSize: loaded.bytes.byteLength,
          loadMode: loaded.mode,
        },
      );
      this.#lastInfo = info;
      const handle = await this.#openHandle(
        decoder,
        loaded.bytes,
        info,
        id,
        controller,
        diag,
      );
      if (id !== this.loadId || controller.signal.aborted) {
        handle.dispose();
        throw ABORT();
      }
      checkPolicy(policy, { pages: handle.pageCount });
      info.pageCount = handle.pageCount;
      this.#disposeCurrent();
      this.#current = { handle, info, bytes: loaded.bytes };
      this.passwordPrompt = null;
      this.documentInfo = info;
      this.capabilities = { ...(decoder.capabilities ?? {}) };
      this.emit('capabilitieschange', {
        loadId: id,
        capabilities: this.capabilities,
      });
      this.#setState('loaded');
      await this.updateComplete;
      await this.#renderPages(handle, id, controller.signal);
      diag.add('render', `${handle.pageCount} page(s)`);
      this.diagnosticsLog = diag.entries;
      if (diag.enabled)
        this.emit('diagnostics', { loadId: id, entries: diag.entries });
      if (!this.#firstPage) {
        this.#firstPage = true;
        this.emit('firstpagerendered', { loadId: id });
      }
      this.emit('documentinteractive', { loadId: id });
      this.emit('loadcomplete', {
        loadId: id,
        info,
        metadata: handle.metadata ?? {},
      });
      return info;
    } catch (error) {
      this.diagnosticsLog = diag.entries;
      if (
        error instanceof WarDocumentViewerError &&
        error.subtype?.startsWith('policy:')
      )
        this.emit('policyviolation', {
          loadId: id,
          rule: error.subtype.slice(7),
          message: error.message,
        });
      throw error;
    }
  }

  #paintPrefix(prefix: Uint8Array, id: number): void {
    if (!this.progressiveRender || this.#firstPage) return;
    const detected = detectFormat(prefix);
    const decoder = this.#buildRegistry().find(detected.format);
    const host = this.#pagesHost();
    if (!decoder?.decodeFirstPage || !host) return;
    const info = makeInfo(detected, { fileSize: prefix.byteLength });
    if (decoder.decodeFirstPage(prefix, host, info)) {
      this.#firstPage = true;
      this.emit('firstpagerendered', { loadId: id, partial: true });
    }
  }

  async #askPassword(
    request: { attempt: number; reason: 'need' | 'incorrect' },
    signal: AbortSignal,
  ): Promise<string | null> {
    this.emit('passwordrequired', { loadId: this.loadId, ...request });
    if (this.passwordProvider) {
      try {
        return await this.passwordProvider(request);
      } catch {
        return null;
      }
    }
    this.passwordPrompt = request;
    this.#setState('password');
    return new Promise<string | null>((resolve) => {
      this.#passwordResolve = resolve;
      signal.addEventListener('abort', () => resolve(null), { once: true });
    }).finally(() => {
      this.#passwordResolve = null;
      if (this.loadState === 'password') this.#setState('loading');
    });
  }

  #buildRegistry(): WarDocumentViewerRegistry {
    const registry = new WarDocumentViewerRegistry(this.#builtIns);
    for (const decoder of this.decoders ?? [])
      registry.register(decoder, { override: true });
    for (const entry of this.#registered)
      registry.register(entry.decoder, { override: entry.override });
    for (const converter of this.converters ?? []) {
      let decoder = this.#converterDecoders.get(converter);
      if (!decoder) {
        decoder = createConverterDecoder(converter, {
          registry: () => this.#buildRegistry(),
          start: (detail) => this.emit('conversionstart', detail),
          end: (detail) => this.emit('conversionend', detail),
        });
        this.#converterDecoders.set(converter, decoder);
      }
      registry.register(decoder, { override: true });
    }
    return registry;
  }

  /** Registers a decoder for a format; an existing name needs `override`. */
  registerDecoder(
    decoder: WarDocumentViewerDecoder,
    options: { override?: boolean } = {},
  ): void {
    const registry = this.#buildRegistry();
    if (
      !options.override &&
      registry.getDecoders().some((d) => d.name === decoder.name)
    )
      throw new Error(`A decoder named ${decoder.name} is already registered.`);
    this.#registered = this.#registered.filter(
      (e) => e.decoder.name !== decoder.name,
    );
    this.#registered.push({ decoder, override: options.override === true });
  }

  /** Removes a registered decoder by name. */
  unregisterDecoder(name: string): boolean {
    const before = this.#registered.length;
    this.#registered = this.#registered.filter((e) => e.decoder.name !== name);
    return this.#registered.length !== before;
  }

  /** Decoders in the order they are tried. */
  getDecoders(): WarDocumentViewerDecoder[] {
    return this.#buildRegistry().getDecoders();
  }

  /** Runs the conformance checks on a decoder. */
  runConformance(
    decoder: WarDocumentViewerDecoder,
    fixtures: { valid: Uint8Array; corrupt: Uint8Array },
  ): Promise<WarDocumentViewerConformanceResult[]> {
    return runDecoderConformance(decoder, fixtures);
  }

  /** The detection and decoding timeline of the last load. */
  getDiagnostics(): WarDocumentViewerDiagnosticEntry[] {
    return [...this.diagnosticsLog];
  }

  /** Saves the bytes of the file that was opened or rejected. */
  download(): void {
    const bytes = this.#current?.bytes ?? this.#lastBytes;
    if (!bytes) return;
    const name = this.#lastFacts.fileName || 'document';
    const blob = new Blob([bytes as BlobPart], {
      type: this.#lastFacts.mimeType,
    });
    const a = this.ownerDocument.createElement('a');
    if (typeof URL.createObjectURL === 'function') {
      const url = URL.createObjectURL(blob);
      a.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    a.download = name;
    this.emit('download', { fileName: name, size: bytes.byteLength });
    a.click();
  }

  /** Retries the last load. */
  retryLoad(): Promise<WarDocumentViewerInfo | null> {
    return this.load();
  }

  /** Plays an animated image. */
  playAnimation(): void {
    this.#setAnimation('playing');
  }

  /** Pauses an animated image on its first frame. */
  pauseAnimation(): void {
    this.#setAnimation('paused');
  }

  #setAnimation(state: 'playing' | 'paused'): void {
    this.#animation = state;
    for (const page of this.renderRoot?.querySelectorAll<HTMLElement>(
      '.page[data-animation]',
    ) ?? [])
      page.dataset['animation'] = state;
    this.emit('animationstatechange', { state });
  }

  async #lazyDecoder(
    format: string,
    registry: WarDocumentViewerRegistry,
  ): Promise<WarDocumentViewerDecoder | undefined> {
    const started = Date.now();
    this.emit('decoderloadstart', { format });
    try {
      const decoder = await this.decoderLoader!(format, this.assetBaseUrl);
      registry.register(decoder, { override: true });
      this.#registered = this.#registered.filter(
        (e) => e.decoder.name !== decoder.name,
      );
      this.#registered.push({ decoder, override: true });
      this.emit('decoderloadend', {
        format,
        name: decoder.name,
        ms: Date.now() - started,
        ok: true,
      });
      return decoder;
    } catch (cause) {
      this.emit('decoderloadend', {
        format,
        ok: false,
        ms: Date.now() - started,
        cause,
      });
      return undefined;
    }
  }

  async #openHandle(
    decoder: WarDocumentViewerDecoder,
    bytes: Uint8Array,
    info: WarDocumentViewerInfo,
    id: number,
    controller: AbortController,
    diag: WarDocumentViewerDiagnostics,
  ): Promise<WarDocumentViewerDocumentHandle> {
    let password: string | undefined;
    let attempt = 0;
    let prepared: unknown;
    if (
      decoder.workerUrl &&
      this.worker?.enabled &&
      typeof Worker !== 'undefined'
    ) {
      this.#pool ??= new WarDocumentViewerWorkerPool(
        (url) => new Worker(url) as unknown as WorkerLike,
        Math.max(1, this.worker.poolSize ?? 2),
      );
      try {
        prepared = await this.#pool.run(decoder.workerUrl, {
          bytes: bytes.slice(),
          info,
        });
        diag.add('worker', `${decoder.name} prepared off the main thread`);
      } catch {
        diag.add('worker', 'worker failed, decoding on the main thread');
      }
    }
    for (;;) {
      try {
        const handle = await withDecodeTimeout(
          this.policy?.decodeTimeoutMs,
          async () => {
            if (decoder.open)
              return decoder.open(
                { bytes, info },
                {
                  ...(password === undefined ? {} : { password }),
                  signal: controller.signal,
                  ...(prepared === undefined ? {} : { prepared }),
                },
              );
            const decoded = await decoder.decode!(
              { bytes, info },
              password === undefined ? {} : { password },
            );
            return {
              pageCount: decoded.pageCount,
              getPage: () =>
                Promise.resolve({
                  render: (host: HTMLElement) => decoded.render(host),
                }),
              dispose: () => decoded.dispose?.(),
            } satisfies WarDocumentViewerDocumentHandle;
          },
        );
        diag.add('decode', `${decoder.name}: ${handle.pageCount} page(s)`);
        return handle;
      } catch (error) {
        if ((error as { code?: string } | null)?.code !== 'password')
          throw error;
        info.encrypted = true;
        attempt += 1;
        const limit = this.maxPasswordAttempts;
        if (limit > 0 && attempt > limit)
          throw new WarDocumentViewerError(
            'password',
            'Too many wrong passwords.',
            {
              subtype: 'attempts',
            },
          );
        const reason = attempt === 1 ? 'need' : 'incorrect';
        if (reason === 'incorrect')
          this.emit('passwordincorrect', { loadId: id, attempt });
        const entered = await this.#askPassword(
          { attempt, reason },
          controller.signal,
        );
        if (entered === null || controller.signal.aborted || id !== this.loadId)
          throw ABORT();
        password = entered;
      }
    }
  }

  async #renderPages(
    handle: WarDocumentViewerDocumentHandle,
    id: number,
    signal: AbortSignal,
  ): Promise<void> {
    await this.#renderer.start(handle, id, signal);
  }

  /** The canvas density in use. */
  getEffectivePixelRatio(): number {
    return this.#renderer.pixelRatio();
  }

  /** The scale a page canvas was rendered at, after the size limits. */
  getRenderScale(page: number): number {
    return this.#renderer.getRenderScale(page);
  }

  /** The tiles on a page (1-based), nearest the viewport first. */
  getVisibleTiles(
    page: number,
  ): ReturnType<WarDocumentViewerRenderer['getVisibleTiles']> {
    return this.#renderer.getVisibleTiles(page);
  }

  /** What the render pass found so far. */
  getRenderDiagnostics(): WarDocumentViewerRenderDiagnostics {
    return this.#renderer.diagnostics();
  }

  /** The element of a page (1-based), or null. */
  getPageElement(page: number): HTMLElement | null {
    return this.#renderer.getPageElement(page);
  }

  /** Turns a layer on or off. Throws for a layer name that does not exist. */
  setLayerEnabled(name: WarDocumentViewerLayerName, enabled: boolean): void {
    if (!isLayerName(name))
      throw new WarDocumentViewerError(
        'format',
        `Unknown layer "${String(name)}".`,
        {
          subtype: 'unknown-layer',
        },
      );
    this.layers = { ...this.layers, [name]: enabled };
    this.#renderer.syncLayers();
  }

  /** How many times each layer was built; a disabled layer does no work. */
  getLayerBuildCount(): Record<string, number> {
    return { ...this.#renderer.layerBuilds };
  }

  /** Cancels the load in progress. */
  cancelLoad(): void {
    if (!this.#controller) return;
    const id = this.loadId;
    this.#handled = id;
    this.#controller.abort();
    this.#controller = null;
    this.#passwordResolve?.(null);
    this.#cancelled(id, 'cancelled');
  }

  /** Loads the current source again. */
  reload(): Promise<WarDocumentViewerInfo | null> {
    return this.load();
  }

  /** Opens the file chooser. */
  openFilePicker(): void {
    this.renderRoot
      ?.querySelector<HTMLInputElement>('input[type=file]')
      ?.click();
  }

  /** Closes the document, cancels any load and returns to the empty state. */
  close(): void {
    const had = this.#current !== null || this.#controller !== null;
    this.#handled = this.loadId;
    this.#controller?.abort();
    this.#controller = null;
    this.#passwordResolve?.(null);
    this.#disposeCurrent();
    this.documentInfo = null;
    this.lastError = null;
    this.rejection = null;
    this.passwordPrompt = null;
    this.#lastSource = this.source;
    this.#setState('idle');
    if (had) this.emit('documentclosed', { loadId: this.loadId });
  }

  /** Closes the document and stops accepting loads. */
  destroy(): void {
    this.close();
    this.#renderer.dispose();
    this.#destroyed = true;
  }

  #reject(error: WarDocumentViewerError): void {
    this.rejection = error;
    this.lastError = error;
    this.emit('loaderror', { loadId: this.loadId, error, rejected: true });
  }

  /** Validates a chosen or dropped file, then opens it. */
  async #openFile(file: File): Promise<void> {
    this.emit('fileopen', { file, name: file.name, size: file.size });
    if (this.maxFileSize > 0 && file.size > this.maxFileSize)
      return this.#reject(
        new WarDocumentViewerError('too-large', 'The file is too large.'),
      );
    if (this.acceptedTypes.length) {
      const ext = file.name.split('.').pop() ?? '';
      const format = formatFromHint(file.type) ?? formatFromHint(ext);
      const ok = this.acceptedTypes.some((entry) => {
        if (entry === '*' || entry === '*/*') return true;
        if (entry.endsWith('/*'))
          return file.type.startsWith(entry.slice(0, -1));
        const wanted = formatFromHint(entry);
        return wanted !== null && wanted === format;
      });
      if (!ok)
        return this.#reject(
          new WarDocumentViewerError(
            'unsupported-type',
            'That file type is not accepted.',
          ),
        );
    }
    await this.load(file).catch(() => undefined);
  }

  #onPick = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) void this.#openFile(file);
  };

  #onDragEnter = (event: DragEvent): void => {
    if (!this.allowDrop) return;
    event.preventDefault();
    this.#dragDepth += 1;
    this.dragging = true;
  };
  #onDragOver = (event: DragEvent): void => {
    if (this.allowDrop) event.preventDefault();
  };
  #onDragLeave = (): void => {
    if (!this.allowDrop) return;
    this.#dragDepth = Math.max(0, this.#dragDepth - 1);
    if (!this.#dragDepth) this.dragging = false;
  };
  #onDrop = (event: DragEvent): void => {
    if (!this.allowDrop) return;
    event.preventDefault();
    this.#dragDepth = 0;
    this.dragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (!file)
      return this.#reject(
        new WarDocumentViewerError('source', 'Only files can be dropped here.'),
      );
    void this.#openFile(file);
  };

  #message(error: WarDocumentViewerError): string {
    return this.errorMessages?.[error.code] ?? DEFAULT_MESSAGES[error.code];
  }

  #context(): WarDocumentViewerTemplateContext {
    return {
      state: this.loadState,
      progress: this.loadProgress,
      error: this.lastError,
    };
  }

  #renderProgress(): WarDocumentViewerTemplateResult {
    const p = this.loadProgress;
    if (this.progressTemplate) return this.progressTemplate(p);
    const text = p.percent !== null ? `${p.percent}%` : `${p.loaded} bytes`;
    return this.progressStyle === 'text'
      ? html`<span class="progress-text">${text}</span>`
      : html`<progress
            class="progress-bar"
            max="100"
            aria-label="Loading progress"
            value=${p.percent ?? nothing}
          ></progress
          ><span class="progress-text">${text}</span>`;
  }

  #renderLoading(): WarDocumentViewerTemplateResult | typeof nothing {
    if (this.loadingTemplate) return this.loadingTemplate(this.#context());
    if (!this.showLoadingIndicator) return nothing;
    return html`<div
      class="overlay loading ${this.documentInfo ? 'over-document' : ''}"
      part="loading"
      role="status"
    >
      <span>Loading document</span>${this.#renderProgress()}
    </div>`;
  }

  #renderError(): WarDocumentViewerTemplateResult {
    const error = this.lastError;
    if (!error) return html``;
    if (this.errorTemplate) return this.errorTemplate(this.#context());
    const facts = this.#lastFacts;
    const isFallback = [
      'unsupported-type',
      'too-large',
      'password',
      'decoder',
    ].includes(error.code);
    const size = this.#lastBytes?.byteLength ?? 0;
    const reason = error.subtype?.startsWith('policy:')
      ? `policy ${error.subtype.slice(7)}`
      : this.#message(error);
    const custom = this.fallback?.template;
    if (isFallback && custom)
      return html`<div
        class="overlay error fallback"
        part="fallback"
        role="alert"
      >
        ${custom({
          fileName: facts.fileName || 'Untitled',
          fileSize: size,
          format: facts.format ?? 'unknown',
          mimeType: facts.mimeType,
          reason,
          download: () => this.download(),
        })}
        <p class="error-code" data-code=${error.code} hidden>${error.code}</p>
      </div>`;
    return html`<div
      class="overlay error ${isFallback ? 'fallback' : ''}"
      part="error"
      role="alert"
    >
      <p>${this.#message(error)}</p>
      ${
        isFallback
          ? html`<dl class="fallback-facts">
              <dt>File</dt>
              <dd class="fact-name">${facts.fileName || 'Untitled'}</dd>
              <dt>Size</dt>
              <dd class="fact-size">${size} bytes</dd>
              <dt>Type</dt>
              <dd class="fact-type">${facts.format ?? 'unknown'}</dd>
              <dt>Reason</dt>
              <dd class="fact-reason">${reason}</dd>
            </dl>`
          : nothing
      }
      <p class="error-code" data-code=${error.code}>
        ${error.code}${error.status ? ` ${error.status}` : ''}${
          error.subtype ? ` / ${error.subtype}` : ''
        }
      </p>
      ${
        isFallback && this.#lastBytes && this.fallback?.showDownload !== false
          ? html`<button
              type="button"
              data-action="download"
              @click=${() => this.download()}
            >
              Download
            </button>`
          : nothing
      }
      <button
        type="button"
        data-action="retry"
        @click=${() => void this.reload().catch(() => undefined)}
      >
        Retry
      </button>
    </div>`;
  }

  #renderPassword(): WarDocumentViewerTemplateResult {
    const request = this.passwordPrompt;
    if (!request) return html``;
    const submit = (value: string): void => this.#passwordResolve?.(value);
    const cancel = (): void => this.cancelLoad();
    if (this.passwordPromptTemplate)
      return this.passwordPromptTemplate({ ...request, submit, cancel });
    return html`<form
      class="overlay password"
      part="password"
      role="dialog"
      aria-label="Password required"
      @submit=${(event: Event) => {
        event.preventDefault();
        const input = (event.target as HTMLFormElement).elements.namedItem(
          'password',
        ) as HTMLInputElement;
        submit(input.value);
      }}
    >
      <p>This document is password protected.</p>
      ${
        request.reason === 'incorrect'
          ? html`<p class="error" role="alert">
              Incorrect password (attempt
              ${request.attempt - 1}${
                this.maxPasswordAttempts
                  ? ` of ${this.maxPasswordAttempts}`
                  : ''
              })
            </p>`
          : nothing
      }
      <input
        name="password"
        type="password"
        autocomplete="off"
        aria-label="Password"
      />
      <button type="submit">Open</button>
      <button type="button" @click=${cancel}>Cancel</button>
    </form>`;
  }

  protected override render(): WarDocumentViewerTemplateResult {
    const state = this.loadState;
    const info = this.documentInfo;
    return html`<div
      class="viewer"
      part="viewer"
      data-state=${state}
      @dragenter=${this.#onDragEnter}
      @dragover=${this.#onDragOver}
      @dragleave=${this.#onDragLeave}
      @drop=${this.#onDrop}
    >
      <div class="bar" part="bar">
        <span class="title" part="title"
          >${info ? info.fileName || 'Untitled' : ''}</span
        >
        ${Object.entries(this.capabilities ?? {})
          .filter(([, on]) => on)
          .map(
            ([name]) =>
              html`<span class="cap" data-capability=${name}>${name}</span>`,
          )}
        ${
          this.showOpenButton
            ? html`<button
                type="button"
                data-action="open"
                @click=${() => this.openFilePicker()}
              >
                Open
              </button>`
            : nothing
        }
        ${
          this.showCancelButton && state === 'loading'
            ? html`<button
                type="button"
                data-action="cancel"
                @click=${() => this.cancelLoad()}
              >
                Cancel
              </button>`
            : nothing
        }
      </div>
      <input
        type="file"
        hidden
        accept=${this.#accept() || nothing}
        @change=${this.#onPick}
      />
      ${
        this.rejection
          ? html`<div class="rejection" part="rejection" role="alert">
              ${this.#message(this.rejection)}
            </div>`
          : nothing
      }
      <div class="pages" part="pages"></div>
      ${
        state === 'idle'
          ? html`<div class="empty" part="empty">No document is open.</div>`
          : nothing
      }
      ${state === 'loading' ? this.#renderLoading() : nothing}
      ${state === 'password' ? this.#renderPassword() : nothing}
      ${state === 'error' ? this.#renderError() : nothing}
      ${
        this.dragging
          ? html`<div class="drop" part="drop">
              ${this.dropOverlayTemplate ? this.dropOverlayTemplate() : 'Drop a file to open it'}
            </div>`
          : nothing
      }
      <span class="visually-hidden" role="status" aria-live="polite"
        >${state}</span
      >
    </div>`;
  }

  #accept(): string {
    return this.acceptedTypes
      .map((entry) => {
        if (entry.includes('/') || entry.startsWith('.')) return entry;
        const format = formatFromHint(entry);
        return format ? (EXTENSION_ACCEPT[format] ?? '') : '';
      })
      .filter(Boolean)
      .join(',');
  }
}

function mimeOf(format: string): string {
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

defineWarElement('document-viewer', WarDocumentViewer);

declare global {
  interface HTMLElementTagNameMap {
    'war-document-viewer': WarDocumentViewer;
  }
}
