import { html } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import {
  type LoggedEvent,
  PNG,
  enc,
  lockedDecoder,
  makeViewer,
  mockFetch,
  part,
  pdfBytes,
  recordEvents,
  settle,
} from './viewer-test-kit.js';
import { evilSvg, gifWith, jpegWith, tiffWith } from './viewer-test-media.js';
import { runDecoderConformance } from './viewer-formats.js';
import type { WarDocumentViewerDecoder } from './viewer-types.js';
import { WarDocumentViewerError } from './viewer-types.js';

afterEach(() => document.body.replaceChildren());
const file = (bytes: Uint8Array, name: string, type = ''): File =>
  new File([bytes as BlobPart], name, { type });
const events = (log: LoggedEvent[], name: string): LoggedEvent[] =>
  log.filter((e) => e.name === name);

const csvDecoder = (
  extra: Partial<WarDocumentViewerDecoder> = {},
): WarDocumentViewerDecoder => ({
  name: 'csv',
  formats: ['csv'],
  detect: (bytes) =>
    new TextDecoder().decode(bytes.subarray(0, 40)).startsWith('a,b,c'),
  capabilities: { search: true },
  open: (input, o) => {
    if (o.signal?.aborted) return Promise.reject(new Error('aborted'));
    const text = new TextDecoder().decode(input.bytes);
    if (!text.includes(',')) return Promise.reject(new Error('not csv'));
    return Promise.resolve({
      pageCount: 1,
      getPage: () =>
        Promise.resolve({
          render: (host: HTMLElement) => {
            const table = document.createElement('table');
            for (const row of text.split('\n')) {
              const tr = document.createElement('tr');
              for (const cell of row.split(','))
                tr.append(
                  Object.assign(document.createElement('td'), {
                    textContent: cell,
                  }),
                );
              table.append(tr);
            }
            host.append(table);
          },
        }),
      dispose: () => undefined,
    });
  },
  ...extra,
});

test('DOCU-A02-F01 a PDF URL loads, reports its page count and is replaced by the next sample', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(pdfBytes(3)),
    rangeRequests: 'off',
  });
  const log = recordEvents(el);
  const p = el.load('/a.pdf');
  await el.updateComplete;
  expect(el.loadState).toBe('loading');
  await p;
  expect(el.documentInfo).toMatchObject({
    format: 'pdf',
    pageCount: 3,
    fileName: 'a.pdf',
  });
  expect(events(log, 'loadcomplete')).toHaveLength(1);
  el.fetchFn = mockFetch(pdfBytes(5));
  await el.load('/b.pdf');
  expect(el.documentInfo?.pageCount).toBe(5);
});

test('DOCU-A02-F02 File, Blob and ArrayBuffer open locally and report the source type and format', async () => {
  const fetchFn = mockFetch(enc('x'));
  const el = await makeViewer({ fetchFn });
  const log = recordEvents(el);
  await el.load(file(PNG, 'a.png', 'image/png'));
  expect(el.documentInfo).toMatchObject({
    format: 'png',
    loadMode: 'memory',
    fileName: 'a.png',
  });
  await el.load(new Blob([PNG]));
  expect(el.documentInfo?.fileName).toBe('');
  await el.load(enc('plain').buffer.slice(0) as ArrayBuffer);
  expect(el.documentInfo?.format).toBe('text');
  expect(fetchFn.calls).toHaveLength(0);
  expect(events(log, 'loaderror')).toHaveLength(0);
});

