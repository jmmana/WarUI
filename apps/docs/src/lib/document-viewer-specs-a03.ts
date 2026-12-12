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
};
