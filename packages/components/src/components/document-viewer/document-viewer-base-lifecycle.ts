import { type PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { type WarDocumentViewerConformanceResult } from './viewer-formats.js';
import { WarDocumentViewerError, type WarDocumentViewerDiagnosticEntry, type WarDocumentViewerDecoder, type WarDocumentViewerInfo, type WarDocumentViewerSource, type WarDocumentViewerTemplateContext } from './viewer-types.js';
import { WarDocumentViewerRenderer } from './viewer-render.js';
import type { WarDocumentViewerLayerName, WarDocumentViewerRenderDiagnostics } from './viewer-render-types.js';
import type { WarDocumentViewerTemplateResult } from './document-viewer-constants.js';
import { getDocumentViewerHost } from './document-viewer-host.js';
import { cancelLoad, close, destroy, download, openFilePicker, pauseAnimation, playAnimation, reload, retryLoad } from './document-viewer-controls.js';
import { getDecoders, getDiagnostics, registerDecoder, handleConformance, unregisterDecoder } from './document-viewer-decoders.js';
import { getDocumentBytes, getMemoryUsage, handleViewerDisconnected, handleViewerUpdated } from './document-viewer-lifecycle.js';
import { load } from './document-viewer-loading.js';
import { getEffectivePixelRatio, getLayerBuildCount, getPageElement, getRenderDiagnostics, getRenderScale, getVisibleTiles, setLayerEnabled } from './document-viewer-queries.js';
import { getLastBytes, getLastFacts, message, renderViewer, resolvePassword, templateContext } from './document-viewer-rendering.js';

/** Ciclo de vida de Lit, renderizado, carga, decodificadores y API pública de `WarDocumentViewer`. */
export class DocumentViewerBaseLifecycle extends WarElement {
  get memoryUsage(): number { return getMemoryUsage(getDocumentViewerHost(this)); }

  getDocumentBytes(): Uint8Array | null { return getDocumentBytes(getDocumentViewerHost(this)); }

  protected override updated(changed: PropertyValues<this>): void { return handleViewerUpdated(getDocumentViewerHost(this), changed); }

  override disconnectedCallback(): void { super.disconnectedCallback(); handleViewerDisconnected(getDocumentViewerHost(this)); }

  async load( source?: WarDocumentViewerSource, options: { signal?: AbortSignal } = {}, ): Promise<WarDocumentViewerInfo | null> { return load(getDocumentViewerHost(this), source, options); }

  registerDecoder( decoder: WarDocumentViewerDecoder, options: { override?: boolean } = {}, ): void { return registerDecoder(getDocumentViewerHost(this), decoder, options); }

  unregisterDecoder(name: string): boolean { return unregisterDecoder(getDocumentViewerHost(this), name); }

  getDecoders(): WarDocumentViewerDecoder[] { return getDecoders(getDocumentViewerHost(this)); }

  async runConformance( decoder: WarDocumentViewerDecoder, fixtures: { valid: Uint8Array; corrupt: Uint8Array }, ): Promise<WarDocumentViewerConformanceResult[]> { return handleConformance(getDocumentViewerHost(this), decoder, fixtures); }

  getDiagnostics(): WarDocumentViewerDiagnosticEntry[] { return getDiagnostics(getDocumentViewerHost(this)); }

  download(): void { return download(getDocumentViewerHost(this)); }

  retryLoad(): Promise<WarDocumentViewerInfo | null> { return retryLoad(getDocumentViewerHost(this)); }

  playAnimation(): void { return playAnimation(getDocumentViewerHost(this)); }

  pauseAnimation(): void { return pauseAnimation(getDocumentViewerHost(this)); }

  getEffectivePixelRatio(): number { return getEffectivePixelRatio(getDocumentViewerHost(this)); }

  getRenderScale(page: number): number { return getRenderScale(getDocumentViewerHost(this), page); }

  getVisibleTiles( page: number, ): ReturnType<WarDocumentViewerRenderer['getVisibleTiles']> { return getVisibleTiles(getDocumentViewerHost(this), page); }

  getRenderDiagnostics(): WarDocumentViewerRenderDiagnostics { return getRenderDiagnostics(getDocumentViewerHost(this)); }

  getPageElement(page: number): HTMLElement | null { return getPageElement(getDocumentViewerHost(this), page); }

  setLayerEnabled(name: WarDocumentViewerLayerName, enabled: boolean): void { return setLayerEnabled(getDocumentViewerHost(this), name, enabled); }

  getLayerBuildCount(): Record<string, number> { return getLayerBuildCount(getDocumentViewerHost(this)); }

  cancelLoad(): void { return cancelLoad(getDocumentViewerHost(this)); }

  reload(): Promise<WarDocumentViewerInfo | null> { return reload(getDocumentViewerHost(this)); }

  openFilePicker(): void { return openFilePicker(getDocumentViewerHost(this)); }

  close(): void { return close(getDocumentViewerHost(this)); }

  destroy(): void { return destroy(getDocumentViewerHost(this)); }

  protected resolvePassword(value: string | null): void { return resolvePassword(getDocumentViewerHost(this), value); }

  protected message(error: WarDocumentViewerError): string { return message(getDocumentViewerHost(this), error); }

  protected templateContext(): WarDocumentViewerTemplateContext { return templateContext(getDocumentViewerHost(this)); }

  protected get lastBytes(): Uint8Array | null { return getLastBytes(getDocumentViewerHost(this)); }

  protected get lastFacts(): { fileName: string; mimeType: string; format?: string; } { return getLastFacts(getDocumentViewerHost(this)); }

  protected override render(): WarDocumentViewerTemplateResult { return renderViewer(getDocumentViewerHost(this)); }
}
