import { WarDocumentViewerError } from './viewer-types.js';
import {
  acquireSharedWorker,
  WarDocumentViewerRenderWorkerClient,
  type WarDocumentViewerWorkerFailure,
  type WarDocumentViewerWorkerPort,
} from './viewer-render-worker.js';
import type {
  WarDocumentViewerWorkerOptions,
  WarDocumentViewerDocumentHandle,
  WarDocumentViewerPageHandle,
} from './viewer-types.js';
import {
  planTiles,
  selectTiles,
  type TileSpec,
  clampRenderScale,
  DEFAULT_MAX_CANVAS_DIMENSION,
  DEFAULT_MAX_CANVAS_PIXELS,
} from './viewer-render-math.js';
import type {
  WarDocumentViewerPaintContext,
  WarDocumentViewerRegion,
  WarDocumentViewerTiling,
  WarDocumentViewerProgressive,
  WarDocumentViewerRenderDiagnostics,
  WarDocumentViewerLayerName,
  WarDocumentViewerLayers,
  WarDocumentViewerRenderTimings,
} from './viewer-render-types.js';

/** The built-in layers from the bottom of the stack to the top. */
export const LAYER_ORDER: readonly WarDocumentViewerLayerName[] = [
  'canvas',
  'text',
  'annotations',
  'forms',
];

/** What the renderer reads from the component. */
export interface RenderSettings {
  zoom: number;
  layers: WarDocumentViewerLayers;
  prefetchPages: number;
  pixelRatio: 'auto' | number;
  maxCanvasPixels: number;
  maxCanvasDimension: number;
  imageSmoothing: boolean;
  imageSmoothingQuality: 'low' | 'medium' | 'high';
  respectInterpolateFlag: boolean;
  pageBackground: string;
  pageBorder: boolean;
  tiling: WarDocumentViewerTiling;
  progressive: WarDocumentViewerProgressive;
  worker: WarDocumentViewerWorkerOptions;
  yieldInterval: number;
}

/** What the renderer needs from the component. */
export interface RendererHost {
  settings(): RenderSettings;
  root(): HTMLElement | null;
  emit(name: string, detail: Record<string, unknown>): void;
}

/** One page of the viewer: its element, layers and render state. */
export interface PageFrame {
  index: number;
  element: HTMLElement;
  layers: Map<string, HTMLElement>;
  page: WarDocumentViewerPageHandle | null;
  state: 'idle' | 'queued' | 'rendering' | 'done' | 'cancelled' | 'error';
  timings: WarDocumentViewerRenderTimings | null;
  /** Render scale applied to the canvas of this page (zoom times ratio, after limits). */
  renderScale: number;
  pass: number;
  tiles: Map<
    string,
    { canvas: HTMLCanvasElement; spec: TileSpec; order: number }
  >;
}

export const isLayerName = (name: string): name is WarDocumentViewerLayerName =>
  (LAYER_ORDER as readonly string[]).includes(name);

export const ABORT = (): DOMException =>
  new DOMException('The render was cancelled.', 'AbortError');

/** Builds each page from stacked layers and renders them. */

/** Private state of a WarDocumentViewerRenderer instance. */
export interface RendererInternals {
  host: RendererHost;
  loadId: number;
  client: WarDocumentViewerRenderWorkerClient | null;
  releaseClient: (() => void) | null;
  workerReady: boolean;
  workerErrored: boolean;
  fellBack: boolean;
  lastYield: number;
  unwatch: (() => void) | null;
  scrollOff: (() => void) | null;
  signal: AbortSignal | null;
  applied: Record<string, boolean>;
}

const INTERNALS = new WeakMap<object, RendererInternals>();

/** Initializes and stores the private state for one renderer instance. */
export function initRendererInternals(element: object, host: RendererHost): RendererInternals {
  const state: RendererInternals = {
    host, loadId: 0, client: null, releaseClient: null, workerReady: false, workerErrored: false,
    fellBack: false, lastYield: 0, unwatch: null, scrollOff: null, signal: null, applied: {},
  };
  INTERNALS.set(element, state);
  return state;
}

/** Returns the private state of one renderer instance. */
export function getRendererInternals(element: object): RendererInternals {
  const state = INTERNALS.get(element);
  if (!state) throw new Error('Renderer internals not initialized.');
  return state;
}