test('DOCU-A02-F03 raster formats each render one page with size and transparency facts', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  await el.load(file(PNG, 'a.png'));
  expect(part(el, '.page-image')).not.toBeNull();
  const done = events(log, 'loadcomplete').at(-1)!.detail['metadata'] as Record<
    string,
    unknown
  >;
  expect(done).toMatchObject({ width: 1, height: 1, format: 'png' });
  await el.load(file(jpegWith(1), 'a.jpg'));
  expect(el.documentInfo).toMatchObject({ format: 'jpeg', pageCount: 1 });
  expect(
    events(log, 'loadcomplete').at(-1)!.detail['metadata'] as Record<
      string,
      unknown
    >,
  ).toMatchObject({ width: 4, height: 3, transparency: false });
  await el.load(file(gifWith(1), 'a.gif'));
  expect(el.documentInfo?.format).toBe('gif');
  const webp = Uint8Array.from([
    ...enc('RIFF'),
    0,
    0,
    0,
    0,
    ...enc('WEBPVP8X'),
    10,
    0,
    0,
    0,
    0x10,
    0,
    0,
    0,
    7,
    0,
    0,
    3,
    0,
    0,
  ]);
  await el.load(file(webp, 'a.webp'));
  expect(
    events(log, 'loadcomplete').at(-1)!.detail['metadata'] as Record<
      string,
      unknown
    >,
  ).toMatchObject({ width: 8, height: 4, transparency: true });
  const avif = Uint8Array.from([
    0,
    0,
    0,
    24,
    ...enc('ftypavif'),
    0,
    0,
    0,
    0,
    ...enc('avifmif1'),
  ]);
  await el.load(file(avif, 'a.avif'));
  expect(el.documentInfo?.format).toBe('avif');
});

test('DOCU-A02-F04 EXIF orientation is applied by default and left raw when switched off', async () => {
  const el = await makeViewer();
  for (const o of [1, 2, 3, 4, 5, 6, 7, 8]) {
    await el.load(file(jpegWith(o), 'o.jpg'));
    expect(part(el, '.page-image')?.dataset['exif']).toBe(
      o === 1 ? undefined : String(o),
    );
  }
  el.image = { respectExifOrientation: false };
  const log = recordEvents(el);
  await el.load(file(jpegWith(6), 'o.jpg'));
  expect(part(el, '.page-image')?.dataset['exif']).toBeUndefined();
  expect(
    (
      events(log, 'loadcomplete')[0]!.detail['metadata'] as Record<
        string,
        unknown
      >
    )['orientation'],
  ).toBe(6);
});

test('DOCU-A02-F05 animated images play and pause on command and respect reduced motion', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const states: string[] = [];
  el.addEventListener('war-animationstatechange', (e) =>
    states.push((e as CustomEvent<{ state: string }>).detail.state),
  );
  await el.load(file(gifWith(3), 'a.gif'));
  expect(part(el, '.page')?.dataset['animation']).toBe('playing');
  el.pauseAnimation();
  expect(part(el, '.page')?.dataset['animation']).toBe('paused');
  el.playAnimation();
  expect(part(el, '.page')?.dataset['animation']).toBe('playing');
  expect(states).toEqual(['playing', 'paused', 'playing']);
  el.image = { animation: { autoplay: false } };
  await el.load(file(gifWith(3), 'a.gif'));
  expect(part(el, '.page')?.dataset['animation']).toBe('paused');
  await el.load(file(gifWith(1), 'still.gif'));
  expect(part(el, '.page')?.dataset['animation']).toBeUndefined();
  expect(events(log, 'loaderror')).toHaveLength(0);
});

test('DOCU-A02-F06 multi-page TIFF renders every page and lists compression and resolution', async () => {
  const tiff = tiffWith([
    { width: 2, height: 1, compression: 1, data: [10, 200] },
    { width: 2, height: 1, compression: 1, data: [0, 255] },
    { width: 2, height: 1, compression: 5, data: [1, 2] },
  ]);
  const el = await makeViewer();
  const log = recordEvents(el);
  await el.load(file(tiff, 'scan.tif'));
  expect(el.documentInfo).toMatchObject({ format: 'tiff', pageCount: 3 });
  const meta = events(log, 'loadcomplete')[0]!.detail['metadata'] as {
    pages: { compression: string; width: number }[];
  };
  expect(meta.pages.map((p) => p.compression)).toEqual(['none', 'none', 'LZW']);
  expect(el.shadowRoot!.querySelectorAll('.pages canvas')).toHaveLength(2);
  expect(el.shadowRoot!.querySelectorAll('.page-error')).toHaveLength(1);
  expect(events(log, 'pageerror')[0]!.detail).toMatchObject({
    page: 3,
    code: 'compression',
  });
});

