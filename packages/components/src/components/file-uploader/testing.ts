/** Test utilities of WarFileUploader: files, drops, servers and devices. */
import type { WarFileUploaderMediaDevices } from './capture.js';
import { UploadError, type Transport } from './upload.js';

export function makeFile(name: string, size = 1024, type = ''): File {
  return new File([new Uint8Array(size)], name, { type, lastModified: 0 });
}

const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

/** A real, decodable 1 by 1 PNG. */
export function makePng(name = 'pixel.png'): File {
  const bytes = Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type: 'image/png', lastModified: 0 });
}

/** Drops files on the drop zone of an uploader. */
export function dropFiles(element: HTMLElement, files: File[]): void {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: { files, types: ['Files'] },
  });
  element.shadowRoot?.querySelector('.dropzone')?.dispatchEvent(event);
}

export interface WarFileUploaderFaults {
  /** Statuses answered in order before succeeding; 0 is a network error. */
  statuses?: number[];
  /** Share of requests that fail, from 0 to 1, repeatable through `seed`. */
  failureRate?: number;
  seed?: number;
  latency?: number;
}

/** A server in memory with latency and failures. */
export function faultTransport(
  faults: WarFileUploaderFaults = {},
): Transport & { calls: number } {
  const queue = [...(faults.statuses ?? [])];
  let seed = faults.seed ?? 1;
  const random = (): number => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const send = Object.assign(
    async (request: Parameters<Transport>[0]) => {
      send.calls += 1;
      await new Promise((r) => setTimeout(r, faults.latency ?? 0));
      if (request.signal.aborted) throw new UploadError('Aborted', -1);
      const status =
        queue.shift() ??
        (random() < (faults.failureRate ?? 0) ? 503 : undefined);
      if (status !== undefined)
        throw new UploadError(
          status ? `HTTP ${String(status)}` : 'Network error',
          status,
        );
      request.onProgress(request.body.size);
      return { status: 200, body: { id: request.name } };
    },
    { calls: 0 },
  );
  return send;
}

/** Wraps the upload function of another library as a transport. */
export function adaptUploader(
  upload: (
    file: File,
    hooks: { onProgress(loaded: number): void; signal: AbortSignal },
  ) => Promise<unknown>,
): Transport {
  return async (request) => ({
    status: 200,
    body: await upload(new File([request.body], request.name), {
      onProgress: (loaded) => {
        request.onProgress(loaded);
      },
      signal: request.signal,
    }),
  });
}

/** Media devices that hand out the given stream and remember the requests. */
export function mockMediaDevices(
  stream: () => MediaStream,
): WarFileUploaderMediaDevices & { requests: unknown[] } {
  const requests: unknown[] = [];
  const give = (options: unknown): Promise<MediaStream> => {
    requests.push(options);
    return Promise.resolve(stream());
  };
  return { requests, getUserMedia: give, getDisplayMedia: give };
}

/** Buttons, inputs and media of the uploader that have no accessible name. */
export function unnamedControls(element: HTMLElement): Element[] {
  const root = element.shadowRoot;
  return Array.from(
    root?.querySelectorAll('button, input:not([type=file]), img') ?? [],
  ).filter(
    (node) =>
      !node.getAttribute('aria-label') &&
      !node.getAttribute('aria-labelledby') &&
      !node.getAttribute('alt') &&
      !node.textContent?.trim().match(/\p{L}/u) &&
      !node.closest('label'),
  );
}
