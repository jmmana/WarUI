import { html } from 'lit';
import { afterEach, expect, test } from 'vitest';
import {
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
import { WarDocumentViewerError } from './viewer-types.js';

afterEach(() => document.body.replaceChildren());
const names = (log: { name: string }[]): string[] => log.map((e) => e.name);
const LONG = enc('hello viewer\n'.repeat(400));

test('DOCU-A01-F01 a URL source loads, replaces the document and fills documentInfo', async () => {
  const fetchFn = mockFetch(enc('first'));
  const el = await makeViewer({ fetchFn, rangeRequests: 'off' });
  const info = await el.load('/a.txt');
  expect(info).toMatchObject({
    format: 'text',
    fileName: 'a.txt',
    fileSize: 5,
    loadMode: 'full',
  });
  expect(el.loadState).toBe('loaded');
  expect(part(el, '.page-text')?.textContent).toBe('first');
  el.fetchFn = mockFetch(PNG);
  await el.load('/b.png');
  expect(el.documentInfo?.format).toBe('png');
  expect(part(el, '.page-image')).not.toBeNull();
  expect(part(el, '.page-text')).toBeNull();
  el.source = '/c.txt';
  el.fetchFn = mockFetch(enc('third'));
  await el.updateComplete;
  await settle(20);
  expect(part(el, '.page-text')?.textContent).toBe('third');
});

test('DOCU-A01-F02 loading state shows an indicator that goes away on completion', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 100 }),
    rangeRequests: 'off',
  });
  const log = recordEvents(el);
  const done = el.load('/a.txt');
  await el.updateComplete;
  expect(el.loadState).toBe('loading');
  expect(part(el, '.loading')).not.toBeNull();
  await done;
  await el.updateComplete;
  expect(el.loadState).toBe('loaded');
  expect(part(el, '.loading')).toBeNull();
  expect(
    log
      .filter((e) => e.name === 'loadstatechange')
      .map((e) => e.detail['state']),
  ).toEqual(['loading', 'loaded']);
  el.showLoadingIndicator = false;
  el.fetchFn = mockFetch(enc('x'), { chunk: 1 });
  const p = el.load('/b.txt');
  await el.updateComplete;
  expect(part(el, '.loading')).toBeNull();
  await p;
  el.showLoadingIndicator = true;
  el.loadingTemplate = (c) => html`<b class="skeleton">${c.state}</b>`;
  const q = el.load('/c.txt');
  await el.updateComplete;
  expect(part(el, '.skeleton')?.textContent).toBe('loading');
  await q;
});

test('DOCU-A01-F03 progress is determinate with Content-Length and indeterminate without', async () => {
  const withLen = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 1000 }),
    rangeRequests: 'off',
  });
  const log = recordEvents(withLen);
  await withLen.load('/a.txt');
  const pct = log
    .filter((e) => e.name === 'loadprogress')
    .map((e) => e.detail['percent'] as number);
  expect(pct.length).toBeGreaterThan(2);
  expect([...pct].sort((a, b) => a - b)).toEqual(pct);
  expect(pct.at(-1)).toBe(100);
  const noLen = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 1000, contentLength: false }),
    rangeRequests: 'off',
  });
  const log2 = recordEvents(noLen);
  await noLen.load('/b.txt');
  const last = log2.filter((e) => e.name === 'loadprogress').at(-1)!.detail;
  expect(last['percent']).toBeNull();
  expect(last['loaded']).toBe(LONG.length);
  noLen.progressStyle = 'text';
  expect(noLen.loadProgress.total).toBeNull();
});