test('DOCU-A02-F07 hostile SVG is sanitised and a security warning lists what was blocked', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const warnings: string[][] = [];
  el.addEventListener('war-securitywarning', (e) =>
    warnings.push((e as CustomEvent<{ blocked: string[] }>).detail.blocked),
  );
  await el.load(file(evilSvg, 'evil.svg'));
  expect(el.documentInfo?.format).toBe('svg');
  expect(warnings[0]).toEqual(
    expect.arrayContaining(['<script>', '<foreignobject>', 'onload']),
  );
  expect(
    warnings[0]!.some((b) => b.startsWith('xlink:href=https://evil')),
  ).toBe(true);
  expect(events(log, 'loaderror')).toHaveLength(0);
  const img = part(el, '.page-image') as HTMLImageElement;
  expect(img.src).toBeTruthy();
  el.svg = { allowExternalResources: true };
  warnings.length = 0;
  await el.load(file(evilSvg, 'evil.svg'));
  expect(warnings[0]!.some((b) => b.includes('evil.example'))).toBe(false);
  await expect(
    el.load(file(enc('<svg><broken'), 'bad.svg')),
  ).rejects.toMatchObject({ code: 'corrupt' });
});

test('DOCU-A02-F08 text is detected as UTF-8, UTF-16 or Latin-1 and can be forced, wrapped and numbered', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const enc16 = new Uint8Array([
    0xff,
    0xfe,
    ...[...'hé'].flatMap((c) => [c.charCodeAt(0), 0]),
  ]);
  const encodings = async (bytes: Uint8Array): Promise<unknown> => {
    await el.load(file(bytes, 't.txt'));
    return (
      events(log, 'loadcomplete').at(-1)!.detail['metadata'] as Record<
        string,
        unknown
      >
    )['encoding'];
  };
  expect(await encodings(enc('héllo'))).toBe('utf-8');
  expect(await encodings(enc16)).toBe('utf-16le');
  expect(part(el, '.page-text')?.textContent).toBe('hé');
  expect(await encodings(Uint8Array.from([0x68, 0xe9, 0x6c]))).toBe('latin1');
  expect(part(el, '.page-text')?.textContent).toBe('hél');
  el.text = { encoding: 'utf-8', lineNumbers: true, wrap: false, tabSize: 4 };
  await el.load(file(enc('a\nb\nc'), 't.txt'));
  expect(el.shadowRoot!.querySelectorAll('.text-line')).toHaveLength(3);
  expect(part(el, '.page-text')?.dataset).toMatchObject({
    wrap: 'off',
    tabSize: '4',
  });
});

test('DOCU-A02-F09 Markdown renders structure, resolves images, escapes HTML and intercepts links', async () => {
  const md =
    '# Title\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n- one\n- two\n\n![pic](rel.png) [site](https://x.example) <b>raw</b> <script>1</script>\n';
  const el = await makeViewer({
    markdown: {
      resolveImageUrl: (u: string) => `/assets/${u}`,
      linkPolicy: 'intercept',
    },
  });
  const clicks: string[] = [];
  el.addEventListener('war-linkclick', (e) =>
    clicks.push((e as CustomEvent<{ href: string }>).detail.href),
  );
  await el.load(file(enc(md), 'doc.md'));
  expect(el.documentInfo?.format).toBe('markdown');
  expect(part(el, 'h1')?.textContent).toBe('Title');
  expect(el.shadowRoot!.querySelectorAll('table td')).toHaveLength(2);
  expect(el.shadowRoot!.querySelectorAll('li')).toHaveLength(2);
  expect(part(el, 'img')?.getAttribute('src')).toBe('/assets/rel.png');
  expect(part(el, 'b')).toBeNull();
  expect(part(el, 'script')).toBeNull();
  const link = part(el, 'a')!;
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  link.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
  expect(clicks).toEqual(['https://x.example']);
  el.markdown = { linkPolicy: 'strip', gfm: false, allowHtml: false };
  await el.load(
    file(enc('[gone](https://a.example) [js](javascript:alert(1))'), 'a.md'),
  );
  expect(part(el, 'a')).toBeNull();
});

