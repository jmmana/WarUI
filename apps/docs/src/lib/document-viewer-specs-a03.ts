import {
  viewerServer,
  viewerPdf,
  viewerPng,
  viewerText,
  type DocumentViewerElement,
} from './document-viewer-kit.js';
import { demoPagesDecoder } from './document-viewer-pages.js';
import type { DocumentViewerSpec } from './document-viewer-specs.js';

void [viewerServer, viewerPdf, viewerPng, viewerText];
export type { DocumentViewerElement };

const flipLayer = (e: DocumentViewerElement, name: string): void =>
  e.setLayerEnabled(
    name,
    (e['layers'] as Record<string, boolean>)[name] === false,
  );

export const documentViewerSpecsA03: Record<string, DocumentViewerSpec> = {
  'DOCU-A03-F01': [
    'Layered page composition',
    'Pages render with the canvas at the bottom, followed by the text, annotation and form layers in that order. With layer outlines enabled, each layer shows a distinct dashed border that matches the page bounds exactly at every zoom level.',
    {
      props: { decoders: [demoPagesDecoder()] },
      open: 'sample.pdf',
      actions: {
        '50%': (e) => {
          e['zoom'] = 0.5;
        },
        '100%': (e) => {
          e['zoom'] = 1;
        },
        '200%': (e) => {
          e['zoom'] = 2;
        },
      },
      state: (e) =>
        `layers: ${(e.getPageElement as (n: number) => HTMLElement | null)(1)?.children.length ?? 0} per page | zoom ${String(e['zoom'])}`,
    },
  ],
  'DOCU-A03-F02': [
    'Per-layer visibility toggles',
    'Unchecking a layer removes it from all pages and stops its rendering work. Re-checking a layer builds it again for visible pages only. A live counter shows how many layer build operations have run.',
    {
      props: { decoders: [demoPagesDecoder()] },
      open: 'sample.pdf',
      actions: {
        'Toggle canvas': (e) => flipLayer(e, 'canvas'),
        'Toggle text': (e) => flipLayer(e, 'text'),
        'Toggle annotations': (e) => flipLayer(e, 'annotations'),
        'Toggle forms': (e) => flipLayer(e, 'forms'),
      },
      state: (e) => `layer builds: ${JSON.stringify(e.getLayerBuildCount())}`,
    },
  ],
  'DOCU-A03-F03': [
    'HiDPI and devicePixelRatio scaling',
    "With 'auto', the backing store equals CSS size × window.devicePixelRatio. Forcing 1 on a HiDPI screen produces visibly softer glyphs in the magnifier. The readout updates after every change.",
    {
      props: { decoders: [demoPagesDecoder()] },
      open: 'sample.pdf',
      actions: {
        Auto: (e) => {
          e['pixelRatio'] = 'auto';
        },
        '1x': (e) => {
          e['pixelRatio'] = 1;
        },
        '2x': (e) => {
          e['pixelRatio'] = 2;
        },
        '3x': (e) => {
          e['pixelRatio'] = 3;
        },
      },
      state: (e) => {
        const canvas = e.getPageElement(1)?.querySelector('canvas');
        return `ratio ${String((e as unknown as { getEffectivePixelRatio(): number }).getEffectivePixelRatio())} | backing store ${canvas ? `${canvas.width} x ${canvas.height}` : 'none'}`;
      },
      events: ['war-pagerendered', 'war-pixelratiochange'],
    },
  ],
  'DOCU-A03-F04': [
    'Canvas size and pixel budget limits',
    "When the requested backing store exceeds a limit and tiling is off, the scale is reduced proportionally. A badge shows 'quality clamped' with the requested and actual scale. With tiling on, no clamping occurs.",
    {
      props: {
        decoders: [demoPagesDecoder({ width: 4000, height: 2800, pages: 1 })],
        zoom: 4,
        maxCanvasPixels: 16_777_216,
      },
      open: 'sample.pdf',
      actions: {
        '16.7M pixels': (e) => {
          e['maxCanvasPixels'] = 16_777_216;
        },
        '1M pixels': (e) => {
          e['maxCanvasPixels'] = 1_000_000;
        },
        'Dimension 2048': (e) => {
          e['maxCanvasDimension'] = 2048;
        },
        'Zoom 100%': (e) => {
          e['zoom'] = 1;
        },
        'Zoom 400%': (e) => {
          e['zoom'] = 4;
        },
      },
      state: (e) => {
        const applied = (e.getRenderScale as (n: number) => number)(1);
        return `render scale ${applied.toFixed(3)}${applied < Number(e['zoom']) * (Number(e['pixelRatio']) || 1) ? ' (quality clamped)' : ''}`;
      },
      events: ['war-renderqualityclamped'],
    },
  ],
  'DOCU-A03-F05': [
    'Optional image smoothing',
    'With smoothing off, the QR code shows hard pixel edges. With smoothing on, the photo looks smooth. When the document flag is respected, images marked for interpolation stay smooth even if global smoothing is off.',
    {
      props: { decoders: [demoPagesDecoder({ pages: 1 })], zoom: 2 },
      open: 'sample.pdf',
      actions: {
        'Smoothing on': (e) => {
          e['imageSmoothing'] = true;
        },
        'Smoothing off': (e) => {
          e['imageSmoothing'] = false;
        },
        'Quality low': (e) => {
          e['imageSmoothingQuality'] = 'low';
        },
        'Quality high': (e) => {
          e['imageSmoothingQuality'] = 'high';
        },
        'Respect document flag': (e) => {
          e['respectInterpolateFlag'] = !e['respectInterpolateFlag'];
        },
      },
      state: (e) =>
        `smoothing ${String(e['imageSmoothing'])} | quality ${String(e['imageSmoothingQuality'])} | respect flag ${String(e['respectInterpolateFlag'])}`,
    },
  ],
  'DOCU-A03-F06': [
    'Page background and paper color',
    'Transparent mode reveals the checkerboard through empty page regions. A custom color fills the page area only, not the gutter between pages.',
    {
      props: { decoders: [demoPagesDecoder({ pages: 2 })] },
      open: 'sample.pdf',
      actions: {
        Paper: (e) => {
          e['pageBackground'] = 'paper';
        },
        Transparent: (e) => {
          e['pageBackground'] = 'transparent';
        },
        'Custom colour': (e) => {
          e['pageBackground'] = 'color-mix(in srgb, Highlight 35%, Canvas)';
        },
        'Toggle border': (e) => {
          e['pageBorder'] = !e['pageBorder'];
        },
        'Toggle checkerboard': (e) => {
          const id = 'war-doc-checker';
          const doc = e.ownerDocument;
          if (!doc.getElementById(id)) {
            const style = doc.createElement('style');
            style.id = id;
            style.textContent =
              'war-document-viewer[data-checker]::part(pages) { background: repeating-conic-gradient(color-mix(in srgb, CanvasText 15%, Canvas) 0 25%, Canvas 0 50%) 0 0 / 16px 16px; }';
            doc.head.append(style);
          }
          e.toggleAttribute('data-checker');
        },
      },
      state: (e) =>
        `background ${String(e['pageBackground'])} | border ${String(e['pageBorder'])}`,
    },
  ],
  'DOCU-A03-F07': [
    'Tiled rendering at high zoom',
    'Below the threshold, a single canvas is used. Above it, tiles appear as the user pans, and the overlay shows tile borders and their render order. Tiles outside the viewport are not rendered.',
    {
      props: {
        decoders: [demoPagesDecoder({ pages: 1, width: 2000, height: 1400 })],
        tiling: {
          enabled: true,
          threshold: 2,
          tileSize: 512,
          margin: 1,
          showGrid: true,
        },
      },
      open: 'sample.pdf',
      actions: {
        'Zoom 100%': (e) => {
          e['zoom'] = 1;
        },
        'Zoom 400%': (e) => {
          e['zoom'] = 4;
        },
        'Zoom 1600%': (e) => {
          e['zoom'] = 16;
        },
        'Tiling off': (e) => {
          e['tiling'] = { ...(e['tiling'] as object), enabled: false };
        },
        'Tiling on': (e) => {
          e['tiling'] = { ...(e['tiling'] as object), enabled: true };
        },
      },
      state: (e) =>
        `zoom ${String(e['zoom'])} | tiles on page 1: ${e.getVisibleTiles(1).length}`,
      events: ['war-tilerendered'],
    },
  ],
  'DOCU-A03-F08': [
    'Progressive rendering with preview pass',
    'While slowdown is active, blurry previews appear first and then sharpen. Turning progressive mode off shows placeholders until the full render completes.',
    (() => {
      const slow = { pages: 3, delay: 800 };
      return {
        props: {
          decoders: [demoPagesDecoder(slow)],
          progressive: { enabled: true, previewScale: 0.25, fade: true },
        },
        open: 'sample.pdf',
        actions: {
          'Progressive on': (e: DocumentViewerElement) => {
            e['progressive'] = {
              ...(e['progressive'] as object),
              enabled: true,
            };
            void e.reload().catch(() => undefined);
          },
          'Progressive off': (e: DocumentViewerElement) => {
            e['progressive'] = {
              ...(e['progressive'] as object),
              enabled: false,
            };
            void e.reload().catch(() => undefined);
          },
          'Preview 0.25': (e: DocumentViewerElement) => {
            e['progressive'] = {
              ...(e['progressive'] as object),
              previewScale: 0.25,
            };
          },
          'Preview 0.5': (e: DocumentViewerElement) => {
            e['progressive'] = {
              ...(e['progressive'] as object),
              previewScale: 0.5,
            };
          },
          'Slowdown 0 / 800 ms': () => {
            slow.delay = slow.delay ? 0 : 800;
          },
        },
        events: ['war-previewrendered', 'war-pagerendered'],
        state: () => `simulated slowdown ${slow.delay} ms`,
      };
    })(),
  ],
  'DOCU-A03-F09': [
    'Web Worker offloading',
    'With the worker on, the animation stays smooth and the frame-time graph stays flat while a heavy document loads. With the worker off, visible frame spikes appear in the graph.',
    (() => {
      const heavy = { pages: 4, heavy: 250 };
      const script =
        "self.postMessage({ type: 'ready' }); self.onmessage = (e) => { const m = e.data; if (m.type !== 'parse') return; const end = performance.now() + m.payload.ms; while (performance.now() < end) {} self.postMessage({ type: 'parsed', id: m.id, data: { ok: true } }); };";
      const src = URL.createObjectURL(
        new Blob([script], { type: 'text/javascript' }),
      );
      let longest = 0;
      let last = performance.now();
      const tick = (): void => {
        const now = performance.now();
        longest = Math.max(longest, now - last);
        last = now;
        requestAnimationFrame(tick);
      };
      // The docs build imports this module on the server, where there are no frames.
      if (typeof requestAnimationFrame === 'function')
        requestAnimationFrame(tick);
      const set = (e: DocumentViewerElement, patch: object): void => {
        e['worker'] = { ...(e['worker'] as object), ...patch };
      };
      return {
        props: {
          decoders: [demoPagesDecoder(heavy)],
          worker: { enabled: true, src, useOffscreenCanvas: false },
        },
        open: 'sample.pdf',
        actions: {
          'Worker on': (e: DocumentViewerElement) => set(e, { enabled: true }),
          'Worker off': (e: DocumentViewerElement) =>
            set(e, { enabled: false }),
          'OffscreenCanvas on': (e: DocumentViewerElement) =>
            set(e, { useOffscreenCanvas: true }),
          'Load heavy document': (e: DocumentViewerElement) => {
            longest = 0;
            void e.reload().catch(() => undefined);
          },
        },
        events: ['war-workerready', 'war-workererror', 'war-pagerendered'],
        state: (e: DocumentViewerElement) =>
          `worker ${String((e['worker'] as { enabled: boolean }).enabled)} | longest frame ${Math.round(longest)} ms`,
      };
    })(),
  ],
  'DOCU-A03-F10': [
    'Main-thread fallback and CSP compatibility',
    "With the 'main-thread' policy, pages still render and a renderfallback notice appears. With the 'error' policy, a documented error state appears in place of pages.",
    {
      props: {
        decoders: [demoPagesDecoder({ pages: 3 })],
        worker: {
          enabled: true,
          src: 'blob:blocked-by-csp',
          fallback: 'main-thread',
        },
        yieldInterval: 16,
      },
      open: 'sample.pdf',
      actions: {
        'Fallback: main thread': (e) => {
          e['worker'] = { ...(e['worker'] as object), fallback: 'main-thread' };
          void e.reload().catch(() => undefined);
        },
        'Fallback: error': (e) => {
          e['worker'] = { ...(e['worker'] as object), fallback: 'error' };
          void e.reload().catch(() => undefined);
        },
        'yieldInterval 0': (e) => {
          e['yieldInterval'] = 0;
        },
        'yieldInterval 50': (e) => {
          e['yieldInterval'] = 50;
        },
      },
      events: ['war-workererror', 'war-renderfallback', 'war-rendererror'],
      state: (e) =>
        `fallback ${String((e['worker'] as { fallback: string }).fallback)} | yieldInterval ${String(e['yieldInterval'])}`,
    },
  ],
};
