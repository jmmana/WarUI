import { DocumentViewerBaseSourceProperties } from './document-viewer-base-source-properties.js';
import { type PropertyDeclarations } from 'lit';
import { type WarDocumentViewerDecoder, type WarDocumentViewerPasswordProvider } from './viewer-types.js';
import { DEFAULT_MAX_CANVAS_DIMENSION, DEFAULT_MAX_CANVAS_PIXELS } from './viewer-render-math.js';
import type { WarDocumentViewerLayers, WarDocumentViewerTiling, WarDocumentViewerProgressive } from './viewer-render-types.js';
import { download } from './document-viewer-controls.js';

/** Propiedades reactivas de detección, políticas, contraseñas, opciones de formato y plantillas de `WarDocumentViewer`. */
export class DocumentViewerBaseDecoderProperties extends DocumentViewerBaseSourceProperties {
  static override properties: PropertyDeclarations = {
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
  };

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

  constructor() {
    super();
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
  }
}