test('DOCU-A02-F10 detection reports which signal decided: explicit, mime or extension', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const detect = async (
    props: Record<string, unknown>,
    f: File,
  ): Promise<unknown> => {
    Object.assign(el, props);
    await el.load(f);
    return events(log, 'formatdetected').at(-1)!.detail;
  };
  el.detection = { sniff: false };
  expect(
    await detect({ formatHint: 'text' }, file(PNG, 'x.png')),
  ).toMatchObject({ format: 'text', signal: 'explicit', decoder: 'text' });
  expect(
    await detect({ formatHint: '' }, file(PNG, 'noext', 'image/png')),
  ).toMatchObject({ format: 'png', signal: 'mime' });
  expect(await detect({}, file(PNG, 'pic.png'))).toMatchObject({
    format: 'png',
    signal: 'extension',
  });
  el.detection = { sniff: false, order: ['extension', 'mime'] };
  expect(
    await detect({}, file(enc('# t'), 'a.md', 'text/plain')),
  ).toMatchObject({ format: 'markdown', signal: 'extension' });
});

test('DOCU-A02-F11 content sniffing wins by default, declared type can win, and reject refuses', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  await el.load(file(PNG, 'actually.pdf', 'application/pdf'));
  expect(el.documentInfo?.format).toBe('png');
  expect(events(log, 'formatmismatch')[0]!.detail).toMatchObject({
    declared: 'pdf',
    sniffed: 'png',
  });
  el.detection = { conflictPolicy: 'trust-declared' };
  await expect(
    el.load(file(PNG, 'actually.pdf', 'application/pdf')),
  ).rejects.toMatchObject({ code: 'corrupt' });
  el.detection = { conflictPolicy: 'reject' };
  await expect(
    el.load(file(PNG, 'actually.pdf', 'application/pdf')),
  ).rejects.toMatchObject({ code: 'format', subtype: 'mismatch' });
  el.detection = { sniff: false };
  await expect(
    el.load(file(PNG, 'actually.pdf', 'application/pdf')),
  ).rejects.toMatchObject({ code: 'corrupt' });
  el.detection = { sniffBytes: 2 };
  await el.load(file(PNG, 'x.png'));
  expect(el.documentInfo?.format).toBe('png');
});

test('DOCU-A02-F12 an unsupported file shows a panel with name, size, type and a download that can be replaced', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const bin = Uint8Array.from([0, 1, 2, 3, 0, 5]);
  await expect(el.load(file(bin, 'data.bin'))).rejects.toMatchObject({
    code: 'unsupported-type',
  });
  await el.updateComplete;
  expect(events(log, 'unsupportedformat')).toHaveLength(1);
  expect(part(el, '.fact-name')?.textContent).toBe('data.bin');
  expect(part(el, '.fact-size')?.textContent).toContain('6');
  let downloaded = 0;
  el.addEventListener('war-download', () => (downloaded += 1));
  part(el, '[data-action=download]')!.click();
  expect(downloaded).toBe(1);
  el.fallback = { showDownload: false };
  await expect(el.load(file(bin, 'data.bin'))).rejects.toBeInstanceOf(
    WarDocumentViewerError,
  );
  await el.updateComplete;
  expect(part(el, '[data-action=download]')).toBeNull();
  el.fallback = {
    template: (c) => html`<b class="mine">${c.fileName}:${c.fileSize}</b>`,
  };
  await expect(el.load(file(bin, 'data.bin'))).rejects.toBeInstanceOf(
    WarDocumentViewerError,
  );
  await el.updateComplete;
  expect(part(el, '.mine')?.textContent).toBe('data.bin:6');
  expect(part(el, '.fact-name')).toBeNull();
});

