import type { DocumentViewerHost } from './document-viewer-host.js';
import { createBuiltInDecoders } from './viewer-decoders.js';
import type { WarDocumentViewerWorkerPool } from './viewer-worker-pool.js';
import { checkPolicy } from './viewer-formats.js';
import { WarDocumentViewerRenderer } from './viewer-render.js';
import type {
  WarDocumentViewerConverter, WarDocumentViewerDecoder, WarDocumentViewerDocumentHandle,
  WarDocumentViewerInfo, WarDocumentViewerSource,
} from './viewer-types.js';

/** Private `#` state of one WarDocumentViewer instance. */
export interface DocumentViewerInternals {
  controller: AbortController | null;
  current: { handle: WarDocumentViewerDocumentHandle; info: WarDocumentViewerInfo; bytes: Uint8Array } | null;
  lastSource: WarDocumentViewerSource;
  passwordResolve: ((value: string | null) => void) | null;
  dragDepth: number;
  destroyed: boolean;
  firstPage: boolean;
  handled: number;
  registered: { decoder: WarDocumentViewerDecoder; override: boolean }[];
  lastBytes: Uint8Array | null;
  lastFacts: { fileName: string; mimeType: string; format?: string };
  lastInfo: WarDocumentViewerInfo | null;
  pool: WarDocumentViewerWorkerPool | null;
  renderer: WarDocumentViewerRenderer;
  animation: 'playing' | 'paused';
  builtIns: WarDocumentViewerDecoder[];
  converterDecoders: Map<WarDocumentViewerConverter, WarDocumentViewerDecoder>;
}

const INTERNALS = new WeakMap<object, DocumentViewerInternals>();

/** Builds the WarDocumentViewerRenderer bound to one viewer host. */
function createViewerRenderer(host: DocumentViewerHost): WarDocumentViewerRenderer {
  return new WarDocumentViewerRenderer({
    settings: () => ({
      zoom: host.zoom, layers: host.layers ?? {}, prefetchPages: host.prefetchPages,
      pixelRatio: host.pixelRatio ?? 'auto', maxCanvasPixels: host.maxCanvasPixels,
      tiling: host.tiling ?? {}, progressive: host.progressive ?? {}, worker: host.worker ?? {},
      yieldInterval: host.yieldInterval, pageBackground: host.pageBackground ?? 'paper',
      pageBorder: host.pageBorder !== false, imageSmoothing: host.imageSmoothing !== false,
      imageSmoothingQuality: host.imageSmoothingQuality ?? 'low',
      respectInterpolateFlag: host.respectInterpolateFlag !== false,
      maxCanvasDimension: host.maxCanvasDimension,
    }),
    root: () => host.renderRoot.querySelector<HTMLElement>('.pages'),
    emit: (name, detail) => host.emit(name, detail),
  });
}

/** Builds the built-in decoder list bound to one viewer host and its internals. */
function createViewerBuiltIns(host: DocumentViewerHost, state: { animation: 'playing' | 'paused' }): WarDocumentViewerDecoder[] {
  return createBuiltInDecoders({
    image: () => host.image ?? {}, svg: () => host.svg ?? {},
    text: () => host.text ?? {}, markdown: () => host.markdown ?? {},
    checkPixels: (pixels) => checkPolicy(host.policy ?? {}, { pixels }),
    checkPages: (pages) => checkPolicy(host.policy ?? {}, { pages }),
    securityWarning: (blocked) => host.emit('securitywarning', { blocked }),
    linkClick: (href, event) => host.emit('linkclick', { href, event }),
    animationPlaying: () => state.animation === 'playing',
    animationState: (next) => { state.animation = next; host.emit('animationstatechange', { state: next }); },
  });
}

/** Creates the private state for one WarDocumentViewer instance. */
function createDocumentViewerInternals(host: DocumentViewerHost): DocumentViewerInternals {
  const state: DocumentViewerInternals = {
    controller: null, current: null, lastSource: undefined, passwordResolve: null,
    dragDepth: 0, destroyed: false, firstPage: false, handled: -1, registered: [],
    lastBytes: null, lastFacts: { fileName: '', mimeType: '' }, lastInfo: null,
    pool: null, renderer: createViewerRenderer(host), animation: 'playing',
    builtIns: [], converterDecoders: new Map(),
  };
  state.builtIns = createViewerBuiltIns(host, state);
  return state;
}

/** Returns the private state of one WarDocumentViewer, creating it on first use. */
export function getDocumentViewerInternals(element: object): DocumentViewerInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createDocumentViewerInternals(element as unknown as DocumentViewerHost);
    INTERNALS.set(element, state);
  }
  return state;
}
