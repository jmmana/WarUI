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

export const documentViewerSpecsA01: Record<string, DocumentViewerSpec> = {
  'DOCU-A01-F01': [
    'Open a document from a URL',
    'Selecting or entering a URL replaces the current document, renders page 1, and the info panel shows page count, file size and detected format.',
    {
      open: 'sample.txt',
      actions: {
        'Load multi-page PDF': (e) =>
          void e.load('/demo/sample.pdf').catch(() => undefined),
        'Load image': (e) =>
          void e.load('/demo/sample.png').catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F02': [
    'Loading state and loading indicator',
    'During loading the selected indicator is shown and the state badge reads `loading`; on completion it reads `loaded` and the indicator disappears.',
    {
      props: {
        fetchFn: viewerServer({ delay: 400 }),
        showLoadingIndicator: true,
      },
      open: 'sample.txt',
      actions: {
        Reload: (e) => void e.reload().catch(() => undefined),
        'No indicator': (e) => {
          e['showLoadingIndicator'] = false;
        },
      },
    },
  ],
  'DOCU-A01-F03': [
    'Download progress reporting',
    'With Content-Length the bar is determinate and the event log shows increasing percentages; without it the bar is indeterminate and only loaded bytes are shown.',
    {
      props: { fetchFn: viewerServer({ delay: 200 }) },
      open: 'sample.txt',
      actions: {
        'Text progress': (e) => {
          e['progressStyle'] = 'text';
        },
        Reload: (e) => void e.reload().catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F04': [
    'Error state with typed errors',
    'Each scenario shows the matching message and code; the Retry button calls `reload()`; the event log shows the typed error object.',
    {
      open: 'missing.txt',
      actions: {
        '404': (e) => void e.load('/demo/missing.txt').catch(() => undefined),
        Offline: (e) => {
          e['fetchFn'] = () => Promise.reject(new TypeError('Failed to fetch'));
          void e.load('/demo/sample.txt').catch(() => undefined);
        },
        'Not a document': (e) =>
          void e.load(new Uint8Array([0, 1, 2, 0])).catch(() => undefined),
        'Custom message': (e) => {
          e['errorMessages'] = { http: 'We could not find that file.' };
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F05': [
    'Open from ArrayBuffer and Uint8Array',
    'The document renders from memory with no network request in the network log; with transferBuffer on, the original buffer reports byteLength 0 (detached).',
    {
      actions: {
        ArrayBuffer: (e) =>
          void e.load(viewerText.slice().buffer).catch(() => undefined),
        Uint8Array: (e) => void e.load(viewerPng).catch(() => undefined),
        'Transfer buffer': (e) => {
          e['transferBuffer'] = true;
          void e.load(viewerText.slice().buffer).catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F06': [
    'Open from Blob or File',
    "The document renders; the title bar shows the File name or 'Untitled' for a Blob; a wrong MIME type still opens via content sniffing.",
    {
      actions: {
        Blob: (e) =>
          void e.load(new Blob([viewerPng as BlobPart])).catch(() => undefined),
        File: (e) =>
          void e
            .load(
              new File([viewerPng as BlobPart], 'logo.png', {
                type: 'image/png',
              }),
            )
            .catch(() => undefined),
        'Wrong MIME type': (e) =>
          void e
            .load(new Blob([viewerPng as BlobPart], { type: 'text/plain' }))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F07': [
    'Open from base64 and data URIs',
    'Valid input renders; whitespace is tolerated; corrupted input produces a `format` or `corrupt` error rather than a crash.',
    {
      props: { sourceEncoding: 'base64' },
      open: () => btoa('Hello from base64'),
      actions: {
        'Data URI': (e) => {
          e['sourceEncoding'] = 'auto';
          void e
            .load('data:text/plain;base64,' + btoa('Hello from a data URI'))
            .catch(() => undefined);
        },
        'Corrupt one character': (e) => {
          e['sourceEncoding'] = 'base64';
          void e.load('SGVs!G8=').catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F08': [
    'Open via built-in file picker',
    'Choosing a file opens it; files exceeding the size limit or with a disallowed type show a typed error without loading.',
    {
      attributes: [
        ['show-open-button', true],
        ['accepted-types', 'png,text'],
        ['max-file-size', '2000'],
      ],
      actions: { 'Open picker': (e) => e.openFilePicker() },
    },
  ],
  'DOCU-A01-F09': [
    'Drag-and-drop file opening',
    'Dragging a file over the viewer shows the overlay; dropping a valid file replaces the document; dropping text or an invalid type shows a rejection message.',
    {
      attributes: [['allow-drop', true]],
      open: 'sample.txt',
      actions: {
        'Accept only PNG': (e) => {
          e['acceptedTypes'] = ['png'];
        },
      },
    },
  ],
  'DOCU-A01-F10': [
    'Load lifecycle events and promise-based load()',
    'The log shows loadStart → loadProgress* → loadComplete (or loadError/loadCancelled), each tagged with a loadId; rapid loads show earlier ones cancelled.',
    {
      props: { fetchFn: viewerServer({ delay: 100 }) },
      actions: {
        Load: (e) => void e.load('/demo/sample.txt').catch(() => undefined),
        'Rapid loads': (e) => {
          void e.load('/demo/sample.png').catch(() => undefined);
          void e.load('/demo/sample.txt').catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F11': [
    'Cancel loading',
    'Cancelling stops the network transfer (visible in the request log), fires `loadCancelled`, and either restores the previous document or shows the empty state.',
    {
      attributes: [['show-cancel-button', true]],
      props: { fetchFn: viewerServer({ delay: 1500 }) },
      open: 'sample.txt',
      actions: {
        Cancel: (e) => e.cancelLoad(),
        'Keep previous': (e) => {
          e['keepPreviousOnCancel'] = true;
        },
      },
    },
  ],
  'DOCU-A01-F12': [
    'Authorization and custom request headers',
    'A valid token loads the document; an invalid one shows an `http` error with status 401; the inspector shows header names with values masked.',
    {
      props: {
        fetchFn: viewerServer({ token: 'demo-token' }),
        requestHeaders: { Authorization: 'Bearer demo-token' },
      },
      open: 'sample.txt',
      actions: {
        'Valid token': (e) => {
          e['requestHeaders'] = { Authorization: 'Bearer demo-token' };
          void e.reload().catch(() => undefined);
        },
        'Invalid token': (e) => {
          e['requestHeaders'] = { Authorization: 'Bearer nope' };
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F13': [
    'Credentials and CORS request options',
    'Valid combinations load; mismatches produce a `cors` error with a docs link explaining the required server headers.',
    {
      props: {
        withCredentials: 'include',
        requestMode: 'cors',
        referrerPolicy: 'no-referrer',
      },
      open: 'sample.txt',
      actions: {
        'Credentials omit': (e) => {
          e['withCredentials'] = 'omit';
          void e.reload().catch(() => undefined);
        },
        'CORS blocked': (e) => {
          e['fetchFn'] = () =>
            Promise.reject(new TypeError('Cross-Origin Request Blocked'));
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F14': [
    'Custom fetch function',
    'Calls appear in the log with range info; the signed-URL preset rewrites URLs; a thrown error surfaces as a typed `network` error with `cause`.',
    {
      props: {
        fetchFn: (url: string, init: RequestInit) =>
          viewerServer()(url, {
            ...init,
            headers: {
              ...(init.headers as Record<string, string>),
              'X-Demo': '1',
            },
          }),
      },
      open: 'sample.txt',
      actions: {
        'fetchFn throws': (e) => {
          e['fetchFn'] = () => Promise.reject(new Error('custom failure'));
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F15': [
    'Token refresh on 401/403',
    'With the hook enabled, the next request triggers a refresh and continues without visible error; when the hook rejects, an `http` 401 error is shown.',
    {
      props: {
        fetchFn: viewerServer({ token: 'fresh' }),
        requestHeaders: { Authorization: 'Bearer stale' },
        onAuthChallenge: () => Promise.resolve('fresh'),
      },
      open: 'sample.txt',
      actions: {
        'Hook rejects': (e) => {
          e['onAuthChallenge'] = () => Promise.reject(new Error('no'));
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F16': [
    'Automatic retry with backoff',
    'The log shows `loadRetry` events with attempt number and delay; 404 is not retried by default; 429 honours Retry-After.',
    {
      props: {
        fetchFn: viewerServer({ fail: 2 }),
        retry: { attempts: 3, baseDelay: 100, maxDelay: 800 },
      },
      open: 'sample.txt',
      actions: {
        'Fail 3 times': (e) => {
          e['fetchFn'] = viewerServer({ fail: 3 });
          void e.reload().catch(() => undefined);
        },
        '404 is not retried': (e) =>
          void e.load('/demo/none.txt').catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F17': [
    'Request and stall timeouts',
    'Slow-but-steady downloads complete if within the total timeout; a stall fires a `timeout` error with subtype `stall` after stallTimeout.',
    {
      props: { timeout: 300, fetchFn: viewerServer({ delay: 100 }) },
      open: 'sample.txt',
      actions: {
        'Slow server': (e) => {
          e['fetchFn'] = viewerServer({ delay: 2000 });
          void e.reload().catch(() => undefined);
        },
        Hang: (e) => {
          e['fetchFn'] = () => new Promise<Response>(() => undefined);
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F18': [
    'HTTP range requests',
    'With ranges, jumping to page 400 downloads only a few hundred KB; with the server toggle off, the viewer falls back to a full download and `loadMode` reports `full`.',
    {
      props: {
        fetchFn: viewerServer({ ranges: true }),
        rangeRequests: 'auto',
        rangeChunkSize: 512,
      },
      open: 'sample.txt',
      actions: {
        'Ranges off': (e) => {
          e['rangeRequests'] = 'off';
          void e.reload().catch(() => undefined);
        },
        'Server without ranges': (e) => {
          e['fetchFn'] = viewerServer();
          e['rangeRequests'] = 'auto';
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F19': [
    'Chunked loading with concurrency control',
    'The chunk map fills according to settings; scrolling reprioritises chunks near the viewport and cancels obsolete low-priority requests.',
    {
      props: {
        fetchFn: viewerServer({ ranges: true, delay: 80 }),
        rangeRequests: 'on',
        rangeChunkSize: 256,
        maxConcurrentRequests: 2,
      },
      open: 'sample.txt',
      events: ['war-chunkloaded', 'war-loadcomplete'],
      actions: {
        'Four lanes': (e) => {
          e['maxConcurrentRequests'] = 4;
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F20': [
    'Progressive rendering before full download',
    'With progressive rendering on a linearized file, page 1 appears early and the timeline marks firstPageRendered well before loadComplete.',
    {
      props: {
        progressiveRender: true,
        fetchFn: viewerServer({ ranges: true, delay: 150 }),
        rangeRequests: 'on',
        rangeChunkSize: 256,
      },
      open: 'sample.txt',
      events: [
        'war-firstpagerendered',
        'war-documentinteractive',
        'war-loadcomplete',
      ],
      actions: {
        'Progressive off': (e) => {
          e['progressiveRender'] = false;
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F21': [
    'Open from ReadableStream',
    'The document loads from the stream with progress (determinate if a length is given); a stream error produces a typed error; cancelling cancels the stream.',
    {
      props: { streamLength: viewerText.length },
      open: () =>
        new ReadableStream<Uint8Array>({
          start(c) {
            c.enqueue(viewerText.slice(0, 500));
            c.enqueue(viewerText.slice(500));
            c.close();
          },
        }),
      actions: {
        'Stream error': (e) => {
          void e
            .load(
              new ReadableStream<Uint8Array>({
                start(c) {
                  c.error(new Error('broken'));
                },
              }),
            )
            .catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F22': [
    'Password prompt for encrypted documents',
    "A dialog asks for the password; a wrong entry shows 'Incorrect password' and the attempt count; a correct entry renders the document; exceeding attempts produces a `password` error.",
    {
      props: {
        decoders: [
          {
            name: 'demo-lock',
            formats: ['pdf'],
            decode: (_i: unknown, o: { password?: string }) =>
              o.password === undefined
                ? Promise.reject(
                    Object.assign(new Error('locked'), { code: 'password' }),
                  )
                : Promise.resolve({
                    pageCount: 3,
                    render: (h: HTMLElement) => {
                      h.textContent = 'Unlocked';
                    },
                  }),
          },
        ],
        maxPasswordAttempts: 3,
      },
      actions: {
        'Open encrypted PDF': (e) =>
          void e
            .load(new TextEncoder().encode('%PDF-1.4 /Encrypt 1 0 R'))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F23': [
    'Programmatic password provider',
    "The provider is called with `{ attempt, reason: 'need' | 'incorrect' }`; when present it suppresses the built-in prompt; rejection cancels the load.",
    {
      props: { passwordProvider: () => Promise.resolve('warui'), decoders: [] },
      actions: {
        'Open encrypted PDF': (e) =>
          void e
            .load(new TextEncoder().encode('%PDF-1.4 /Encrypt 1 0 R'))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A01-F24': [
    'Format detection, validation and size limits',
    'Detection uses signatures; a renamed binary is rejected as `unsupported-type`; oversized URLs are rejected from Content-Length before downloading the body when possible.',
    {
      attributes: [['accepted-types', 'png,text']],
      actions: {
        'Valid text': (e) => void e.load(viewerText).catch(() => undefined),
        'Binary file': (e) =>
          void e.load(new Uint8Array([0, 1, 2, 0, 5])).catch(() => undefined),
        'PDF not accepted': (e) =>
          void e.load(viewerPdf).catch(() => undefined),
        'Force text': (e) => {
          e['formatHint'] = 'text';
          void e.load(viewerPng).catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A01-F25': [
    'Resource cleanup and close()',
    'After close the viewer returns to the empty state and the memory estimate drops; the 50-open loop shows no sustained growth.',
    {
      open: 'sample.txt',
      actions: {
        Close: (e) => e.close(),
        'Open next': (e) => void e.load(viewerText).catch(() => undefined),
        'Run 50 opens': (e) => {
          void (async () => {
            for (let i = 0; i < 50; i += 1) await e.load(viewerText);
            e.close();
          })().catch(() => undefined);
        },
      },
      state: (e) =>
        `state: ${String(e['loadState'])} | memory: ${String(e['memoryUsage'])} bytes`,
    },
  ],
};