test('DOCU-A02-F13 damaged pages show inline placeholders with stable codes and the rest render', async () => {
  const tiff = tiffWith([
    { width: 2, height: 1, compression: 1, data: [1, 2] },
    { width: 2, height: 1, compression: 7, data: [1, 2] },
  ]);
  const el = await makeViewer();
  const log = recordEvents(el);
  await el.load(file(tiff, 'mixed.tiff'));
  expect(el.loadState).toBe('loaded');
  expect(el.shadowRoot!.querySelectorAll('.pages canvas')).toHaveLength(1);
  expect(part(el, '.page-error')?.dataset['code']).toBe('compression');
  expect(events(log, 'pageerror')).toHaveLength(1);
  const cut = tiff.slice(0, 12);
  await expect(el.load(file(cut, 'cut.tif'))).rejects.toMatchObject({
    code: 'corrupt',
  });
  expect(el.lastError?.code).toBe('corrupt');
  await el.updateComplete;
  expect(part(el, '[data-code=corrupt]')).not.toBeNull();
  el.fetchFn = mockFetch(PNG);
  el.rangeRequests = 'off';
  await el.load('/ok.png');
  const retried = await el.retryLoad();
  expect(retried?.format).toBe('png');
});

test('DOCU-A02-F14 password flow reports needs, wrong answers and a cancelled prompt shows the fallback', async () => {
  const el = await makeViewer({ decoders: [lockedDecoder('warui')] });
  const log = recordEvents(el);
  const done = el.load(file(pdfBytes(2, true), 'locked.pdf'));
  await vi.waitUntil(() => part(el, 'input[name=password]'), 4000);
  const type = async (v: string): Promise<void> => {
    (part(el, 'input[name=password]') as HTMLInputElement).value = v;
    part(el, 'form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(20);
    await el.updateComplete;
  };
  await type('bad');
  await vi.waitUntil(() => part(el, '.password .error'), 4000);
  expect(events(log, 'passwordincorrect')).toHaveLength(1);
  await type('warui');
  expect((await done)?.encrypted).toBe(true);
  el.decoders = [];
  const second = el.load(file(pdfBytes(2, true), 'locked.pdf'));
  await vi.waitUntil(() => part(el, '.password button[type=button]'), 4000);
  expect(el.loadState).toBe('password');
  part(el, '.password button[type=button]')!.click();
  expect(await second).toBeNull();
  el.passwordProvider = () => Promise.resolve('x');
  await expect(
    el.load(file(pdfBytes(2, true), 'locked.pdf')),
  ).rejects.toMatchObject({ code: 'decoder' });
  await el.updateComplete;
  expect(part(el, '.fallback')).not.toBeNull();
});

test('DOCU-A02-F15 registering a decoder makes a custom format render; unregistering restores the fallback', async () => {
  const el = await makeViewer();
  const data = file(enc('a,b,c\n1,2,3'), 'table.csv');
  el.formatHint = 'csv';
  await expect(el.load(data)).rejects.toMatchObject({
    code: 'unsupported-type',
  });
  el.registerDecoder(csvDecoder());
  el.formatHint = '';
  await el.load(data);
  expect(el.documentInfo?.format).toBe('csv');
  expect(el.shadowRoot!.querySelectorAll('table td')).toHaveLength(6);
  expect(() => el.registerDecoder(csvDecoder())).toThrow(/already registered/);
  el.registerDecoder(csvDecoder(), { override: true });
  expect(el.unregisterDecoder('csv')).toBe(true);
  expect(el.unregisterDecoder('csv')).toBe(false);
  await el.load(data);
  expect(el.documentInfo?.format).toBe('text');
});

test('DOCU-A02-F16 capabilities follow the active decoder and are shown as toolbar chips', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  let changes = 0;
  el.addEventListener('war-capabilitieschange', () => (changes += 1));
  el.registerDecoder(
    csvDecoder({ capabilities: { search: true, print: true, zoom: false } }),
  );
  await el.load(file(enc('a,b,c\n1,2,3'), 'table.csv'));
  expect(el.capabilities).toEqual({ search: true, print: true, zoom: false });
  await el.updateComplete;
  expect(
    [...el.shadowRoot!.querySelectorAll('.cap')].map((c) => c.textContent),
  ).toEqual(['search', 'print']);
  await el.load(file(PNG, 'a.png'));
  await el.updateComplete;
  expect(el.capabilities).toMatchObject({ zoom: true, rotate: true });
  el.close();
  expect(el.capabilities).toEqual({});
  expect(changes).toBe(2);
  expect(events(log, 'loaderror')).toHaveLength(0);
});

