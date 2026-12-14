import { WarDocumentViewer } from './war-document-viewer.js';
import {
  WarDocumentViewerError,
  type WarDocumentViewerDecoder,
  type WarDocumentViewerPageHandle,
} from './viewer-types.js';

export const enc = (text: string): Uint8Array => new TextEncoder().encode(text);

/** A one-pixel PNG. */
export const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);

export const pdfBytes = (pages: number, encrypted = false): Uint8Array =>
  enc(
    `%PDF-1.4\n${Array.from({ length: pages }, (_, i) => `${i + 1} 0 obj << /Type /Page >> endobj\n`).join('')}1 0 obj << /Type /Pages /Count ${pages} >> endobj\n${encrypted ? 'trailer << /Encrypt 9 0 R >>\n' : 'trailer << >>\n'}%%EOF`,
  );

export interface MockOptions {
  ranges?: boolean;
  status?: number;
  headers?: Record<string, string>;
  chunk?: number;
  contentLength?: boolean;
  failFirst?: number;
  failStatus?: number;
  failHeaders?: Record<string, string>;
  stallAt?: number;
  onCall?: (url: string, init: RequestInit) => void;
}

export type MockFetch = ((
  url: string,
  init: RequestInit,
) => Promise<Response>) & {
  calls: { url: string; init: RequestInit }[];
};

/** A fetch stand-in that serves bytes, with Range support. */
export function mockFetch(
  bytes: Uint8Array,
  options: MockOptions = {},
): MockFetch {
  const calls: { url: string; init: RequestInit }[] = [];
  let failures = options.failFirst ?? 0;
  const fn = async (url: string, init: RequestInit): Promise<Response> => {
    await Promise.resolve();
    calls.push({ url, init });
    options.onCall?.(url, init);
    if (failures > 0) {
      failures -= 1;
      return new Response('x', {
        status: options.failStatus ?? 503,
        headers: options.failHeaders ?? {},
      });
    }
    if (options.status && options.status >= 400)
      return new Response('x', { status: options.status });
    const headers = new Headers(options.headers ?? {});
    const range = new Headers(init.headers).get('range');
    if (range && options.ranges) {
      const m = /bytes=(\d+)-(\d+)/.exec(range)!;
      const start = Number(m[1]);
      const end = Math.min(bytes.length - 1, Number(m[2]));
      headers.set('content-range', `bytes ${start}-${end}/${bytes.length}`);
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers,
      });
    }
    const size = options.chunk ?? bytes.length;
    let at = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (options.stallAt !== undefined && at >= options.stallAt)
          return new Promise(() => undefined);
        if (at >= bytes.length) return controller.close();
        controller.enqueue(bytes.slice(at, at + size));
        at += size;
        return undefined;
      },
    });
    if (options.contentLength !== false)
      headers.set('content-length', String(bytes.length));
    return new Response(body, { status: 200, headers });
  };
  return Object.assign(fn, { calls });
}