test('DOCU-A01-F04 each failure becomes a typed error with a message and retry', async () => {
  const cases: [string, Record<string, unknown>, string][] = [
    ['404', { fetchFn: mockFetch(PNG, { status: 404 }) }, 'http'],
    ['500', { fetchFn: mockFetch(PNG, { status: 500 }) }, 'http'],
    [
      'offline',
      { fetchFn: () => Promise.reject(new TypeError('Failed to fetch')) },
      'network',
    ],
    [
      'cors',
      {
        fetchFn: () => Promise.reject(new TypeError('blocked by CORS policy')),
      },
      'cors',
    ],
    [
      'non-document',
      { fetchFn: mockFetch(new Uint8Array([0, 1, 2, 3, 0, 0])) },
      'unsupported-type',
    ],
  ];
  for (const [, props, code] of cases) {
    const el = await makeViewer({ rangeRequests: 'off', ...props });
    await expect(el.load('/x')).rejects.toBeInstanceOf(WarDocumentViewerError);
    expect(el.lastError?.code).toBe(code);
    await el.updateComplete;
    expect(part(el, '[role=alert]')).not.toBeNull();
    expect(part(el, '.error-code')?.dataset['code']).toBe(code);
  }
  const el = await makeViewer({
    rangeRequests: 'off',
    fetchFn: mockFetch(enc('ok')),
  });
  el.errorMessages = { http: 'Nope.' };
  el.fetchFn = mockFetch(enc('ok'), { status: 404 });
  await el.load('/x').catch(() => undefined);
  await el.updateComplete;
  expect(part(el, '[role=alert] p')?.textContent).toBe('Nope.');
  el.fetchFn = mockFetch(enc('ok'));
  part(el, '[data-action=retry]')!.click();
  await settle(20);
  expect(el.loadState).toBe('loaded');
  const trunc = await makeViewer({
    fetchFn: mockFetch(pdfBytes(0)),
    rangeRequests: 'off',
  });
  await expect(trunc.load('/t.pdf')).rejects.toMatchObject({ code: 'corrupt' });
});

test('DOCU-A01-F05 ArrayBuffer and Uint8Array sources need no network and can be transferred', async () => {
  const fetchFn = mockFetch(enc('unused'));
  const el = await makeViewer({ fetchFn });
  const buf = enc('from memory').buffer.slice(0) as ArrayBuffer;
  await el.load(buf);
  expect(part(el, '.page-text')?.textContent).toBe('from memory');
  expect(el.documentInfo?.loadMode).toBe('memory');
  const big = new Uint8Array(PNG.length + 8);
  big.set(PNG, 4);
  await el.load(big.subarray(4, 4 + PNG.length));
  expect(el.documentInfo?.format).toBe('png');
  expect(fetchFn.calls).toHaveLength(0);
  const detach = enc('detached').buffer.slice(0) as ArrayBuffer;
  el.transferBuffer = true;
  await el.load(detach);
  expect(detach.byteLength).toBe(0);
  const keep = enc('kept').buffer.slice(0) as ArrayBuffer;
  el.transferBuffer = false;
  await el.load(keep);
  expect(keep.byteLength).toBe(4);
  expect(el.memoryUsage).toBe(4);
});

test('DOCU-A01-F06 Blob and File sources use the file name and sniff the content', async () => {
  const el = await makeViewer();
  await el.load(new File([PNG], 'logo.png', { type: 'image/png' }));
  expect(el.documentInfo).toMatchObject({
    fileName: 'logo.png',
    format: 'png',
  });
  await el.updateComplete;
  expect(part(el, '.title')?.textContent).toBe('logo.png');
  await el.load(new Blob([PNG], { type: '' }));
  await el.updateComplete;
  expect(part(el, '.title')?.textContent).toBe('Untitled');
  await el.load(new Blob([PNG], { type: 'text/plain' }));
  expect(el.documentInfo?.format).toBe('png');
});

test('DOCU-A01-F07 base64, base64url and data URIs decode; bad input is a typed error', async () => {
  const el = await makeViewer();
  const b64 = btoa('plain words');
  el.fetchFn = mockFetch(enc('as url'));
  el.rangeRequests = 'off';
  await el.load(b64);
  expect(part(el, '.page-text')?.textContent).toBe('as url');
  el.sourceEncoding = 'base64';
  await el.load(b64);
  expect(part(el, '.page-text')?.textContent).toBe('plain words');
  await el.load(b64.replace(/(.{4})/g, '$1\n  '));
  expect(el.loadState).toBe('loaded');
  const url = btoa('a>>>?b???')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  el.sourceEncoding = 'base64url';
  await el.load(url);
  expect(part(el, '.page-text')?.textContent).toBe('a>>>?b???');
  el.sourceEncoding = 'auto';
  await el.load(`data:text/plain;base64,${b64}`);
  expect(part(el, '.page-text')?.textContent).toBe('plain words');
  el.sourceEncoding = 'base64';
  await expect(
    el.load(`${b64.slice(0, 3)}!${b64.slice(4)}`),
  ).rejects.toMatchObject({ code: 'format' });
  expect(el.loadState).toBe('error');
});