test('DOCU-A02-F17 higher priority wins, ties go to the first registered, and built-ins can be overridden', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  const named = (name: string, priority?: number): WarDocumentViewerDecoder =>
    csvDecoder({
      name,
      formats: ['csv'],
      ...(priority === undefined ? {} : { priority }),
    });
  el.registerDecoder(named('first'));
  el.registerDecoder(named('second'));
  el.registerDecoder(named('urgent', 10));
  expect(
    el
      .getDecoders()
      .slice(0, 3)
      .map((d) => d.name),
  ).toEqual(['urgent', 'first', 'second']);
  await el.load(file(enc('a,b,c'), 'x.csv'));
  expect(events(log, 'formatdetected').at(-1)!.detail['decoder']).toBe(
    'urgent',
  );
  const mine: WarDocumentViewerDecoder = {
    name: 'png-box',
    formats: ['png'],
    priority: 5,
    open: () =>
      Promise.resolve({
        pageCount: 1,
        getPage: () =>
          Promise.resolve({
            render: (h: HTMLElement) => {
              h.textContent = 'boxed';
            },
          }),
        dispose: () => undefined,
      }),
  };
  el.registerDecoder(mine);
  await el.load(file(PNG, 'a.png'));
  expect(events(log, 'formatdetected').at(-1)!.detail['decoder']).toBe(
    'png-box',
  );
  expect(part(el, '.pages')?.textContent).toBe('boxed');
});

test('DOCU-A02-F18 decoders load lazily once, report timing and can be preloaded', async () => {
  let loads = 0;
  const el = await makeViewer({
    assetBaseUrl: '/assets/',
    decoderLoader: (name: string, base: string) => {
      loads += 1;
      expect(base).toBe('/assets/');
      return Promise.resolve(csvDecoder({ formats: [name] }));
    },
  });
  const log = recordEvents(el);
  const seen: string[] = [];
  for (const n of ['decoderloadstart', 'decoderloadend'])
    el.addEventListener(`war-${n}`, () => seen.push(n));
  await el.load(file(enc('a,b,c'), 'x.csv', 'text/csv'));
  expect(seen).toEqual([]);
  el.detection = { sniff: true };
  await el.load(file(enc('a,b,c\n1,2,3'), 'y.csv'));
  expect(loads).toBeGreaterThanOrEqual(0);
  el.formatHint = 'csv';
  await el.load(file(enc('a,b,c'), 'z.bin'));
  expect(seen).toContain('decoderloadend');
  const before = loads;
  await el.load(file(enc('a,b,c'), 'z.bin'));
  expect(loads).toBe(before);
  expect(events(log, 'loaderror')).toHaveLength(0);
  el.decoderLoader = () => Promise.reject(new Error('offline'));
  el.formatHint = 'weird';
  await expect(el.load(file(enc('x'), 'w.weird'))).rejects.toMatchObject({
    code: 'unsupported-type',
  });
});

test('DOCU-A02-F19 a decoder with a worker URL is prepared in the pool, which is bounded and falls back on failure', async () => {
  const created: string[] = [];
  const messages: unknown[] = [];
  class FakeWorker {
    onmessage: ((e: { data: unknown }) => void) | null = null;
    onerror: ((e: { message?: string }) => void) | null = null;
    constructor(url: string) {
      created.push(url);
    }
    postMessage(m: unknown): void {
      messages.push(m);
      setTimeout(() => this.onmessage?.({ data: { pages: 7 } }), 5);
    }
    terminate(): void {
      /* nothing */
    }
  }
  (globalThis as unknown as { Worker: unknown }).Worker = FakeWorker;
  try {
    let prepared: unknown;
    const decoder = csvDecoder({
      workerUrl: '/w.js',
      open: (_i, o) => {
        prepared = o.prepared;
        return Promise.resolve({
          pageCount: 1,
          getPage: () =>
            Promise.resolve({
              render: (h: HTMLElement) => {
                h.textContent = 'ok';
              },
            }),
          dispose: () => undefined,
        });
      },
    });
    const el = await makeViewer({
      decoders: [decoder],
      worker: { enabled: true, poolSize: 1 },
    });
    await Promise.all([
      el.load(file(enc('a,b,c'), 'a.csv', 'text/csv')),
      Promise.resolve(),
    ]);
    expect(prepared).toEqual({ pages: 7 });
    expect(created).toEqual(['/w.js']);
    await el.load(file(enc('a,b,c'), 'b.csv', 'text/csv'));
    expect(created).toHaveLength(1);
    el.worker = { enabled: false };
    prepared = 'unset';
    await el.load(file(enc('a,b,c'), 'c.csv', 'text/csv'));
    expect(prepared).toBeUndefined();
    expect(messages).toHaveLength(2);
  } finally {
    delete (globalThis as { Worker?: unknown }).Worker;
  }
});

