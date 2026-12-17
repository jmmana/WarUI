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
import type { WarDocumentViewerRenderer } from './viewer-render.js';
import { ABORT, LAYER_ORDER, isLayerName, getRendererInternals, type PageFrame, type RenderSettings, type RendererHost } from './viewer-render-internals.js';
import { buildPageCanvas } from './viewer-render-canvas.js';
import { enabled, ensurePageLayer, inWindow } from './viewer-render-frames.js';

/** Executes buildOverlayLayer for WarDocumentViewerRenderer. */
export function buildOverlayLayer(host: WarDocumentViewerRenderer, frame: PageFrame, name: 'text' | 'annotations' | 'forms'): void {
  const layer = ensurePageLayer(host, frame, name);
  layer.replaceChildren();
  const page = frame.page;
  const doc = frame.element.ownerDocument;
  const origin = page?.origin ?? { x: 0, y: 0 };
  const place = (
    el: HTMLElement,
    box: { x: number; y: number; width: number; height: number },
  ): void => {
    el.style.setProperty('left', `${(box.x - origin.x) * getEffectiveZoom(host)}px`);
    el.style.setProperty('top', `${(box.y - origin.y) * getEffectiveZoom(host)}px`);
    el.style.setProperty('width', `${box.width * getEffectiveZoom(host)}px`);
    el.style.setProperty('height', `${box.height * getEffectiveZoom(host)}px`);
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
  host.layerBuilds[name] = (host.layerBuilds[name] ?? 0) + 1;

}

/** Executes getEffectiveZoom for WarDocumentViewerRenderer. */
export function getEffectiveZoom(host: WarDocumentViewerRenderer): number {
  const internals = getRendererInternals(host);
  return internals.host.settings().zoom || 1;

}

/** Brings the built layers in line with the enabled ones. */
export function syncLayers(host: WarDocumentViewerRenderer): void {
  const internals = getRendererInternals(host);
  for (const name of LAYER_ORDER) {
    const on = host.enabled(name);
    if (internals.applied[name] === on) continue;
    internals.applied[name] = on;
    for (const frame of host.frames) {
      if (!on) {
        frame.layers.get(name)?.remove();
        frame.layers.delete(name);
      } else if (
        frame.state === 'done' &&
        frame.page &&
        host.inWindow(frame.index)
      ) {
        if (name === 'canvas')
          void host.rebuild(frame, ['canvas']).catch(() => undefined);
        else buildOverlayLayer(host, frame, name);
      }
    }
    internals.host.emit('layerchange', {
      layer: name,
      enabled: on,
      layers: Object.fromEntries(
        LAYER_ORDER.map((n) => [n, host.enabled(n)]),
      ),
    });
  }

}

/** Executes rebuild for WarDocumentViewerRenderer. */
export async function rebuild(host: WarDocumentViewerRenderer, frame: PageFrame, only: readonly string[]): Promise<void> {
  const page = frame.page;
  if (!page) return;
  if (only.includes('canvas'))
    await buildPageCanvas(host, frame, page, new AbortController().signal);

}
