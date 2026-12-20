import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './viewer-decoders.js';
import './viewer-extend.js';
import './viewer-formats.js';
import './viewer-format.js';
import './viewer-loader.js';
import './viewer-styles.js';
import { WarDocumentViewerError } from './viewer-types.js';
import './viewer-render-math.js';
import { isLayerName, WarDocumentViewerRenderer } from './viewer-render.js';
import type { WarDocumentViewerLayerName, WarDocumentViewerRenderDiagnostics } from './viewer-render-types.js';
import '../../base/features.js';

/** Alias so generated wrappers can import the bare Lit type by a prefixed name. */
import { type DocumentViewerHost } from './document-viewer-host.js';
import { getDocumentViewerInternals } from './document-viewer-internals.js';

/** The canvas density in use. */
export function getEffectivePixelRatio(host: DocumentViewerHost): number {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.pixelRatio();

}

/** The scale a page canvas was rendered at, after the size limits. */
export function getRenderScale(host: DocumentViewerHost, page: number): number {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getRenderScale(page);

}

/** The tiles on a page (1-based), nearest the viewport first. */
export function getVisibleTiles(host: DocumentViewerHost, page: number,): ReturnType<WarDocumentViewerRenderer['getVisibleTiles']> {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getVisibleTiles(page);

}

/** What the render pass found so far. */
export function getRenderDiagnostics(host: DocumentViewerHost): WarDocumentViewerRenderDiagnostics {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.diagnostics();

}

/** The element of a page (1-based), or null. */
export function getPageElement(host: DocumentViewerHost, page: number): HTMLElement | null {
  const internals = getDocumentViewerInternals(host);
  return internals.renderer.getPageElement(page);

}

/** Turns a layer on or off. Throws for a layer name that does not exist. */
export function setLayerEnabled(host: DocumentViewerHost, name: WarDocumentViewerLayerName, enabled: boolean): void {
  const internals = getDocumentViewerInternals(host);
  if (!isLayerName(name))
    throw new WarDocumentViewerError(
      'format',
      `Unknown layer "${String(name)}".`,
      {
        subtype: 'unknown-layer',
      },
    );
  host.layers = { ...host.layers, [name]: enabled };
  internals.renderer.syncLayers();

}

/** How many times each layer was built; a disabled layer does no work. */
export function getLayerBuildCount(host: DocumentViewerHost): Record<string, number> {
  const internals = getDocumentViewerInternals(host);
  return { ...internals.renderer.layerBuilds };

}