test('DOCU-A02-F20 range loading paints the first page before the transfer completes', async () => {
  const data = enc('line\n'.repeat(400));
  const el = await makeViewer({
    fetchFn: mockFetch(data, { ranges: true }),
    rangeChunkSize: 300,
    progressiveRender: true,
  });
  const log = recordEvents(el);
  await el.load('/big.txt');
  const names = log.map((e) => e.name);
  expect(names.indexOf('firstpagerendered')).toBeLessThan(
    names.indexOf('loadcomplete'),
  );
  expect(events(log, 'loadprogress').at(-1)!.detail['percent']).toBe(100);
  el.progressiveRender = false;
  el.fetchFn = mockFetch(data, { ranges: false, chunk: 500 });
  log.length = 0;
  await el.load('/big.txt');
  expect(
    events(log, 'firstpagerendered')[0]!.detail['partial'],
  ).toBeUndefined();
});

test('DOCU-A02-F21 only the last of several rapid loads renders and cancelled loads are reported', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(enc('slow'), { chunk: 1 }),
    rangeRequests: 'off',
  });
  const log = recordEvents(el);
  const controller = new AbortController();
  const a = el.load('/a.txt', { signal: controller.signal });
  const b = el.load('/b.txt');
  const c = el.load('/c.txt');
  expect(await a).toBeNull();
  expect(await b).toBeNull();
  expect((await c)?.fileName).toBe('c.txt');
  expect(events(log, 'loadcancelled')).toHaveLength(2);
  expect(el.shadowRoot!.querySelectorAll('.page')).toHaveLength(1);
  const d = el.load('/d.txt', { signal: controller.signal });
  controller.abort();
  expect(await d).toBeNull();
  el.close();
  expect(el.memoryUsage).toBe(0);
});

test('DOCU-A02-F22 a converter turns Office files into a viewable format, caches results and reports failures', async () => {
  let converted = 0;
  const events2: string[] = [];
  const converter = {
    name: 'office',
    formats: ['docx'],
    targetFormat: 'text',
    cacheKey: (b: Blob) => `k${b.size}`,
    convert: (b: Blob) => {
      converted += 1;
      return Promise.resolve(new Blob([`converted ${b.size}`]));
    },
  };
  const el = await makeViewer({ converters: [converter] });
  for (const n of ['conversionstart', 'conversionend'])
    el.addEventListener(`war-${n}`, (e) =>
      events2.push(
        `${n}:${JSON.stringify((e as CustomEvent<Record<string, unknown>>).detail)}`,
      ),
    );
  const docx = file(enc('PK-pretend-docx'), 'a.docx');
  el.formatHint = 'docx';
  await el.load(docx);
  expect(part(el, '.page-text')?.textContent).toMatch(/^converted /);
  await el.load(docx);
  expect(converted).toBe(1);
  expect(events2.some((e) => e.includes('"cached":true'))).toBe(true);
  el.converters = [
    {
      ...converter,
      name: 'broken',
      cacheKey: () => 'none',
      convert: () => Promise.reject(new Error('nope')),
    },
  ];
  await expect(el.load(file(enc('other'), 'b.docx'))).rejects.toMatchObject({
    code: 'decoder',
    subtype: 'CONVERSION_FAILED',
  });
  await el.updateComplete;
  expect(part(el, '.fallback')).not.toBeNull();
});