test('DOCU-A01-F08 the file picker opens files and rejects oversized or disallowed ones', async () => {
  const el = await makeViewer({
    showOpenButton: true,
    acceptedTypes: ['png', 'text'],
    maxFileSize: 100,
  });
  const log = recordEvents(el);
  const input = part(el, 'input[type=file]') as HTMLInputElement;
  expect(input.accept).toBe('.png,.txt');
  let clicked = 0;
  input.addEventListener('click', () => (clicked += 1));
  part(el, '[data-action=open]')!.click();
  expect(clicked).toBe(1);
  const pick = async (file: File): Promise<void> => {
    Object.defineProperty(input, 'files', {
      value: [file],
      configurable: true,
    });
    input.dispatchEvent(new Event('change'));
    await settle(20);
  };
  await pick(new File(['abc'], 'a.txt', { type: 'text/plain' }));
  expect(el.loadState).toBe('loaded');
  await pick(new File(['x'.repeat(200)], 'big.txt', { type: 'text/plain' }));
  expect(el.lastError?.code).toBe('too-large');
  expect(el.documentInfo?.fileName).toBe('a.txt');
  await pick(new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' }));
  expect(el.lastError?.code).toBe('unsupported-type');
  expect(names(log).filter((n) => n === 'fileopen')).toHaveLength(3);
  el.openFilePicker();
  expect(clicked).toBe(2);
});

test('DOCU-A01-F09 drag and drop shows an overlay, opens files and rejects other drops', async () => {
  const el = await makeViewer({ allowDrop: true, acceptedTypes: ['text'] });
  const viewer = part(el, '.viewer')!;
  const drag = (type: string, files?: File[]): void => {
    const event = new Event(type, {
      bubbles: true,
      cancelable: true,
    }) as Event & { dataTransfer?: unknown };
    event.dataTransfer = { files };
    viewer.dispatchEvent(event);
  };
  drag('dragenter');
  await el.updateComplete;
  expect(part(el, '.drop')).not.toBeNull();
  drag('drop', [new File(['dropped'], 'd.txt', { type: 'text/plain' })]);
  await settle(20);
  expect(part(el, '.drop')).toBeNull();
  expect(part(el, '.page-text')?.textContent).toBe('dropped');
  drag('drop', []);
  await el.updateComplete;
  expect(part(el, '.rejection')).not.toBeNull();
  drag('drop', [new File(['x'], 'p.png', { type: 'image/png' })]);
  expect(el.lastError?.code).toBe('unsupported-type');
  el.allowDrop = false;
  drag('dragenter');
  await el.updateComplete;
  expect(part(el, '.drop')).toBeNull();
  el.allowDrop = true;
  el.dropOverlayTemplate = () => html`<b class="mine">Here</b>`;
  drag('dragenter');
  await el.updateComplete;
  expect(part(el, '.mine')).not.toBeNull();
});

test('DOCU-A01-F10 lifecycle events carry a loadId and load() is a promise', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 2000 }),
    rangeRequests: 'off',
  });
  const log = recordEvents(el);
  const info = await el.load('/a.txt');
  expect(info?.pageCount).toBe(1);
  const order = names(log).filter((n) => n !== 'loadstatechange');
  expect(order[0]).toBe('loadstart');
  expect(order.at(-1)).toBe('loadcomplete');
  expect(order.includes('loadprogress')).toBe(true);
  expect(new Set(log.map((e) => e.detail['loadId'])).size).toBe(1);
  const first = el.load('/b.txt');
  const second = el.load('/c.txt');
  expect(await first).toBeNull();
  expect((await second)?.fileName).toBe('c.txt');
  const cancelled = log.filter((e) => e.name === 'loadcancelled');
  expect(cancelled).toHaveLength(1);
  expect(cancelled[0]!.detail['reason']).toBe('superseded');
  expect(el.loadId).toBe(3);
});

test('DOCU-A01-F11 cancelLoad and an external AbortSignal stop the transfer', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 10, stallAt: 100 }),
    rangeRequests: 'off',
    showCancelButton: true,
  });
  const log = recordEvents(el);
  void el.load('/a.txt');
  await settle(10);
  await el.updateComplete;
  part(el, '[data-action=cancel]')!.click();
  await el.updateComplete;
  expect(el.loadState).toBe('idle');
  expect(names(log)).toContain('loadcancelled');
  expect(part(el, '.empty')).not.toBeNull();
  const controller = new AbortController();
  el.signal = controller.signal;
  const pending = el.load('/b.txt');
  await settle(10);
  controller.abort();
  expect(await pending).toBeNull();
  expect(el.loadState).toBe('idle');
  el.signal = null;
  el.keepPreviousOnCancel = true;
  el.fetchFn = mockFetch(enc('kept'));
  await el.load('/k.txt');
  el.fetchFn = mockFetch(LONG, { chunk: 10, stallAt: 100 });
  void el.load('/slow.txt');
  await settle(10);
  el.cancelLoad();
  expect(el.loadState).toBe('loaded');
  expect(el.documentInfo?.fileName).toBe('k.txt');
});

