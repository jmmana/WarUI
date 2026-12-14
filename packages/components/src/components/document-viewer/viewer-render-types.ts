/** Public types of the page rendering engine. Every name starts with WarDocumentViewer. */

/** The four built-in layers of a page, bottom to top. */
export type WarDocumentViewerLayerName =
  'canvas' | 'text' | 'annotations' | 'forms';

/** Which layers are built; a missing key means enabled. */
export type WarDocumentViewerLayers = Partial<
  Record<WarDocumentViewerLayerName, boolean>
>;

/** One run of text positioned on a page, in page units at zoom 1 (top-left origin). */
export interface WarDocumentViewerTextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** PDF-style font name, used by font info and substitution. */
  font?: string;
  /** Code points the page draws with this item, used by missing glyph checks. */
  codePoints?: readonly number[];
}

/** An annotation drawn over the page. */
export interface WarDocumentViewerAnnotationItem {
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  contents?: string;
  /** A pre-drawn appearance (the appearance stream of the source file). */
  appearance?: string;
  /** Marks an annotation the file gives no appearance for. */
  hasAppearance?: boolean;
}

/** A form field over the page. */
export interface WarDocumentViewerFormFieldItem {
  name: string;
  type: 'text' | 'checkbox' | 'select' | 'button';
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string;
  options?: readonly string[];
  /** Appearance text stored in the file; may be stale after edits. */
  appearance?: string;
}

/** Facts about one font of a page. */
export interface WarDocumentViewerFontInfo {
  name: string;
  type: string;
  embedded: boolean;
  subset: boolean;
  /** Font program bytes of an embedded font. */
  data?: Uint8Array;
  /** Marks a font program that cannot be parsed. */
  corrupt?: boolean;
  /** Type 3 fonts draw glyphs as content. */
  glyphsAsContent?: boolean;
  bold?: boolean;
  italic?: boolean;
  /** Glyph advances of the source, used to scale substitutes. */
  advanceWidth?: number;
}

/** What a decoder gets to paint a page raster. */
export interface WarDocumentViewerPaintContext {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  /** CSS scale (zoom). */
  scale: number;
  /** Backing-store scale actually applied. */
  renderScale: number;
  pixelRatio: number;
  signal: AbortSignal;
  /** The part of the page to paint when rendering a tile, in page units at zoom 1. */
  region: { x: number; y: number; width: number; height: number };
  smoothing: boolean;
  /** The page background colour as the page shows it, or null when transparent. */
  background: string | null;
  /** Sets the smoothing for one image draw; `interpolate` is the document's own hint. */
  applySmoothing(interpolate?: boolean): void;
  fonts: readonly WarDocumentViewerFontInfo[];
  /** Resolved font names for the page. */
  fontFor(name: string): string;
  /** Reports a glyph the page needs but no font provides. */
  missingGlyph(font: string, codePoint: number): void;
  /** Result of the worker's parse step when the page was parsed off the main thread. */
  parsed?: unknown;
  /** Gives the event loop a turn when `yieldInterval` ms have passed since the last one. */
  yieldToEventLoop(): Promise<void>;
  /** Reports a color the output space cannot hold. */
  colorWarning(detail: string): void;
}

/** Layer element passed to render hooks. */
export interface WarDocumentViewerLayerHookContext {
  page: number;
  layer: string;
  element: HTMLElement;
}

/** Hooks around the painting of a layer. */
export interface WarDocumentViewerLayerHooks {
  beforePaint?(context: WarDocumentViewerLayerHookContext): void;
  afterPaint?(context: WarDocumentViewerLayerHookContext): void;
}

/** A layer registered by the host. */
export interface WarDocumentViewerCustomLayer {
  name: string;
  zIndex?: number;
  includeInSnapshot?: boolean;
  /** Builds the layer content for a page. */
  build(
    host: HTMLElement,
    context: { page: number; width: number; height: number; zoom: number },
  ): void;
  /** Draws the layer into a snapshot canvas when `includeInSnapshot` is true. */
  paint?(
    ctx: CanvasRenderingContext2D,
    context: { page: number; scale: number },
  ): void;
}

export interface WarDocumentViewerTiling {
  enabled?: boolean;
  /** Zoom above which tiles replace the single canvas. */
  threshold?: number;
  /** Tile edge in CSS pixels. */
  tileSize?: number;
  /** Extra tiles rendered around the viewport. */
  margin?: number;
  /** Outlines every tile and shows its render order. */
  showGrid?: boolean;
}

export interface WarDocumentViewerProgressive {
  enabled?: boolean;
  previewScale?: number;
  fade?: boolean;
}

export interface WarDocumentViewerFonts {
  useEmbedded?: boolean;
  substitutions?: Record<string, string>;
  standardFontUrl?: string;
  fallbackFamily?: string;
  missingGlyphMode?: 'silent' | 'box' | 'highlight';
  highlightSubstituted?: boolean;
}

export interface WarDocumentViewerTextLayerOptions {
  mode?: 'selectable' | 'hidden';
  debugOutline?: boolean;
}

export interface WarDocumentViewerAnnotationRender {
  renderMode?: 'appearance' | 'generated' | 'none';
  useAppearanceStreams?: boolean;
}

export interface WarDocumentViewerFormRender {
  renderInteractive?: boolean;
  regenerateAppearances?: boolean;
}

export interface WarDocumentViewerColorOptions {
  iccConversion?: boolean;
  outputColorSpace?: 'srgb' | 'display-p3';
  renderingIntent?: 'perceptual' | 'relative' | 'saturation' | 'absolute';
}

export interface WarDocumentViewerColorTransform {
  mode?: 'none' | 'invert' | 'forced' | 'sepia';
  preserveImages?: boolean;
  foreground?: string;
  background?: string;
}

export interface WarDocumentViewerDeterministic {
  enabled?: boolean;
  pixelRatio?: number;
  fontSet?: string;
}

export interface WarDocumentViewerDebugOverlay {
  enabled?: boolean;
  panels?: readonly ('timings' | 'queue' | 'memory' | 'layers')[];
}

/** Durations of one page render in milliseconds. */
export interface WarDocumentViewerRenderTimings {
  parse: number;
  raster: number;
  composite: number;
  total: number;
}

/** A running or finished render of one page. */
export interface WarDocumentViewerRenderTask {
  page: number;
  promise: Promise<void>;
  cancel(reason?: string): void;
  readonly state: 'queued' | 'rendering' | 'done' | 'cancelled' | 'error';
}

/** State of the render queue. */
export interface WarDocumentViewerQueueState {
  active: number;
  queued: number;
  pages: Record<
    number,
    'queued' | 'rendering' | 'done' | 'cancelled' | 'error'
  >;
}

/** Missing glyph and substitution findings. */
export interface WarDocumentViewerRenderDiagnostics {
  missingGlyphs: Record<number, number>;
  missing: { page: number; font: string; codePoint: number }[];
  substitutions: { requested: string; resolved: string }[];
  warnings: string[];
  yields: number;
}

/** Memory held by the renderer. */
export interface WarDocumentViewerRenderMemory {
  canvasBytes: number;
  tileBytes: number;
  budgetBytes: number;
  pages: number;
}

/** A region of a page for snapshots, in page units at zoom 1. */
export interface WarDocumentViewerRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WarDocumentViewerSnapshotOptions {
  scale?: number;
  region?: WarDocumentViewerRegion;
  includeAnnotations?: boolean;
  format?: 'png' | 'jpeg' | 'webp';
  quality?: number;
}

/** Result of a snapshot. */
export interface WarDocumentViewerSnapshot {
  blob: Blob;
  width: number;
  height: number;
  format: string;
}
