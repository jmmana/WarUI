/** Running a document converter, loaded when a converter decoder first opens. */
import type { ConverterContext } from './viewer-extend.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerBytes,
  type WarDocumentViewerConverter,
  type WarDocumentViewerDocumentHandle,
} from './viewer-types.js';

/** Runs the converter on a blob with caching and start/end lifecycle callbacks. */
export async function createConvertedBlob(converter: WarDocumentViewerConverter, context: ConverterContext, cache: Map<string, Blob>, input: WarDocumentViewerBytes, signal?: AbortSignal): Promise<{ converted: Blob; cached: boolean }> {
  const blob = new Blob([input.bytes as BlobPart]);
  const key = converter.cacheKey?.(blob);
  let converted = key === undefined ? undefined : cache.get(key);
  const cached = converted !== undefined;
  if (!converted) {
    context.start({ converter: converter.name, fileName: input.info.fileName });
    try {
      converted = await converter.convert(blob, signal ?? new AbortController().signal);
    } catch (cause) {
      context.end({ converter: converter.name, ok: false, cached: false, code: 'CONVERSION_FAILED' });
      if (signal?.aborted) throw cause;
      throw new WarDocumentViewerError('decoder', 'The document could not be converted.', { subtype: 'CONVERSION_FAILED', cause });
    }
    if (key !== undefined) cache.set(key, converted);
  }
  context.end({ converter: converter.name, ok: true, cached });
  return { converted, cached };
}

/** Opens converted document bytes using the target format decoder in the registry. */
export async function openConvertedDocument(converter: WarDocumentViewerConverter, context: ConverterContext, converted: Blob, input: WarDocumentViewerBytes, options: { password?: string; signal?: AbortSignal }): Promise<WarDocumentViewerDocumentHandle> {
  const bytes = new Uint8Array(await converted.arrayBuffer());
  const target = context.registry().find(converter.targetFormat);
  if (!target?.open && !target?.decode) throw new WarDocumentViewerError('unsupported-type', `No decoder for ${converter.targetFormat}.`);
  const info = { ...input.info, format: converter.targetFormat };
  if (target.open) return target.open({ bytes, info }, options);
  const decoded = await target.decode!({ bytes, info }, {});
  return { pageCount: decoded.pageCount, getPage: () => Promise.resolve({ render: (host) => decoded.render(host) }), dispose: () => decoded.dispose?.() };
}