test('DOCU-A01-F12 request headers are sent and a 401 is a typed http error', async () => {
  const guarded =
    (token: string) =>
    (_u: string, init: RequestInit): Promise<Response> =>
      Promise.resolve(
        new Headers(init.headers).get('authorization') === `Bearer ${token}`
          ? new Response('secret')
          : new Response('no', { status: 401 }),
      );
  const el = await makeViewer({
    fetchFn: guarded('demo-token'),
    rangeRequests: 'off',
    requestHeaders: { Authorization: 'Bearer demo-token', 'X-Trace': '1' },
  });
  await el.load('/s.txt');
  expect(el.loadState).toBe('loaded');
  el.requestHeaders = { Authorization: 'Bearer wrong' };
  await expect(el.load('/s.txt')).rejects.toMatchObject({
    code: 'http',
    status: 401,
  });
  const seen = mockFetch(enc('x'));
  el.fetchFn = seen;
  el.requestHeaders = { 'X-Trace': 'abc' };
  await el.load('/s.txt');
  expect(
    new Headers(seen.calls[0]!.init.headers as Record<string, string>).get(
      'x-trace',
    ),
  ).toBe('abc');
});

test('DOCU-A01-F13 credentials, mode and referrer policy reach the request; CORS failures are typed', async () => {
  const seen = mockFetch(enc('x'));
  const el = await makeViewer({
    fetchFn: seen,
    rangeRequests: 'off',
    withCredentials: 'include',
    requestMode: 'cors',
    referrerPolicy: 'no-referrer',
  });
  await el.load('https://cdn.example/a.txt');
  expect(seen.calls[0]!.init).toMatchObject({
    credentials: 'include',
    mode: 'cors',
    referrerPolicy: 'no-referrer',
  });
  el.withCredentials = 'omit';
  el.requestMode = '';
  await el.load('https://cdn.example/a.txt');
  expect(seen.calls[1]!.init.credentials).toBe('omit');
  expect(seen.calls[1]!.init.mode).toBeUndefined();
  el.fetchFn = () =>
    Promise.reject(new TypeError('Cross-Origin Request Blocked'));
  await expect(el.load('https://other.example/a.txt')).rejects.toMatchObject({
    code: 'cors',
  });
});

test('DOCU-A01-F14 a custom fetchFn replaces fetch and its failures keep their cause', async () => {
  const calls: string[] = [];
  const el = await makeViewer({
    rangeRequests: 'off',
    fetchFn: (url: string, init: RequestInit) => {
      calls.push(`${url}|${init.signal ? 'signal' : 'none'}`);
      return Promise.resolve(new Response(enc('custom') as BodyInit));
    },
  });
  await el.load('/doc.txt');
  expect(calls).toEqual(['/doc.txt|signal']);
  expect(part(el, '.page-text')?.textContent).toBe('custom');
  const boom = new Error('boom');
  el.fetchFn = () => Promise.reject(boom);
  const error = await el
    .load('/doc.txt')
    .catch((e: WarDocumentViewerError) => e);
  expect(error).toMatchObject({ code: 'network' });
  expect((error as WarDocumentViewerError).cause).toBe(boom);
});

test('DOCU-A01-F15 a 401 triggers onAuthChallenge once and continues without an error', async () => {
  let token = 'old';
  const fetchFn = (_u: string, init: RequestInit): Promise<Response> =>
    Promise.resolve(
      new Headers(init.headers).get('authorization') === `Bearer ${token}`
        ? new Response('private')
        : new Response('', { status: 401 }),
    );
  let challenges = 0;
  const el = await makeViewer({
    fetchFn,
    rangeRequests: 'off',
    requestHeaders: { Authorization: 'Bearer stale' },
    onAuthChallenge: () => {
      challenges += 1;
      token = 'fresh';
      return Promise.resolve('fresh');
    },
  });
  await el.load('/p.txt');
  expect(challenges).toBe(1);
  expect(el.loadState).toBe('loaded');
  el.onAuthChallenge = () => Promise.reject(new Error('no'));
  el.requestHeaders = { Authorization: 'Bearer stale' };
  await expect(el.load('/p.txt')).rejects.toMatchObject({
    code: 'http',
    status: 401,
  });
  el.onAuthChallenge = () => Promise.resolve({ Authorization: 'Bearer fresh' });
  await el.load('/p.txt');
  expect(el.loadState).toBe('loaded');
});

