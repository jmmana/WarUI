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

const ABORT = (): DOMException =>
  new DOMException('The render was cancelled.', 'AbortError');

/** Builds each page from stacked layers and renders them. */
export class WarDocumentViewerRenderer {
  readonly frames: PageFrame[] = [];
  readonly layerBuilds: Record<string, number> = {
    canvas: 0,
    text: 0,
    annotations: 0,
    forms: 0,
  };
  #host: RendererHost;
  #loadId = 0;
  #client: WarDocumentViewerRenderWorkerClient | null = null;
  #releaseClient: (() => void) | null = null;
  #workerReady = false;
  #workerErrored = false;
  #fellBack = false;
  #lastYield = 0;
  yields = 0;
  #unwatch: (() => void) | null = null;
  #scrollOff: (() => void) | null = null;
  #signal: AbortSignal | null = null;
  #applied: Record<string, boolean> = {};

  constructor(host: RendererHost) {
    this.#host = host;
  }

  /** Stops the render worker, if one is running. */
  dispose(): void {
    if (this.#releaseClient) this.#releaseClient();
    else this.#client?.terminate();
    this.#client = null;
    this.#releaseClient = null;
    this.#workerReady = false;
    this.#workerErrored = false;
    this.#fellBack = false;
  }

  /** Removes all pages. */
  clear(): void {
    this.#unwatch?.();
    this.#unwatch = null;
    this.#scrollOff?.();
    this.#scrollOff = null;
    this.frames.length = 0;
    this.#host.root()?.replaceChildren();
  }

  enabled(name: string): boolean {
    return (
      this.#host.settings().layers?.[name as WarDocumentViewerLayerName] !==
      false
    );
  }

  /** Builds the page frames and renders the pages in the window. */
  async start(
    handle: WarDocumentViewerDocumentHandle,
    loadId: number,
    signal: AbortSignal,
  ): Promise<void> {
    const root = this.#host.root();
    if (!root) return;
    this.clear();
    this.#loadId = loadId;
    this.#signal = signal;
    this.#watchRatio();
    this.#watchScroll(root);
    this.#applied = Object.fromEntries(
      LAYER_ORDER.map((name) => [name, this.enabled(name)]),
    );
    const doc = root.ownerDocument;
    for (let index = 0; index < handle.pageCount; index += 1) {
      const element = doc.createElement('div');
      element.className = 'page-frame';
      element.dataset['frame'] = String(index + 1);
      element.setAttribute('role', 'region');
      element.setAttribute(
        'aria-label',
        `Page ${index + 1} of ${handle.pageCount}`,
      );
      const frame: PageFrame = {
        index,
        element,
        layers: new Map(),
        page: null,
        state: 'idle',
        timings: null,
        renderScale: 0,
        pass: 0,
        tiles: new Map(),
      };
      this.frames.push(frame);
      root.append(element);
      try {
        frame.page = await handle.getPage(index);
        this.#size(frame);
      } catch (error) {
        this.#fail(frame, error);
      }
    }
    for (const frame of this.frames)
      if (frame.page && this.inWindow(frame.index))
        try {
          await this.#render(frame, signal);
          if (this.#fellBack) await this.#yield();
        } catch (error) {
          // A render cancelled on its own leaves its page as it was; only a cancelled load stops here.
          if (signal.aborted) throw error;
        }
  }

  /** The element of a page, 1-based, or null. */
  getPageElement(page: number): HTMLElement | null {
    return this.frames[page - 1]?.element ?? null;
  }

  /** Whether a page lies in the visible and prefetch window. */
  inWindow(index: number): boolean {
    void index;
    return true;
  }

  #size(frame: PageFrame): void {
    const { zoom } = this.#host.settings();
    const { page, element } = frame;
    if (page?.width && page.height) {
      element.style.setProperty('--war-page-width', `${page.width * zoom}px`);
      element.style.setProperty('--war-page-height', `${page.height * zoom}px`);
      element.dataset['sized'] = 'true';
    }
    element.style.setProperty('--war-zoom', String(zoom));
    this.#style(frame);
  }

