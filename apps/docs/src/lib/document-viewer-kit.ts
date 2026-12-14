import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-document-viewer',
  names: {
    html: 'war-document-viewer',
    react: 'WarDocumentViewer',
    angular: 'war-document-viewer-angular',
    vue: 'WarDocumentViewer',
    blazor: 'WarDocumentViewer',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type DocumentViewerElement = HTMLElement &
  Record<string, unknown> & {
    load(source?: unknown): Promise<unknown>;
    cancelLoad(): void;
    reload(): Promise<unknown>;
    close(): void;
    destroy(): void;
    openFilePicker(): void;
    getPageElement(page: number): HTMLElement | null;
    setLayerEnabled(name: string, enabled: boolean): void;
    getLayerBuildCount(): Record<string, number>;
    getRenderScale(page: number): number;
    getVisibleTiles(page: number): unknown[];
    getEffectivePixelRatio(): number;
  };

export interface DocumentViewerScenario {
  attributes?: readonly Attribute[];
  props?: Record<string, unknown>;
  /** Loads this source on mount; a key of the demo files or any value. */
  open?: string | (() => unknown);
  actions?: Record<string, (element: DocumentViewerElement) => void>;
  events?: readonly string[];
  state?: (element: DocumentViewerElement) => string;
}

const encoder = new TextEncoder();
export const viewerText = encoder.encode(
  Array.from(
    { length: 60 },
    (_, i) => `Line ${i + 1} of the sample document.`,
  ).join('\n'),
);
export const viewerPng = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);
export const viewerPdf = encoder.encode(
  '%PDF-1.4\n1 0 obj << /Type /Page >> endobj\n2 0 obj << /Type /Page >> endobj\n3 0 obj << /Type /Page >> endobj\n%%EOF',
);

const FILES: Record<string, { bytes: Uint8Array; type: string }> = {
  'sample.txt': { bytes: viewerText, type: 'text/plain' },
  'sample.png': { bytes: viewerPng, type: 'image/png' },
  'sample.pdf': { bytes: viewerPdf, type: 'application/pdf' },
};

/** An in-memory server with optional delay, range support, failures and tokens. */
export function viewerServer(
  options: {
    delay?: number;
    ranges?: boolean;
    fail?: number;
    token?: string;
  } = {},
): (url: string, init: RequestInit) => Promise<Response> {
  let failures = options.fail ?? 0;
  return async (url, init) => {
    const name = url.split('/').pop() ?? '';
    const file = FILES[name];
    if (options.delay) await new Promise((r) => setTimeout(r, options.delay));
    if (init.signal?.aborted) throw new DOMException('aborted', 'AbortError');
    const headers = new Headers(init.headers as Record<string, string>);
    if (
      options.token &&
      headers.get('authorization') !== `Bearer ${options.token}`
    )
      return new Response('', { status: 401 });
    if (failures > 0) {
      failures -= 1;
      return new Response('', { status: 503 });
    }
    if (!file) return new Response('', { status: 404 });
    const range = /bytes=(\d+)-(\d+)/.exec(headers.get('range') ?? '');
    if (range && options.ranges) {
      const start = Number(range[1]);
      const end = Math.min(file.bytes.length - 1, Number(range[2]));
      return new Response(file.bytes.slice(start, end + 1) as BlobPart, {
        status: 206,
        headers: {
          'content-range': `bytes ${start}-${end}/${file.bytes.length}`,
          'content-type': file.type,
        },
      });
    }
    return new Response(file.bytes as BlobPart, {
      headers: {
        'content-type': file.type,
        'content-length': String(file.bytes.length),
      },
    });
  };
}

const EVENTS = [
  'war-loadstart',
  'war-loadprogress',
  'war-loadcomplete',
  'war-loaderror',
  'war-loadcancelled',
  'war-loadretry',
  'war-passwordrequired',
  'war-documentclosed',
];

const summary = (element: DocumentViewerElement): string => {
  const info = element['documentInfo'] as Record<string, unknown> | null;
  return `state: ${String(element['loadState'])}${
    info
      ? ` | ${String(info['format'])} | ${String(info['fileSize'])} bytes | ${String(info['loadMode'])}`
      : ''
  }`;
};

/** One live war-document-viewer with an in-memory server, state and an event log. */
export function documentViewerDemo(
  id: string,
  title: string,
  description: string,
  scenario: DocumentViewerScenario = {},
): Example {
  const attributes: readonly Attribute[] = scenario.attributes ?? [];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as DocumentViewerElement;
        Object.assign(
          element,
          { fetchFn: viewerServer(), rangeRequests: 'off' },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = (): void => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : summary(element);
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (key, v: unknown) =>
                key === 'file' || key === 'info' ? undefined : v,
            );
            log.textContent = [
              `${name.slice(4)} ${detail ?? ''}`,
              ...log.textContent.split('\n').filter(Boolean),
            ]
              .slice(0, 5)
              .join('\n');
            setTimeout(refresh);
          });
        const row = doc.createElement('div');
        for (const [text, run] of Object.entries(scenario.actions ?? {})) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            run(element);
            setTimeout(refresh);
          });
          row.append(button);
        }
        target.append(element, row, state, log);
        if (scenario.open !== undefined) {
          const value =
            typeof scenario.open === 'function'
              ? scenario.open()
              : `/demo/${scenario.open}`;
          void element
            .load(value)
            .catch(() => undefined)
            .finally(refresh);
        }
        refresh();
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