test('DOCU-A01-F16 retry backs off, skips 404 and honours Retry-After', async () => {
  const flaky = mockFetch(enc('ok'), { failFirst: 2, failStatus: 503 });
  const el = await makeViewer({
    fetchFn: flaky,
    rangeRequests: 'off',
    retry: { attempts: 3, baseDelay: 5, maxDelay: 50 },
  });
  const log = recordEvents(el);
  await el.load('/a.txt');
  const retries = log.filter((e) => e.name === 'loadretry');
  expect(retries.map((e) => [e.detail['attempt'], e.detail['delay']])).toEqual([
    [1, 5],
    [2, 10],
  ]);
  expect(flaky.calls).toHaveLength(3);
  const gone = mockFetch(enc('x'), { status: 404 });
  el.fetchFn = gone;
  await expect(el.load('/a.txt')).rejects.toMatchObject({ status: 404 });
  expect(gone.calls).toHaveLength(1);
  const limited = mockFetch(enc('ok'), {
    failFirst: 1,
    failStatus: 429,
    failHeaders: { 'retry-after': '1' },
  });
  el.fetchFn = limited;
  el.retry = { attempts: 1, baseDelay: 1, maxDelay: 5 };
  log.length = 0;
  await el.load('/a.txt');
  expect(log.find((e) => e.name === 'loadretry')?.detail['delay']).toBe(1000);
  el.fetchFn = mockFetch(enc('x'), { status: 503 });
  el.retry = { attempts: 2, baseDelay: 1, maxDelay: 2, retryOn: () => false };
  await expect(el.load('/a.txt')).rejects.toMatchObject({ status: 503 });
}, 10_000);

test('DOCU-A01-F17 total and stall timeouts give a timeout error with a subtype', async () => {
  const hang = (): Promise<Response> => new Promise(() => undefined);
  const el = await makeViewer({
    fetchFn: hang,
    rangeRequests: 'off',
    timeout: 30,
  });
  await expect(el.load('/a.txt')).rejects.toMatchObject({
    code: 'timeout',
    subtype: 'total',
  });
  el.timeout = 0;
  el.stallTimeout = 40;
  el.fetchFn = mockFetch(LONG, { chunk: 100, stallAt: 300 });
  await expect(el.load('/a.txt')).rejects.toMatchObject({
    code: 'timeout',
    subtype: 'stall',
  });
  el.fetchFn = mockFetch(enc('steady'), { chunk: 2 });
  await el.load('/a.txt');
  expect(el.loadState).toBe('loaded');
});

test('DOCU-A01-F18 range requests load chunks, fall back without server support and can be required', async () => {
  const data = enc('abcdefghij'.repeat(100));
  const ranged = mockFetch(data, { ranges: true });
  const el = await makeViewer({ fetchFn: ranged, rangeChunkSize: 300 });
  await el.load('/r.txt');
  expect(el.documentInfo?.loadMode).toBe('range');
  expect(el.documentInfo?.fileSize).toBe(1000);
  expect(ranged.calls).toHaveLength(4);
  expect(part(el, '.page-text')?.textContent).toBe(
    new TextDecoder().decode(data),
  );
  const plain = mockFetch(data, { ranges: false });
  el.fetchFn = plain;
  await el.load('/r.txt');
  expect(el.documentInfo?.loadMode).toBe('full');
  const off = mockFetch(data, { ranges: true });
  el.fetchFn = off;
  el.rangeRequests = 'off';
  await el.load('/r.txt');
  expect(off.calls).toHaveLength(1);
  expect(
    new Headers(off.calls[0]!.init.headers as Record<string, string>).get(
      'range',
    ),
  ).toBeNull();
  el.rangeRequests = 'on';
  el.rangeFallback = 'error';
  el.fetchFn = plain;
  await expect(el.load('/r.txt')).rejects.toMatchObject({ code: 'http' });
});