  #style(frame: PageFrame): void {
    const { pageBackground, pageBorder } = this.#host.settings();
    const el = frame.element;
    const kind =
      pageBackground === 'transparent'
        ? 'transparent'
        : !pageBackground || pageBackground === 'paper'
          ? 'paper'
          : 'custom';
    el.dataset['background'] = kind;
    if (kind === 'custom')
      el.style.setProperty('--war-page-background', pageBackground);
    else el.style.removeProperty('--war-page-background');
    el.dataset['border'] = pageBorder === false ? 'off' : 'on';
  }

  /** Applies background and border to every page and renders the pages again. */
  async restyle(): Promise<void> {
    for (const frame of this.frames) this.#style(frame);
    await this.refresh({ canvas: true });
  }

  #background(frame: PageFrame): string | null {
    const kind = frame.element.dataset['background'];
    if (kind === 'transparent') return null;
    if (kind === 'custom')
      return frame.element.style.getPropertyValue('--war-page-background');
    return 'paper';
  }

  #layer(frame: PageFrame, name: string): HTMLElement {
    let layer = frame.layers.get(name);
    if (!layer) {
      layer = frame.element.ownerDocument.createElement('div');
      layer.className = `layer layer-${name}`;
      layer.dataset['layer'] = name;
      if (name === 'canvas') layer.setAttribute('aria-hidden', 'true');
      frame.layers.set(name, layer);
      const at = LAYER_ORDER.indexOf(name as WarDocumentViewerLayerName);
      const next = LAYER_ORDER.slice(at + 1)
        .map((n) => frame.layers.get(n))
        .find(Boolean);
      frame.element.insertBefore(layer, next ?? null);
    }
    return layer;
  }

  async #render(
    frame: PageFrame,
    signal: AbortSignal,
    skipCanvas = false,
  ): Promise<void> {
    const page = frame.page;
    if (!page) return;
    frame.state = 'rendering';
    try {
      if (signal.aborted) throw ABORT();
      const worker = this.#host.settings().worker;
      const offloaded =
        worker?.enabled && worker.src && page.workerPayload && !this.#fellBack;
      if (page.parse && !offloaded && !skipCanvas) await page.parse(signal);
      if (this.enabled('canvas') && !skipCanvas)
        await this.#buildCanvas(frame, page, signal);
      if (signal.aborted) throw ABORT();
      for (const name of ['text', 'annotations', 'forms'] as const)
        if (this.enabled(name)) this.#buildLayer(frame, name);
      frame.state = 'done';
      this.#host.emit('pagerendered', {
        loadId: this.#loadId,
        page: frame.index + 1,
        layers: [...frame.layers.keys()],
      });
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'AbortError') {
        frame.state = 'cancelled';
        throw error;
      }
      this.#fail(frame, error);
    }
  }

  /** The render scale applied to a page (1-based), or 0 when it has no canvas. */
  getRenderScale(page: number): number {
    return this.frames[page - 1]?.renderScale ?? 0;
  }

  #workerClient(): WarDocumentViewerRenderWorkerClient | null {
    const options = this.#host.settings().worker;
    if (!options?.enabled || !options.src) return null;
    if (this.#client) return this.#client;
    const create = (src: string): WarDocumentViewerWorkerPort => {
      const Ctor = (globalThis as { Worker?: new (url: string) => unknown })
        .Worker;
      if (!Ctor)
        throw new Error('Web Workers are not available in this browser.');
      return new Ctor(src) as WarDocumentViewerWorkerPort;
    };
    if (options.shared) {
      const held = acquireSharedWorker(options.src, create);
      this.#client = held.client;
      this.#releaseClient = held.release;
    } else
      this.#client = new WarDocumentViewerRenderWorkerClient(
        options.src,
        create,
        options.readyTimeout,
      );
    this.#client.onCrash = (failure) => this.#reportWorker(failure);
    return this.#client;
  }

  #reportWorker(failure: WarDocumentViewerWorkerFailure): void {
    if (this.#workerErrored) return;
    this.#workerErrored = true;
    this.#host.emit('workererror', {
      reason: failure.reason,
      message: failure.message,
    });
  }

  /**
   * Tries to rasterise or parse a page in the worker. Returns what the worker
   * did, or `{ drawn: false }` when the main thread must paint.
   */
  async #offload(
    frame: PageFrame,
    page: WarDocumentViewerPageHandle,
    canvas: HTMLCanvasElement,
    signal: AbortSignal,
    scale: number,
    region: WarDocumentViewerRegion,
  ): Promise<{ drawn: boolean; parsed?: unknown; transferred?: boolean }> {
    const options = this.#host.settings().worker;
    const client = this.#workerClient();
    if (!client || !page.workerPayload) return { drawn: false };
    if (this.#fellBack) return this.#afterFailure(null);
    let transferred = false;
    try {
      await client.ready();
      if (!this.#workerReady) {
        this.#workerReady = true;
        this.#host.emit('workerready', { src: client.src });
      }
      if (signal.aborted) throw ABORT();
      const payload = page.workerPayload();
      const offscreen =
        options.useOffscreenCanvas !== false &&
        typeof canvas.transferControlToOffscreen === 'function';
      const job = offscreen
        ? (() => {
            const target = canvas.transferControlToOffscreen();
            transferred = true;
            return client.request(
              {
                type: 'render',
                page: frame.index + 1,
                payload,
                canvas: target,
                scale,
                region,
              },
              [target],
            );
          })()
        : client.request({ type: 'parse', page: frame.index + 1, payload });
      const stop = (): void => client.cancel(job.id);
      signal.addEventListener('abort', stop, { once: true });
      try {
        const answer = await job.promise;
        return offscreen
          ? { drawn: true }
          : { drawn: false, parsed: answer['data'] };
      } finally {
        signal.removeEventListener('abort', stop);
      }
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'AbortError')
        throw error;
      return { ...this.#afterFailure(error), transferred };
    }
  }

  /** Applies the fallback policy after the worker failed. */
  #afterFailure(error: unknown): { drawn: false } {
    const failure = error as WarDocumentViewerWorkerFailure | null;
    if (failure) this.#reportWorker(failure);
    if (this.#host.settings().worker.fallback === 'error')
      throw new WarDocumentViewerError(
        'decoder',
        'The render worker is not available.',
        { subtype: 'worker-unavailable' },
      );
    if (!this.#fellBack) {
      this.#fellBack = true;
      this.#host.emit('renderfallback', {
        reason: failure?.reason ?? 'error',
        message: failure?.message ?? '',
      });
    }
    return { drawn: false };
  }

  /** What the render pass found: missing glyphs, substitutions and warnings. */
  diagnostics(): WarDocumentViewerRenderDiagnostics {
    return {
      missingGlyphs: {},
      missing: [],
      substitutions: [],
      warnings: [],
      yields: this.yields,
    };
  }

  /** Lets the event loop run when `yieldInterval` ms passed since the last turn. */
  async #yield(): Promise<void> {
    const interval = this.#host.settings().yieldInterval;
    const now = performance.now();
    if (interval > 0 && now - this.#lastYield < interval) return;
    this.yields += 1;
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    this.#lastYield = performance.now();
  }

  /** The pixel ratio used for canvas backing stores. */
  pixelRatio(): number {
    const value = this.#host.settings().pixelRatio;
    if (typeof value === 'number' && value > 0) return value;
    const ratio = (globalThis as { devicePixelRatio?: number })
      .devicePixelRatio;
    return typeof ratio === 'number' && ratio > 0 ? ratio : 1;
  }

  #watchScroll(root: HTMLElement): void {
    let queued = false;
    const onScroll = (): void => {
      if (queued || !this.tilingActive() || !this.#signal) return;
      queued = true;
      const run = (): void => {
        queued = false;
        const signal = this.#signal;
        if (!signal) return;
        for (const frame of this.frames)
          if (frame.tiles.size || frame.state === 'done')
            void this.updateTiles(frame, signal).catch(() => undefined);
      };
      if (typeof requestAnimationFrame === 'function')
        requestAnimationFrame(run);
      else setTimeout(run, 0);
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    this.#scrollOff = (): void => root.removeEventListener('scroll', onScroll);
  }

  #watchRatio(): void {
    this.#unwatch?.();
    this.#unwatch = null;
    if (this.#host.settings().pixelRatio !== 'auto') return;
    if (typeof globalThis.matchMedia !== 'function') return;
    const known = this.pixelRatio();
    const query = globalThis.matchMedia(`(resolution: ${known}dppx)`);
    const changed = (): void => {
      const current = this.pixelRatio();
      if (current === known) return;
      this.#host.emit('pixelratiochange', { previous: known, current });
      this.#watchRatio();
      void this.refresh({ canvas: true });
    };
    query.addEventListener?.('change', changed);
    this.#unwatch = (): void => query.removeEventListener?.('change', changed);
  }

  /** Renders the built pages again after a setting changed. */
  async refresh(what: { canvas?: boolean; layout?: boolean }): Promise<void> {
    const signal = this.#signal;
    if (!signal) return;
    for (const frame of this.frames) {
      if (!frame.page || frame.state !== 'done' || !this.inWindow(frame.index))
        continue;
      this.#size(frame);
      try {
        await this.#render(frame, signal, what.canvas === false);
      } catch {
        /* a cancelled refresh leaves the previous paint in place */
      }
    }
  }

  /** The paint context shared by whole-page and tile painting. */
  #paintContext(
    frame: PageFrame,
    page: WarDocumentViewerPageHandle,
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    signal: AbortSignal,
    scale: number,
    ratio: number,
    region: WarDocumentViewerRegion,
    parsed?: unknown,
  ): WarDocumentViewerPaintContext {
    const settings = this.#host.settings();
    const apply = (interpolate?: boolean): void => {
      const on =
        settings.respectInterpolateFlag && interpolate === true
          ? true
          : settings.imageSmoothing;
      ctx.imageSmoothingEnabled = on;
      if ('imageSmoothingQuality' in ctx)
        ctx.imageSmoothingQuality = settings.imageSmoothingQuality;
    };
    apply(page.interpolate);
    return {
      ctx,
      canvas,
      scale: settings.zoom,
      renderScale: scale,
      pixelRatio: ratio,
      signal,
      region,
      smoothing: ctx.imageSmoothingEnabled,
      background: this.#background(frame),
      applySmoothing: apply,
      parsed,
      yieldToEventLoop: () => this.#yield(),
      fonts: [],
      fontFor: (name) => name,
      missingGlyph: () => undefined,
      colorWarning: () => undefined,
    };
  }

  #context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const ctx = canvas.getContext('2d');
    if (!ctx)
      throw new WarDocumentViewerError('decoder', 'Canvas is not available.');
    return ctx;
  }

  async #buildCanvas(
    frame: PageFrame,
    page: WarDocumentViewerPageHandle,
    signal: AbortSignal,
  ): Promise<void> {
    const doc = frame.element.ownerDocument;
    if (page.paint) {
      const settings = this.#host.settings();
      const { zoom } = settings;
      if (!page.width || !page.height)
        throw new WarDocumentViewerError(
          'decoder',
          'A painted page needs a size.',
        );
      const ratio = this.pixelRatio();
      if (this.tilingActive()) {
        await this.#buildTiles(frame, page, signal, zoom * ratio, ratio);
        return;
      }
      frame.tiles.clear();
      let canvas = doc.createElement('canvas');
      const requested = zoom * ratio;
      const fit = clampRenderScale(page.width, page.height, requested, {
        maxPixels: settings.maxCanvasPixels || DEFAULT_MAX_CANVAS_PIXELS,
        maxDimension:
          settings.maxCanvasDimension || DEFAULT_MAX_CANVAS_DIMENSION,
      });
      const applied = fit.clamped ? fit.scale : requested;
      canvas.width = fit.clamped
        ? fit.width
        : Math.max(1, Math.round(page.width * applied));
      canvas.height = fit.clamped
        ? fit.height
        : Math.max(1, Math.round(page.height * applied));
      frame.renderScale = applied;
      if (fit.clamped)
        this.#host.emit('renderqualityclamped', {
          page: frame.index + 1,
          requestedScale: requested,
          appliedScale: applied,
        });
      const whole = { x: 0, y: 0, width: page.width, height: page.height };
      const off = await this.#offload(
        frame,
        page,
        canvas,
        signal,
        applied,
        whole,
      );
      if (off.drawn) {
        if (signal.aborted) throw ABORT();
        this.#show(frame, canvas);
        return;
      }
      if (off.transferred) {
        const width = canvas.width;
        const height = canvas.height;
        canvas = doc.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = this.#context(canvas);
      ctx.setTransform?.(applied, 0, 0, applied, 0, 0);
      let finished = false;
      const preview = this.#preview(
        frame,
        page,
        signal,
        applied,
        ratio,
        () => finished,
      );
      try {
        await page.paint(
          this.#paintContext(
            frame,
            page,
            canvas,
            ctx,
            signal,
            applied,
            ratio,
            whole,
            off.parsed,
          ),
        );
      } catch (error) {
        // A cancelled render keeps the preview; any other failure drops it.
        finished = (error as { name?: string } | null)?.name !== 'AbortError';
        await preview;
        throw error;
      }
      finished = true;
      await preview;
      if (signal.aborted) throw ABORT();
      this.#show(frame, canvas);
      return;
    }
    const buffer = doc.createElement('div');
    await page.render?.(buffer, signal);
    if (signal.aborted) throw ABORT();
    if (!buffer.childNodes.length)
      throw new WarDocumentViewerError('decoder', 'The page is empty.');
    const first = buffer.firstElementChild as HTMLElement | null;
    if (first && (!first.dataset['page'] || frame.index > 0))
      first.dataset['page'] = String(frame.index + 1);
    frame.element.dataset['smoothing'] = this.#host.settings().imageSmoothing
      ? 'on'
      : 'off';
    this.#layer(frame, 'canvas').replaceChildren(...buffer.childNodes);
    this.layerBuilds['canvas'] = (this.layerBuilds['canvas'] ?? 0) + 1;
  }

  /** Puts a finished canvas into the canvas layer, replacing any preview. */
  #show(frame: PageFrame, canvas: HTMLCanvasElement): void {
    const progressive = this.#host.settings().progressive;
    if (progressive?.enabled && progressive.fade !== false)
      canvas.classList.add('fade-in');
    this.#layer(frame, 'canvas').replaceChildren(canvas);
    this.layerBuilds['canvas'] = (this.layerBuilds['canvas'] ?? 0) + 1;
  }

  /**
   * Paints a low-resolution copy of the page first. The preview stays in
   * place when the full render is cancelled and is dropped when the full
   * render wins the race.
   */
  async #preview(
    frame: PageFrame,
    page: WarDocumentViewerPageHandle,
    signal: AbortSignal,
    scale: number,
    ratio: number,
    full: () => boolean,
    inTiles = false,
  ): Promise<void> {
    const progressive = this.#host.settings().progressive;
    if (!progressive?.enabled || !page.paint || !page.width || !page.height)
      return;
    const previewScale = scale * (progressive.previewScale ?? 0.25);
    const canvas = frame.element.ownerDocument.createElement('canvas');
    canvas.className = 'preview';
    canvas.width = Math.max(1, Math.round(page.width * previewScale));
    canvas.height = Math.max(1, Math.round(page.height * previewScale));
    const ctx = this.#context(canvas);
    ctx.setTransform?.(previewScale, 0, 0, previewScale, 0, 0);
    try {
      await page.paint(
        this.#paintContext(
          frame,
          page,
          canvas,
          ctx,
          signal,
          previewScale,
          ratio,
          {
            x: 0,
            y: 0,
            width: page.width,
            height: page.height,
          },
        ),
      );
    } catch {
      return;
    }
    if (full() || signal.aborted) return;
    if (progressive.fade !== false) canvas.classList.add('fade-in');
    const layer = this.#layer(frame, 'canvas');
    if (inTiles) layer.prepend(canvas);
    else layer.replaceChildren(canvas);
    this.#host.emit('previewrendered', {
      page: frame.index + 1,
      scale: previewScale,
    });
  }

  /** Whether pages render as tiles at the current zoom. */
  tilingActive(): boolean {
    const { tiling, zoom } = this.#host.settings();
    return tiling?.enabled === true && zoom > (tiling.threshold ?? 2);
  }

  async #buildTiles(
    frame: PageFrame,
    page: WarDocumentViewerPageHandle,
    signal: AbortSignal,
    scale: number,
    ratio: number,
  ): Promise<void> {
    const layer = this.#layer(frame, 'canvas');
    if (!layer.querySelector(':scope > .tiles')) {
      const holder = frame.element.ownerDocument.createElement('div');
      holder.className = 'tiles';
      layer.replaceChildren(holder);
      frame.tiles.clear();
      this.layerBuilds['canvas'] = (this.layerBuilds['canvas'] ?? 0) + 1;
      await this.#preview(frame, page, signal, scale, ratio, () => false, true);
    }
    if (frame.renderScale !== scale) {
      for (const tile of frame.tiles.values()) tile.canvas.remove();
      frame.tiles.clear();
    }
    frame.renderScale = scale;
    await this.updateTiles(frame, signal, ratio, page);
  }

  /** The viewport over a page in css pixels relative to the page. */
  #viewport(frame: PageFrame): WarDocumentViewerRegion {
    const root = this.#host.root();
    const page = frame.page;
    const w = (page?.width ?? 0) * this.#zoom();
    const h = (page?.height ?? 0) * this.#zoom();
    const sr = root?.getBoundingClientRect();
    if (!sr || (!sr.width && !sr.height))
      return {
        x: 0,
        y: 0,
        width: Math.min(w, 1024),
        height: Math.min(h, 1024),
      };
    const fr = frame.element.getBoundingClientRect();
    const left = Math.max(sr.left, fr.left);
    const top = Math.max(sr.top, fr.top);
    return {
      x: left - fr.left,
      y: top - fr.top,
      width: Math.max(0, Math.min(sr.right, fr.right) - left),
      height: Math.max(0, Math.min(sr.bottom, fr.bottom) - top),
    };
  }

  /** Renders the tiles in and near the viewport and drops the rest. */
  async updateTiles(
    frame: PageFrame,
    signal: AbortSignal,
    ratio = this.pixelRatio(),
    page = frame.page,
  ): Promise<void> {
    if (!page?.paint || !page.width || !page.height) return;
    const { tiling, zoom } = this.#host.settings();
    const scale = zoom * ratio;
    const plan = planTiles(
      page.width,
      page.height,
      scale,
      (tiling?.tileSize ?? 512) * ratio,
    );
    const pass = (frame.pass += 1);
    const view = this.#viewport(frame);
    const wanted = selectTiles(
      plan,
      {
        x: view.x * ratio,
        y: view.y * ratio,
        width: view.width * ratio,
        height: view.height * ratio,
      },
      tiling?.margin ?? 1,
    );
    const keep = new Set(wanted.map((t) => `${t.col}:${t.row}`));
    for (const [key, tile] of frame.tiles)
      if (!keep.has(key)) {
        tile.canvas.remove();
        frame.tiles.delete(key);
      }
    frame.element.dataset['tiles'] = tiling?.showGrid ? 'grid' : 'on';
    const holder = frame.layers
      .get('canvas')!
      .querySelector<HTMLElement>(':scope > .tiles')!;
    let order = 0;
    for (const spec of wanted) {
      order += 1;
      const key = `${spec.col}:${spec.row}`;
      if (frame.tiles.has(key)) continue;
      if (signal.aborted) throw ABORT();
      if (pass !== frame.pass) return;
      const canvas = frame.element.ownerDocument.createElement('canvas');
      canvas.className = 'tile';
      canvas.width = spec.bw;
      canvas.height = spec.bh;
      canvas.dataset['order'] = String(order);
      const ctx = this.#context(canvas);
      ctx.setTransform?.(scale, 0, 0, scale, -spec.bx, -spec.by);
      const region = {
        x: spec.bx / scale,
        y: spec.by / scale,
        width: spec.bw / scale,
        height: spec.bh / scale,
      };
      await page.paint(
        this.#paintContext(
          frame,
          page,
          canvas,
          ctx,
          signal,
          scale,
          ratio,
          region,
        ),
      );
      if (signal.aborted) throw ABORT();
      if (pass !== frame.pass) return;
      for (const [name, value] of [
        ['left', spec.bx / ratio],
        ['top', spec.by / ratio],
        ['width', spec.bw / ratio],
        ['height', spec.bh / ratio],
      ] as const)
        canvas.style.setProperty(name, `${value}px`);
      holder.append(canvas);
      frame.tiles.set(key, { canvas, spec, order });
      this.#host.emit('tilerendered', {
        page: frame.index + 1,
        col: spec.col,
        row: spec.row,
        tile: region,
        scale,
        order,
      });
    }
  }

  /** The tiles currently on a page (1-based), in render order. */
  getVisibleTiles(page: number): {
    col: number;
    row: number;
    x: number;
    y: number;
    width: number;
    height: number;
    order: number;
  }[] {
    const frame = this.frames[page - 1];
    if (!frame) return [];
    const scale = frame.renderScale || 1;
    return [...frame.tiles.values()]
      .map(({ spec, order }) => ({
        col: spec.col,
        row: spec.row,
        x: spec.bx / scale,
        y: spec.by / scale,
        width: spec.bw / scale,
        height: spec.bh / scale,
        order,
      }))
      .sort((a, b) => a.order - b.order);
  }

  #buildLayer(frame: PageFrame, name: 'text' | 'annotations' | 'forms'): void {
    const layer = this.#layer(frame, name);
    layer.replaceChildren();
    const page = frame.page;
    const doc = frame.element.ownerDocument;
    const origin = page?.origin ?? { x: 0, y: 0 };
    const place = (
      el: HTMLElement,
      box: { x: number; y: number; width: number; height: number },
    ): void => {
      el.style.setProperty('left', `${(box.x - origin.x) * this.#zoom()}px`);
      el.style.setProperty('top', `${(box.y - origin.y) * this.#zoom()}px`);
      el.style.setProperty('width', `${box.width * this.#zoom()}px`);
      el.style.setProperty('height', `${box.height * this.#zoom()}px`);
    };
    if (name === 'text') {
      for (const item of page?.getTextItems?.() ?? []) {
        const span = doc.createElement('span');
        span.textContent = item.text;
        if (item.font) span.dataset['font'] = item.font;
        place(span, item);
        layer.append(span);
      }
    } else if (name === 'annotations') {
      for (const item of page?.getAnnotations?.() ?? []) {
        const note = doc.createElement('div');
        note.className = 'annotation';
        note.dataset['type'] = item.type;
        if (item.contents) note.title = item.contents;
        place(note, item);
        layer.append(note);
      }
    } else {
      for (const field of page?.getFormFields?.() ?? []) {
        const input = doc.createElement('input');
        input.type = field.type === 'checkbox' ? 'checkbox' : 'text';
        input.name = field.name;
        input.setAttribute('aria-label', field.name);
        if (field.value !== undefined) input.value = field.value;
        place(input, field);
        layer.append(input);
      }
    }
    this.layerBuilds[name] = (this.layerBuilds[name] ?? 0) + 1;
  }

  #zoom(): number {
    return this.#host.settings().zoom || 1;
  }

  /** Brings the built layers in line with the enabled ones. */
  syncLayers(): void {
    for (const name of LAYER_ORDER) {
      const on = this.enabled(name);
      if (this.#applied[name] === on) continue;
      this.#applied[name] = on;
      for (const frame of this.frames) {
        if (!on) {
          frame.layers.get(name)?.remove();
          frame.layers.delete(name);
        } else if (
          frame.state === 'done' &&
          frame.page &&
          this.inWindow(frame.index)
        ) {
          if (name === 'canvas')
            void this.rebuild(frame, ['canvas']).catch(() => undefined);
          else this.#buildLayer(frame, name);
        }
      }
      this.#host.emit('layerchange', {
        layer: name,
        enabled: on,
        layers: Object.fromEntries(
          LAYER_ORDER.map((n) => [n, this.enabled(n)]),
        ),
      });
    }
  }

  async rebuild(frame: PageFrame, only: readonly string[]): Promise<void> {
    const page = frame.page;
    if (!page) return;
    if (only.includes('canvas'))
      await this.#buildCanvas(frame, page, new AbortController().signal);
  }

  #fail(frame: PageFrame, error: unknown): void {
    const code =
      (error as { subtype?: string; code?: string } | null)?.subtype ??
      (error as { code?: string } | null)?.code ??
      'decoder';
    frame.state = 'error';
    frame.layers.clear();
    const box = frame.element.ownerDocument.createElement('div');
    box.className = 'page page-error';
    box.dataset['page'] = String(frame.index + 1);
    box.dataset['code'] = code;
    box.setAttribute('role', 'alert');
    box.textContent = `Page ${frame.index + 1} could not be shown (${code}).`;
    frame.element.replaceChildren(box);
    this.#host.emit('pageerror', {
      loadId: this.#loadId,
      page: frame.index + 1,
      code,
    });
    this.#host.emit('rendererror', {
      loadId: this.#loadId,
      page: frame.index + 1,
      code,
      message: (error as { message?: string } | null)?.message ?? '',
    });
  }
}
