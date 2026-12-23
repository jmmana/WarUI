import type { WarDocumentViewer } from './war-document-viewer.js';
import type { WarDocumentViewerError, WarDocumentViewerTemplateContext } from './viewer-types.js';

/** Protected members of WarDocumentViewer used by the split modules. */
export interface DocumentViewerHostAccess {
  emit(name: string, detail?: Record<string, unknown>): boolean;
  renderFeature(name: string, ...args: unknown[]): unknown;
  resolvePassword(value: string | null): void;
  message(error: WarDocumentViewerError): string;
  templateContext(): WarDocumentViewerTemplateContext;
  readonly lastBytes: Uint8Array | null;
  readonly lastFacts: { fileName: string; mimeType: string; format?: string };
}

/** WarDocumentViewer as the split files see it. */
export type DocumentViewerHost = Pick<WarDocumentViewer, keyof WarDocumentViewer> & DocumentViewerHostAccess;

/** Gives the split files typed access to WarDocumentViewer members. */
export function getDocumentViewerHost(element: object): DocumentViewerHost {
  return element as unknown as DocumentViewerHost;
}
