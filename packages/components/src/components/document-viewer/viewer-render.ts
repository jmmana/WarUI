import type { WarDocumentViewerDocumentHandle } from './viewer-types.js';
import type { WarDocumentViewerRenderDiagnostics } from './viewer-render-types.js';
import { LAYER_ORDER, isLayerName, initRendererInternals, type PageFrame, type RenderSettings, type RendererHost } from './viewer-render-internals.js';
import { dispose, clear, enabled, start, getPageElement, inWindow, restyle, getRenderScale } from './viewer-render-frames.js';
import { diagnostics, pixelRatio, refresh } from './viewer-render-offload.js';
import { tilingActive, updateTiles, getVisibleTiles } from './viewer-render-tiles.js';
import { syncLayers, updatePageLayers } from './viewer-render-layers.js';

export { LAYER_ORDER, isLayerName, type PageFrame, type RenderSettings, type RendererHost };

/** Orchestrates page frames, canvases, tiles, progressive previews, and worker offloading. */
export class WarDocumentViewerRenderer {
  frames: PageFrame[] = [];
  layerBuilds: Record<string, number> = { canvas: 0, text: 0, annotations: 0, forms: 0 };
  yields = 0;

  constructor(host: RendererHost) {
    initRendererInternals(this, host);
  }

  dispose(): void { return dispose(this); }
  clear(): void { return clear(this); }
  enabled(name: string): boolean { return enabled(this, name); }
  start(handle: WarDocumentViewerDocumentHandle, loadId: number, signal: AbortSignal): Promise<void> { return start(this, handle, loadId, signal); }
  getPageElement(page: number): HTMLElement | null { return getPageElement(this, page); }
  inWindow(index: number): boolean { return inWindow(this, index); }
  restyle(): Promise<void> { return restyle(this); }
  getRenderScale(page: number): number { return getRenderScale(this, page); }
  diagnostics(): WarDocumentViewerRenderDiagnostics { return diagnostics(this); }
  pixelRatio(): number { return pixelRatio(this); }
  refresh(what: { canvas?: boolean; layout?: boolean }): Promise<void> { return refresh(this, what); }
  tilingActive(): boolean { return tilingActive(this); }
  updateTiles(frame: PageFrame, signal: AbortSignal, ratio = this.pixelRatio(), page = frame.page): Promise<void> { return updateTiles(this, frame, signal, ratio, page); }
  getVisibleTiles(page: number): { col: number; row: number; x: number; y: number; width: number; height: number; order: number }[] { return getVisibleTiles(this, page); }
  syncLayers(): void { return syncLayers(this); }
  rebuild(frame: PageFrame, only: readonly string[]): Promise<void> { return updatePageLayers(this, frame, only); }
}
