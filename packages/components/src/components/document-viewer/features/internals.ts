import type {
  WarDocumentViewerError,
  WarDocumentViewerTemplateContext,
} from '../viewer-types.js';

/**
 * Members of WarDocumentViewer shared with its feature modules.
 */
export interface DocumentViewerInternals {
  resolvePassword(value: string | null): void;
  message(error: WarDocumentViewerError): string;
  templateContext(): WarDocumentViewerTemplateContext;
  readonly lastBytes: Uint8Array | null;
  readonly lastFacts: { fileName: string; mimeType: string; format?: string };
}
