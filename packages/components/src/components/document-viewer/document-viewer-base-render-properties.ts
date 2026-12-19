import { DocumentViewerBaseDecoderProperties } from './document-viewer-base-decoder-properties.js';
import { type PropertyDeclarations } from 'lit';
import { WarDocumentViewerError, type WarDocumentViewerCapabilities, type WarDocumentViewerConverter, type WarDocumentViewerDecoderLoader, type WarDocumentViewerDetection, type WarDocumentViewerDiagnosticEntry, type WarDocumentViewerDiagnosticsOptions, type WarDocumentViewerFallback, type WarDocumentViewerImageOptions, type WarDocumentViewerMarkdownOptions, type WarDocumentViewerPolicy, type WarDocumentViewerSvgOptions, type WarDocumentViewerTextOptions, type WarDocumentViewerWorkerOptions, type WarDocumentViewerInfo, type WarDocumentViewerLoadState, type WarDocumentViewerProgress } from './viewer-types.js';
import { load } from './document-viewer-loading.js';

/** Propiedades reactivas de zoom, capas, teselas, worker, estado de carga y diagnósticos de `WarDocumentViewer`. */
export class DocumentViewerBaseRenderProperties extends DocumentViewerBaseDecoderProperties {
  static override properties: PropertyDeclarations = {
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

  constructor() {
    super();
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
}