test('DOCU-A01-F19 chunked loading reports every chunk and respects the concurrency limit', async () => {
  const data = enc('z'.repeat(1000));
  let inflight = 0;
  let peak = 0;
  const base = mockFetch(data, { ranges: true });
  const fetchFn = async (u: string, i: RequestInit): Promise<Response> => {
    inflight += 1;
    peak = Math.max(peak, inflight);
    await settle(5);
    const r = await base(u, i);
    inflight -= 1;
    return r;
  };
  const el = await makeViewer({
    fetchFn,
    rangeChunkSize: 100,
    maxConcurrentRequests: 2,
  });
  const log = recordEvents(el);
  await el.load('/c.txt');
  const loaded = log.filter(
    (e) => e.name === 'chunkloaded' && e.detail['state'] === 'loaded',
  );
  expect(new Set(loaded.map((e) => e.detail['index'])).size).toBe(10);
  expect(log.find((e) => e.name === 'chunkloaded')?.detail['count']).toBe(10);
  expect(peak).toBeLessThanOrEqual(2);
  expect(peak).toBeGreaterThan(1);
  expect(el.loadProgress.percent).toBe(100);
});

test('DOCU-A01-F20 progressive rendering paints the first page before the download ends', async () => {
  const el = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 500 }),
    rangeRequests: 'off',
    progressiveRender: true,
  });
  const log = recordEvents(el);
  await el.load('/a.txt');
  const order = names(log);
  expect(order.indexOf('firstpagerendered')).toBeLessThan(
    order.indexOf('loadcomplete'),
  );
  expect(
    log.find((e) => e.name === 'firstpagerendered')?.detail['partial'],
  ).toBe(true);
  expect(order.filter((n) => n === 'firstpagerendered')).toHaveLength(1);
  const off = await makeViewer({
    fetchFn: mockFetch(LONG, { chunk: 500 }),
    rangeRequests: 'off',
  });
  const log2 = recordEvents(off);
  await off.load('/a.txt');
  expect(
    log2.find((e) => e.name === 'firstpagerendered')?.detail['partial'],
  ).toBeUndefined();
  expect(names(log2).indexOf('firstpagerendered')).toBeGreaterThan(
    names(log2).indexOf('loadprogress'),
  );
});

test('DOCU-A01-F21 a ReadableStream source reports progress, errors and cancels', async () => {
  const make = (error = false): ReadableStream<Uint8Array> => {
    let n = 0;
    return new ReadableStream({
      async pull(c) {
        await settle(2);
        if (error && n === 2) return c.error(new Error('broken'));
        if (n === 4) return c.close();
        c.enqueue(enc(`part${n}`));
        n += 1;
      },
    });
  };
  const el = await makeViewer({ streamLength: 20 });
  const log = recordEvents(el);
  await el.load(make());
  expect(part(el, '.page-text')?.textContent).toBe('part0part1part2part3');
  expect(el.documentInfo?.loadMode).toBe('stream');
  expect(
    log.filter((e) => e.name === 'loadprogress').at(-1)?.detail['percent'],
  ).toBe(100);
  el.streamLength = null;
  await expect(el.load(make(true))).rejects.toMatchObject({ code: 'network' });
  let cancelled = false;
  const endless = new ReadableStream<Uint8Array>({
    pull: (c) => settle(5).then(() => c.enqueue(enc('x'))),
    cancel: () => {
      cancelled = true;
    },
  });
  const p = el.load(endless);
  await settle(20);
  el.cancelLoad();
  expect(await p).toBeNull();
  await settle(10);
  expect(cancelled).toBe(true);
});