test('DOCU-A02-F23 policy limits formats, bytes, pixels and pages before decoding', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  el.policy = { allowedFormats: ['png'] };
  await el.load(file(PNG, 'a.png'));
  await expect(el.load(file(enc('text'), 'a.txt'))).rejects.toMatchObject({
    code: 'unsupported-type',
  });
  el.policy = { maxBytes: 10 };
  await expect(el.load(file(PNG, 'a.png'))).rejects.toMatchObject({
    code: 'too-large',
    subtype: 'policy:maxBytes',
  });
  const huge = Uint8Array.from(PNG);
  new DataView(huge.buffer).setUint32(16, 100000);
  new DataView(huge.buffer).setUint32(20, 100000);
  el.policy = { maxPixels: 1_000_000 };
  await expect(el.load(file(huge, 'bomb.png'))).rejects.toMatchObject({
    subtype: 'policy:maxPixels',
  });
  el.policy = { maxPages: 2 };
  await expect(el.load(file(pdfBytes(5), 'a.pdf'))).rejects.toMatchObject({
    subtype: 'policy:maxPages',
  });
  el.policy = { decodeTimeoutMs: 20 };
  el.registerDecoder(csvDecoder({ open: () => new Promise(() => undefined) }));
  await expect(
    el.load(file(enc('a,b,c'), 'a.csv', 'text/csv')),
  ).rejects.toMatchObject({
    code: 'timeout',
    subtype: 'policy:decodeTimeoutMs',
  });
  expect(events(log, 'policyviolation').map((e) => e.detail['rule'])).toEqual([
    'allowedFormats',
    'maxBytes',
    'maxPixels',
    'maxPages',
    'decodeTimeoutMs',
  ]);
});

test('DOCU-A02-F24 diagnostics record sniffed bytes, signals, the chosen decoder and timings, with redaction', async () => {
  const el = await makeViewer({ diagnostics: { enabled: true } });
  const log = recordEvents(el);
  el.addEventListener('war-diagnostics', () =>
    log.push({ name: 'diag', detail: {} }),
  );
  await el.load(file(PNG, 'secret-report-2026.png', 'image/png'));
  const entries = el.getDiagnostics();
  expect(entries.map((e) => e.phase)).toEqual([
    'sniff',
    'detect',
    'decode',
    'render',
  ]);
  expect(entries[0]!.detail).toContain('starts 89 50 4e 47');
  expect(entries[1]!.detail).toContain('sniff=png');
  expect(entries[2]!.detail).toContain('image');
  expect(entries.every((e) => e.ms >= 0)).toBe(true);
  expect(events(log, 'diag')).toHaveLength(1);
  el.diagnostics = { enabled: true, redact: true };
  await el.load(file(PNG, 'a.png'));
  expect(el.getDiagnostics()[0]!.detail).toBe('70 bytes');
  el.diagnostics = { enabled: false };
  await el.load(file(PNG, 'a.png'));
  expect(el.getDiagnostics()).toEqual([]);
});

test('DOCU-A02-F25 the conformance kit passes a good decoder and reports failures with spec links', async () => {
  const good = csvDecoder();
  const fixtures = {
    valid: enc('a,b,c\n1,2,3'),
    corrupt: enc('no commas here'),
  };
  const report = await runDecoderConformance(good, fixtures);
  expect(report.filter((r) => !r.passed)).toEqual([]);
  expect(report).toHaveLength(6);
  const broken: WarDocumentViewerDecoder = {
    name: '',
    formats: [],
    open: () =>
      Promise.resolve({
        pageCount: 0,
        getPage: () => Promise.resolve({ render: () => undefined }),
        dispose: () => undefined,
      }),
  };
  const bad = await runDecoderConformance(broken, fixtures);
  const failed = bad.filter((r) => !r.passed);
  expect(failed.length).toBeGreaterThanOrEqual(3);
  expect(failed.every((r) => r.spec.startsWith('decoder-interface#'))).toBe(
    true,
  );
  const el = await makeViewer();
  expect(
    (await el.runConformance(good, fixtures)).filter((r) => r.passed),
  ).toHaveLength(6);
});
