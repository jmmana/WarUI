import type { WarDocumentViewerRegistry } from './viewer-formats.js';
import {
  type WarDocumentViewerBytes,
  type WarDocumentViewerConverter,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerDocumentHandle,
} from './viewer-types.js';

/** Settings and notifications a converter decoder needs from the viewer. */
export interface ConverterContext {
  registry(): WarDocumentViewerRegistry;
  start(info: { converter: string; fileName: string }): void;
  end(info: {
    converter: string;
    ok: boolean;
    cached: boolean;
    code?: string;
  }): void;
}

/** Builds a decoder that converts a format (for example Office) and opens the result with another decoder. */
export function createConverterDecoder(converter: WarDocumentViewerConverter, context: ConverterContext): WarDocumentViewerDecoder {
  const cache = new Map<string, Blob>();
  return {
    name: `converter:${converter.name}`,
    formats: converter.formats,
    async open(input: WarDocumentViewerBytes, options: { password?: string; signal?: AbortSignal }): Promise<WarDocumentViewerDocumentHandle> {
      const run = await import('./viewer-converter.js');
      const { converted } = await run.createConvertedBlob(converter, context, cache, input, options.signal);
      return run.openConvertedDocument(converter, context, converted, input, options);
    },
  };
}

// Names published in 2.0.0.
export { WarDocumentViewerWorkerPool, type WorkerLike } from './viewer-worker-pool.js';
