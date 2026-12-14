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

export const documentViewerSpecsA02: Record<string, DocumentViewerSpec> = {
  'DOCU-A02-F01': [
    'Render a PDF from a URL',
    "A loading indicator appears and is replaced by rendered pages. The page count is shown in the demo's status panel. Changing the sample replaces the document without reloading the page.",
    {
      open: 'sample.pdf',
      actions: {
        'Load text': (e) =>
          void e.load('/demo/sample.txt').catch(() => undefined),
        'Load PDF': (e) =>
          void e.load('/demo/sample.pdf').catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F02': [
    'Load from File, Blob or ArrayBuffer',
    'The selected file renders locally with no upload. The status panel shows which source type was used and which format was detected.',
    {
      actions: {
        File: (e) =>
          void e
            .load(new File([viewerPng as BlobPart], 'a.png'))
            .catch(() => undefined),
        Blob: (e) =>
          void e
            .load(new Blob([viewerText as BlobPart]))
            .catch(() => undefined),
        ArrayBuffer: (e) =>
          void e.load(viewerText.slice().buffer).catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F03': [
    'Raster images: PNG, JPEG, WebP, AVIF, GIF',
    'Each format renders as one page. The info panel lists the detected format, pixel dimensions and whether the image has transparency.',
    { open: 'sample.png' },
  ],
  'DOCU-A02-F04': [
    'EXIF orientation and color profile handling',
    'With the toggle on, all eight orientation samples appear upright. With it off, the raw pixel order is shown and the info panel shows the raw orientation tag.',
    {
      open: 'sample.png',
      actions: {
        'Raw orientation': (e) => {
          e['image'] = { respectExifOrientation: false };
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F05': [
    'Animated GIF and image playback control',
    'The animation plays or pauses on command. When reduced motion is preferred, autoplay stays off unless the developer explicitly overrides it.',
    {
      open: 'sample.png',
      actions: {
        Play: (e) =>
          (e as unknown as { playAnimation(): void }).playAnimation(),
        Pause: (e) =>
          (e as unknown as { pauseAnimation(): void }).pauseAnimation(),
      },
    },
  ],
  'DOCU-A02-F06': [
    'Multi-page TIFF',
    'Every page renders, and navigation works the same as for PDF. The metadata panel shows the compression type and resolution for each page.',
    {
      open: 'sample.png',
      actions: {
        'Open PDF structure': (e) =>
          void e.load('/demo/sample.pdf').catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F07': [
    'Safe SVG rendering',
    'Malicious samples render without running any script. A security warning event is logged in the demo console listing what was blocked. The vector image stays sharp at every zoom level.',
    {
      actions: {
        'Hostile SVG': (e) =>
          void e
            .load(
              new File(
                [
                  '<svg xmlns="http://www.w3.org/2000/svg" onload="x()"><script>x()</script><rect width="9" height="9"/></svg>',
                ],
                'evil.svg',
              ),
            )
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F08': [
    'Plain text with encoding detection',
    'Text renders as selectable DOM text. In auto mode the detected encoding is shown, and switching encoding re-decodes the file immediately.',
    {
      open: 'sample.txt',
      actions: {
        'Line numbers': (e) => {
          e['text'] = { lineNumbers: true };
          void e.reload().catch(() => undefined);
        },
        'Force Latin-1': (e) => {
          e['text'] = { encoding: 'latin1' };
          void e.reload().catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F09': [
    'Markdown rendering',
    "Headings, tables and lists render with theme styles. Relative images are resolved through the resolveImageUrl hook. With 'intercept', link clicks emit linkclick instead of navigating.",
    {
      actions: {
        Markdown: (e) =>
          void e
            .load(
              new File(
                ['# Title\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |'],
                'doc.md',
              ),
            )
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F10': [
    'Format detection by MIME type and extension',
    'The formatdetected event panel shows the chosen decoder and the signal that decided it (explicit, mime or extension).',
    {
      events: ['war-formatdetected'],
      actions: {
        'By extension': (e) => {
          e['detection'] = { sniff: false };
          void e.load(new File(['# hi'], 'a.md')).catch(() => undefined);
        },
        Explicit: (e) => {
          e['formatHint'] = 'text';
          void e.load(viewerPng).catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F11': [
    'Magic-byte sniffing and conflict resolution',
    'With trust-content, the PNG renders and formatmismatch is logged. With reject, an error explains the mismatch.',
    {
      events: ['war-formatdetected', 'war-formatmismatch', 'war-loaderror'],
      actions: {
        'Trust content': (e) => {
          e['detection'] = {};
          void e
            .load(
              new File([viewerPng as BlobPart], 'x.pdf', {
                type: 'application/pdf',
              }),
            )
            .catch(() => undefined);
        },
        Reject: (e) => {
          e['detection'] = { conflictPolicy: 'reject' };
          void e
            .load(
              new File([viewerPng as BlobPart], 'x.pdf', {
                type: 'application/pdf',
              }),
            )
            .catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F12': [
    'Graceful fallback for unsupported formats',
    'The default panel shows the file name, size, detected type and a download button. The custom template replaces it entirely.',
    {
      actions: {
        'Open unsupported file': (e) =>
          void e
            .load(new File([new Uint8Array([0, 1, 2, 0])], 'data.bin'))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F13': [
    'Corrupt and partial file error handling',
    'Intact pages render. Damaged pages show inline error placeholders, and the event log shows stable error codes.',
    {
      actions: {
        'Truncated TIFF': (e) =>
          void e
            .load(
              new File(
                [new Uint8Array([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 9, 0, 0, 0])],
                'cut.tif',
              ),
            )
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F14': [
    'Password-protected PDFs',
    'The prompt appears. A wrong password shows an inline error. The correct password renders the document. Cancelling shows the fallback panel.',
    {
      props: {
        passwordProvider: () => Promise.resolve('warui'),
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
                    pageCount: 1,
                    render: (h: HTMLElement) => {
                      h.textContent = 'Unlocked';
                    },
                  }),
          },
        ],
      },
      actions: {
        'Open locked PDF': (e) =>
          void e
            .load(new TextEncoder().encode('%PDF-1.4 /Encrypt 1 0 R'))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F15': [
    'Decoder interface: register a custom format',
    'After registration the same file re-detects and renders as a table. Unregistering returns to the fallback.',
    {
      actions: {
        Register: (e) =>
          (
            e as unknown as { registerDecoder(d: unknown): void }
          ).registerDecoder({
            name: 'csv',
            formats: ['csv'],
            detect: (b: Uint8Array) =>
              new TextDecoder().decode(b.subarray(0, 5)).startsWith('a,b,c'),
            capabilities: { search: true },
            open: (i: { bytes: Uint8Array }) =>
              Promise.resolve({
                pageCount: 1,
                getPage: () =>
                  Promise.resolve({
                    render: (h: HTMLElement) => {
                      h.textContent = new TextDecoder().decode(i.bytes);
                    },
                  }),
                dispose: () => undefined,
              }),
          }),
        Unregister: (e) =>
          void (
            e as unknown as { unregisterDecoder(n: string): boolean }
          ).unregisterDecoder('csv'),
        'Open CSV': (e) =>
          void e
            .load(new File(['a,b,c\n1,2,3'], 't.csv'))
            .catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F16': [
    'Decoder capability declaration',
    'Toolbar items appear or disappear as capabilities are toggled. The capabilities panel shows the effective set for the active document.',
    {
      props: {
        decoders: [
          {
            name: 'csv',
            formats: ['csv'],
            detect: (b: Uint8Array) =>
              new TextDecoder().decode(b.subarray(0, 5)).startsWith('a,b,c'),
            capabilities: { search: true },
            open: (i: { bytes: Uint8Array }) =>
              Promise.resolve({
                pageCount: 1,
                getPage: () =>
                  Promise.resolve({
                    render: (h: HTMLElement) => {
                      h.textContent = new TextDecoder().decode(i.bytes);
                    },
                  }),
                dispose: () => undefined,
              }),
          },
        ],
      },
      events: ['war-capabilitieschange'],
      actions: {
        'Open CSV': (e) =>
          void e
            .load(new File(['a,b,c\n1,2,3'], 't.csv'))
            .catch(() => undefined),
        'Open image': (e) => void e.load(viewerPng).catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F17': [
    'Decoder priority and overriding built-ins',
    'The higher-priority decoder wins and is named in formatdetected. Equal priorities are resolved by registration order, as documented.',
    {
      props: {
        decoders: [
          {
            name: 'csv',
            formats: ['csv'],
            detect: (b: Uint8Array) =>
              new TextDecoder().decode(b.subarray(0, 5)).startsWith('a,b,c'),
            capabilities: { search: true },
            open: (i: { bytes: Uint8Array }) =>
              Promise.resolve({
                pageCount: 1,
                getPage: () =>
                  Promise.resolve({
                    render: (h: HTMLElement) => {
                      h.textContent = new TextDecoder().decode(i.bytes);
                    },
                  }),
                dispose: () => undefined,
              }),
          },
          {
            ...{
              name: 'csv',
              formats: ['csv'],
              detect: (b: Uint8Array) =>
                new TextDecoder().decode(b.subarray(0, 5)).startsWith('a,b,c'),
              capabilities: { search: true },
              open: (i: { bytes: Uint8Array }) =>
                Promise.resolve({
                  pageCount: 1,
                  getPage: () =>
                    Promise.resolve({
                      render: (h: HTMLElement) => {
                        h.textContent = new TextDecoder().decode(i.bytes);
                      },
                    }),
                  dispose: () => undefined,
                }),
            },
            name: 'urgent',
            priority: 10,
          },
        ],
      },
      events: ['war-formatdetected'],
      actions: {
        'Open CSV': (e) =>
          void e.load(new File(['a,b,c'], 't.csv')).catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F18': [
    'Lazy-loaded decoders and bundle budget',
    'Opening a PDF loads the PDF chunk once, with timing shown. Preloaded decoders appear in the log immediately.',
    {
      props: {
        assetBaseUrl: '/assets/',
        decoderLoader: (name: string) =>
          Promise.resolve({
            name,
            formats: [name],
            open: (i: { bytes: Uint8Array }) =>
              Promise.resolve({
                pageCount: 1,
                getPage: () =>
                  Promise.resolve({
                    render: (h: HTMLElement) => {
                      h.textContent =
                        String(i.bytes.length) + ' bytes via lazy ' + name;
                    },
                  }),
                dispose: () => undefined,
              }),
          }),
      },
      events: ['war-decoderloadstart', 'war-decoderloadend'],
      actions: {
        'Open custom format': (e) => {
          e['formatHint'] = 'lazyfmt';
          void e.load(new Uint8Array([1, 2, 3])).catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F19': [
    'Off-main-thread decoding in Web Workers',
    'With the worker on, the indicator stays smooth. With it off, visible jank appears in the meter.',
    {
      props: { worker: { enabled: true, poolSize: 2 } },
      open: 'sample.txt',
      actions: {
        'Workers off': (e) => {
          e['worker'] = { enabled: false };
        },
      },
    },
  ],
  'DOCU-A02-F20': [
    'Progressive loading and range requests for large PDFs',
    'With ranges on, page 1 appears while the progress bar is still filling. With ranges off, rendering waits for the full download.',
    {
      props: {
        progressiveRender: true,
        fetchFn: viewerServer({ ranges: true, delay: 100 }),
        rangeRequests: 'on',
        rangeChunkSize: 256,
      },
      open: 'sample.txt',
      events: ['war-firstpagerendered', 'war-loadcomplete'],
    },
  ],
  'DOCU-A02-F21': [
    'Cancellation and decoder lifecycle with AbortSignal',
    'Only the final file renders. The abort event log shows the cancelled loads, and memory stays flat.',
    {
      props: { fetchFn: viewerServer({ delay: 300 }) },
      actions: {
        'Open three quickly': (e) => {
          for (const n of ['sample.pdf', 'sample.png', 'sample.txt'])
            void e.load('/demo/' + n).catch(() => undefined);
        },
      },
    },
  ],
  'DOCU-A02-F22': [
    'External converter adapter for Office files',
    'A converting state is shown, then the PDF renders. A failure falls back with code CONVERSION_FAILED, and cached files open instantly.',
    {
      props: {
        converters: [
          {
            name: 'office',
            formats: ['docx'],
            targetFormat: 'text',
            cacheKey: (b: Blob) => 'k' + String(b.size),
            convert: (b: Blob) =>
              Promise.resolve(
                new Blob(['Converted from ' + String(b.size) + ' bytes']),
              ),
          },
        ],
        formatHint: 'docx',
      },
      events: ['war-conversionstart', 'war-conversionend'],
      actions: {
        'Open DOCX': (e) =>
          void e.load(new File(['PK docx'], 'a.docx')).catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F23': [
    'Format allowlist and security policy',
    'Disallowed or oversized files show the fallback with a policy reason. The bomb samples are rejected before they allocate large memory.',
    {
      props: {
        policy: {
          allowedFormats: ['png', 'text'],
          maxBytes: 5000,
          maxPages: 2,
        },
      },
      events: ['war-policyviolation', 'war-loadcomplete'],
      actions: {
        'Allowed PNG': (e) => void e.load(viewerPng).catch(() => undefined),
        'PDF not allowed': (e) => void e.load(viewerPdf).catch(() => undefined),
      },
    },
  ],
  'DOCU-A02-F24': [
    'Detection and decoding diagnostics',
    'A timeline panel shows the sniffed bytes summary, the signals considered, the chosen decoder and per-phase timings.',
    {
      props: { diagnostics: { enabled: true } },
      open: 'sample.png',
      events: ['war-diagnostics'],
      state: (e) =>
        JSON.stringify(
          (e as unknown as { getDiagnostics(): unknown }).getDiagnostics(),
        ),
    },
  ],
  'DOCU-A02-F25': [
    'Decoder conformance test kit',
    'The CSV decoder passes all tests. The broken sample shows failures with links to the relevant spec sections.',
    {
      actions: {
        'Run conformance': (e) =>
          void (
            e as unknown as {
              runConformance(d: unknown, f: unknown): Promise<unknown[]>;
            }
          )
            .runConformance(
              {
                name: 'csv',
                formats: ['csv'],
                detect: (b: Uint8Array) =>
                  new TextDecoder()
                    .decode(b.subarray(0, 5))
                    .startsWith('a,b,c'),
                capabilities: { search: true },
                open: (i: { bytes: Uint8Array }) =>
                  Promise.resolve({
                    pageCount: 1,
                    getPage: () =>
                      Promise.resolve({
                        render: (h: HTMLElement) => {
                          h.textContent = new TextDecoder().decode(i.bytes);
                        },
                      }),
                    dispose: () => undefined,
                  }),
              },
              {
                valid: new TextEncoder().encode('a,b,c'),
                corrupt: new TextEncoder().encode('x'),
              },
            )
            .then((r) => {
              e.dataset['conformance'] = JSON.stringify(r.length);
            }),
      },
    },
  ],
};
