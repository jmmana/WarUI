import {
  viewerServer,
  viewerPdf,
  viewerPng,
  viewerText,
  type DocumentViewerElement,
} from './document-viewer-kit.js';
import type { DocumentViewerSpec } from './document-viewer-specs.js';

void [viewerServer, viewerPdf, viewerPng, viewerText];
export type { DocumentViewerElement };

export const documentViewerSpecsA11: Record<string, DocumentViewerSpec> = {

};