export async function makeViewer(
  props: Record<string, unknown> = {},
): Promise<WarDocumentViewer> {
  const el = document.createElement('war-document-viewer');
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

export interface LoggedEvent {
  name: string;
  detail: Record<string, unknown>;
}

/** Collects the events a viewer fires. */
export function recordEvents(el: Element): LoggedEvent[] {
  const log: LoggedEvent[] = [];
  for (const name of [
    'loadstart',
    'loadprogress',
    'loadcomplete',
    'loaderror',
    'loadcancelled',
    'loadretry',
    'loadstatechange',
    'fileopen',
    'passwordrequired',
    'chunkloaded',
    'firstpagerendered',
    'documentinteractive',
    'formatdetected',
    'formatmismatch',
    'unsupportedformat',
    'pageerror',
    'passwordincorrect',
    'policyviolation',
    'securitywarning',
    'conversionstart',
    'conversionend',
    'capabilitieschange',
    'documentclosed',
  ])
    el.addEventListener(`war-${name}`, (e) =>
      log.push({
        name,
        detail: (e as CustomEvent<Record<string, unknown>>).detail,
      }),
    );
  return log;
}

export const part = (el: Element, selector: string): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;

export const settle = (ms = 0): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Decoder that accepts one password, standing in for a PDF engine. */
export const lockedDecoder = (password: string): WarDocumentViewerDecoder => ({
  name: 'locked',
  formats: ['pdf'],
  async decode(_input, { password: given }) {
    await Promise.resolve();
    if (given === undefined)
      throw new WarDocumentViewerError('password', 'locked');
    if (given !== password)
      throw new WarDocumentViewerError('password', 'wrong');
    return {
      pageCount: 2,
      render(host) {
        host.textContent = 'unlocked';
      },
    };
  },
});

export type PageSpec = Partial<WarDocumentViewerPageHandle>;

/** A decoder for PDF bytes whose pages are the given page handles. */
export const pageDecoder = (
  pages: readonly (PageSpec | ((index: number) => PageSpec))[],
): WarDocumentViewerDecoder => ({
  name: 'pages',
  formats: ['pdf'],
  priority: 100,
  open: () =>
    Promise.resolve({
      pageCount: pages.length,
      getPage: (index: number) => {
        const entry = pages[index]!;
        const spec = typeof entry === 'function' ? entry(index) : entry;
        return Promise.resolve({
          width: 200,
          height: 100,
          render: (host: HTMLElement) => {
            const box = document.createElement('div');
            box.className = 'content';
            host.append(box);
          },
          ...spec,
        } satisfies WarDocumentViewerPageHandle);
      },
      dispose: () => undefined,
    }),
});

/** A viewer that already opened a document made of the given pages. */
export async function openPages(
  pages: readonly (PageSpec | ((index: number) => PageSpec))[],
  props: Record<string, unknown> = {},
): Promise<WarDocumentViewer> {
  const el = await makeViewer({ decoders: [pageDecoder(pages)], ...props });
  await el.load(pdfBytes(pages.length));
  await el.updateComplete;
  return el;
}

/** Collects the named events of an element. */
export function collect(el: Element, ...names: string[]): LoggedEvent[] {
  const log: LoggedEvent[] = [];
  for (const name of names)
    el.addEventListener(`war-${name}`, (e) =>
      log.push({
        name,
        detail: (e as CustomEvent<Record<string, unknown>>).detail,
      }),
    );
  return log;
}

export interface FakeContext {
  calls: [string, ...unknown[]][];
  [key: string]: unknown;
}

/** Replaces canvas contexts with recorders; call `restore` when done. */
export function fakeCanvas(options: { quality?: boolean } = {}): {
  contexts: FakeContext[];
  restore(): void;
} {
  const contexts: FakeContext[] = [];
  const proto = HTMLCanvasElement.prototype as unknown as {
    getContext: unknown;
    toBlob?: unknown;
  };
  const original = proto.getContext;
  proto.getContext = function (this: HTMLCanvasElement): FakeContext {
    const calls: FakeContext['calls'] = [];
    const ctx: FakeContext = new Proxy<FakeContext>(
      { calls },
      {
        get(target, key: string) {
          if (key in target) return target[key];
          return (...args: unknown[]) => calls.push([key, ...args]);
        },
        has: (_target, key) =>
          key !== 'imageSmoothingQuality' || options.quality !== false,
        set(target, key: string, value: unknown) {
          target[key] = value;
          calls.push([`set:${key}`, value]);
          return true;
        },
      },
    );
    contexts.push(ctx);
    return ctx;
  };
  return {
    contexts,
    restore: () => {
      proto.getContext = original;
    },
  };
}

/** A Worker stand-in that answers the render protocol. */
export class FakeWorker {
  static instances: FakeWorker[] = [];
  static behaviour: {
    mode: 'ok' | 'script-error' | 'throw' | 'hang';
    throwName?: string;
  } = { mode: 'ok' };
  readonly url: string;
  readonly messages: Record<string, unknown>[] = [];
  readonly transfers: unknown[][] = [];
  terminated = false;
  #listeners = new Map<string, ((event: unknown) => void)[]>();

  constructor(url: string) {
    if (FakeWorker.behaviour.mode === 'throw')
      throw Object.assign(new Error('blocked'), {
        name: FakeWorker.behaviour.throwName ?? 'SecurityError',
      });
    this.url = url;
    FakeWorker.instances.push(this);
    queueMicrotask(() => {
      if (FakeWorker.behaviour.mode === 'script-error') this.#emit('error', {});
      else this.#emit('message', { data: { type: 'ready' } });
    });
  }

  static reset(): void {
    FakeWorker.instances = [];
    FakeWorker.behaviour = { mode: 'ok' };
  }

  addEventListener(type: string, fn: (event: unknown) => void): void {
    this.#listeners.set(type, [...(this.#listeners.get(type) ?? []), fn]);
  }
  removeEventListener(): void {
    /* not needed */
  }
  #emit(type: string, event: unknown): void {
    for (const fn of this.#listeners.get(type) ?? []) fn(event);
  }
  crash(): void {
    this.#emit('error', {});
  }
  postMessage(
    message: Record<string, unknown>,
    transfer: unknown[] = [],
  ): void {
    this.messages.push(message);
    this.transfers.push(transfer);
    if (FakeWorker.behaviour.mode === 'hang') return;
    if (message['type'] === 'parse')
      queueMicrotask(() =>
        this.#emit('message', {
          data: {
            type: 'parsed',
            id: message['id'],
            data: { page: message['page'] },
          },
        }),
      );
    if (message['type'] === 'render')
      queueMicrotask(() =>
        this.#emit('message', { data: { type: 'done', id: message['id'] } }),
      );
  }
  terminate(): void {
    this.terminated = true;
  }
}