test('DOCU-A01-F22 an encrypted document asks for a password, counts wrong tries and gives up', async () => {
  const el = await makeViewer({
    decoders: [lockedDecoder('warui')],
    maxPasswordAttempts: 3,
  });
  const log = recordEvents(el);
  const done = el.load(pdfBytes(2, true));
  await settle(20);
  await el.updateComplete;
  expect(el.loadState).toBe('password');
  expect(part(el, '[role=dialog]')).not.toBeNull();
  const type = async (value: string): Promise<void> => {
    (part(el, 'input[name=password]') as HTMLInputElement).value = value;
    part(el, 'form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await settle(20);
    await el.updateComplete;
  };
  await type('nope');
  expect(
    part(el, '.password .error')?.textContent?.replace(/\s+/g, ' '),
  ).toContain('Incorrect password (attempt 1 of 3)');
  await type('warui');
  expect((await done)?.encrypted).toBe(true);
  expect(
    log
      .filter((e) => e.name === 'passwordrequired')
      .map((e) => e.detail['reason']),
  ).toEqual(['need', 'incorrect']);
  const limited = await makeViewer({
    decoders: [lockedDecoder('warui')],
    maxPasswordAttempts: 1,
  });
  const failing = limited
    .load(pdfBytes(1, true))
    .catch((e: WarDocumentViewerError) => e);
  await settle(20);
  (part(limited, 'input[name=password]') as HTMLInputElement).value = 'bad';
  part(limited, 'form')!.dispatchEvent(
    new Event('submit', { cancelable: true }),
  );
  expect(await failing).toMatchObject({
    code: 'password',
    subtype: 'attempts',
  });
  const builtin = await makeViewer();
  const b = builtin.load(pdfBytes(1, true));
  await settle(20);
  part(builtin, '.password button[type=button]')!.click();
  expect(await b).toBeNull();
  expect(builtin.loadState).toBe('idle');
});

test('DOCU-A01-F23 a passwordProvider is called with attempt and reason and suppresses the prompt', async () => {
  const requests: unknown[] = [];
  const answers = ['wrong', 'warui'];
  const el = await makeViewer({
    decoders: [lockedDecoder('warui')],
    passwordProvider: (r: unknown) => {
      requests.push(r);
      return Promise.resolve(answers.shift()!);
    },
  });
  await el.load(pdfBytes(2, true));
  expect(requests).toEqual([
    { attempt: 1, reason: 'need' },
    { attempt: 2, reason: 'incorrect' },
  ]);
  expect(part(el, '[role=dialog]')).toBeNull();
  el.passwordProvider = () => Promise.reject(new Error('cancel'));
  expect(await el.load(pdfBytes(2, true))).toBeNull();
  expect(el.loadState).toBe('idle');
  el.passwordProvider = async () => {
    await settle(30);
    return 'warui';
  };
  await el.load(pdfBytes(2, true));
  expect(el.loadState).toBe('loaded');
});

test('DOCU-A01-F24 format is detected from signatures; accepted types, limits and hints apply', async () => {
  const el = await makeViewer({ rangeRequests: 'off' });
  await el.load(new File([PNG], 'renamed.pdf', { type: 'application/pdf' }));
  expect(el.documentInfo?.format).toBe('png');
  await expect(
    el.load(new File([new Uint8Array([0, 0, 1, 2, 0])], 'x.pdf')),
  ).rejects.toMatchObject({ code: 'unsupported-type' });
  el.acceptedTypes = ['application/pdf'];
  await expect(el.load(PNG)).rejects.toMatchObject({
    code: 'unsupported-type',
  });
  el.acceptedTypes = ['image/*'];
  await el.load(PNG);
  expect(el.documentInfo?.mimeType).toBe('image/png');
  el.acceptedTypes = [];
  el.formatHint = 'text';
  await el.load(PNG);
  expect(el.documentInfo?.format).toBe('text');
  el.formatHint = '';
  el.maxFileSize = 10;
  const big = mockFetch(enc('x'.repeat(100)));
  el.fetchFn = big;
  await expect(el.load('/big.txt')).rejects.toMatchObject({
    code: 'too-large',
  });
  expect(big.calls).toHaveLength(1);
  await expect(el.load(enc('y'.repeat(20)))).rejects.toMatchObject({
    code: 'too-large',
  });
});

test('DOCU-A01-F25 close and destroy release the document and the estimate drops', async () => {
  const el = await makeViewer();
  const log = recordEvents(el);
  for (let i = 0; i < 50; i += 1) await el.load(enc(`doc ${i}`));
  expect(el.memoryUsage).toBe(6);
  el.close();
  await el.updateComplete;
  expect(el.loadState).toBe('idle');
  expect(el.memoryUsage).toBe(0);
  expect(el.documentInfo).toBeNull();
  expect(part(el, '.page-text')).toBeNull();
  expect(part(el, '.empty')).not.toBeNull();
  expect(names(log)).toContain('documentclosed');
  await el.load(enc('again'));
  el.destroy();
  expect(el.memoryUsage).toBe(0);
  expect(await el.load(enc('late'))).toBeNull();
  expect(el.loadState).toBe('idle');
});
