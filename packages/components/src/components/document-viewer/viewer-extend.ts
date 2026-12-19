import type { WarDocumentViewerRegistry } from './viewer-formats.js';
import {
  WarDocumentViewerError,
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
/** Runs the converter on a blob with caching and start/end lifecycle callbacks. */
async function convertDocumentBlob(converter: WarDocumentViewerConverter, context: ConverterContext, cache: Map<string, Blob>, input: WarDocumentViewerBytes, signal?: AbortSignal): Promise<{ converted: Blob; cached: boolean }> {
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
async function openConvertedDocument(converter: WarDocumentViewerConverter, context: ConverterContext, converted: Blob, input: WarDocumentViewerBytes, options: { password?: string; signal?: AbortSignal }): Promise<WarDocumentViewerDocumentHandle> {
  const bytes = new Uint8Array(await converted.arrayBuffer());
  const target = context.registry().find(converter.targetFormat);
  if (!target?.open && !target?.decode) throw new WarDocumentViewerError('unsupported-type', `No decoder for ${converter.targetFormat}.`);
  const info = { ...input.info, format: converter.targetFormat };
  if (target.open) return target.open({ bytes, info }, options);
  const decoded = await target.decode!({ bytes, info }, {});
  return { pageCount: decoded.pageCount, getPage: () => Promise.resolve({ render: (host) => decoded.render(host) }), dispose: () => decoded.dispose?.() };
}

export function createConverterDecoder(converter: WarDocumentViewerConverter, context: ConverterContext): WarDocumentViewerDecoder {
  const cache = new Map<string, Blob>();
  return {
    name: `converter:${converter.name}`,
    formats: converter.formats,
    async open(input: WarDocumentViewerBytes, options: { password?: string; signal?: AbortSignal }): Promise<WarDocumentViewerDocumentHandle> {
      const { converted } = await convertDocumentBlob(converter, context, cache, input, options.signal);
      return openConvertedDocument(converter, context, converted, input, options);
    },
  };
}

/** The minimal surface of a Worker the pool needs. */
export interface WorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  terminate(): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
}

/** A small pool that runs one message per worker at a time and queues the rest. */
export class WarDocumentViewerWorkerPool {
  #idle: WorkerLike[] = [];
  #all = new Set<WorkerLike>();
  #queue: (() => void)[] = [];
  constructor(
    private readonly create: (url: string) => WorkerLike,
    readonly size: number,
  ) {}
  get active(): number {
    return this.#all.size - this.#idle.length;
  }
  run<T>(
    url: string,
    message: unknown,
    transfer: Transferable[] = [],
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const start = (): void => {
        const worker = this.#idle.pop() ?? this.#spawn(url);
        const finish = (): void => {
          worker.onmessage = null;
          worker.onerror = null;
          this.#idle.push(worker);
          this.#queue.shift()?.();
        };
        worker.onmessage = (event) => {
          finish();
          resolve(event.data as T);
        };
        worker.onerror = (event) => {
          finish();
          reject(
            new WarDocumentViewerError(
              'decoder',
              event.message ?? 'The worker failed.',
              { subtype: 'worker' },
            ),
          );
        };
        worker.postMessage(message, transfer);
      };
      if (this.#idle.length || this.#all.size < this.size) start();
      else this.#queue.push(start);
    });
  }
  #spawn(url: string): WorkerLike {
    const worker = this.create(url);
    this.#all.add(worker);
    return worker;
  }
  dispose(): void {
    for (const worker of this.#all) worker.terminate();
    this.#all.clear();
    this.#idle = [];
    this.#queue = [];
  }
}
