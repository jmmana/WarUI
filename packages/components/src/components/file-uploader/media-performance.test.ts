import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import { processFile, readMetadata, stripMetadata } from './processing.js';
import { connectField, onUploader } from './adapters.js';
import {
  adaptUploader,
  dropFiles,
  faultTransport,
  makeFile,
  makePng,
  mockMediaDevices,
  unnamedControls,
} from './testing.js';

async function create(props: Partial<WarFileUploader> = {}) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = <T extends Element = HTMLElement>(el: WarFileUploader, s: string) =>
  el.shadowRoot!.querySelector<T & HTMLElement>(s)!;
const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const first = (el: WarFileUploader) => el.items[0]!;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** JPEG with an EXIF block holding a camera make and a GPS pointer. */
function exifJpeg(): File {
  const tiff = [
    ...[0x49, 0x49, 42, 0, 8, 0, 0, 0, 2, 0],
    ...[0x0f, 0x01, 2, 0, 4, 0, 0, 0, 65, 99, 109, 0],
    ...[0x25, 0x88, 4, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  ];
  const body = [69, 120, 105, 102, 0, 0, ...tiff];
  return new File(
    [
      new Uint8Array([
        0xff,
        0xd8,
        0xff,
        0xe1,
        0,
        body.length + 2,
        ...body,
        0xff,
        0xda,
        0,
        2,
        0xff,
        0xd9,
      ]),
    ],
    'a.jpg',
    { type: 'image/jpeg' },
  );
}

const png = () => Promise.resolve(new Blob(['small'], { type: 'image/webp' }));

describe('previews and processing (A05)', () => {
  it('F01 F02 thumbnails and type icons, URLs freed on removal', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const el = await create({ previews: true });
    el.addFiles([makePng(), makeFile('a.zip')]);
    await el.updateComplete;
    expect(q(el, '[part="thumbnail"]').getAttribute('src')).toMatch(/^blob:/);
    expect(q(el, '[part="icon"]').textContent).toContain('ZIP');
    el.removeItem(first(el).id);
    await el.updateComplete;
    expect(revoke).toHaveBeenCalled();
    expect(el.getDiagnostics().objectUrls).toBe(0);
  });
  it('F03 F04 F05 viewer shows text, pdf, video, audio and steps', async () => {
    const el = await create({ previews: true });
    el.addFiles([
      new File(['hello'], 'a.txt', { type: 'text/plain' }),
      makeFile('b.pdf', 10, 'application/pdf'),
      makeFile('c.mp4', 10, 'video/mp4'),
      makeFile('d.mp3', 10, 'audio/mpeg'),
    ]);
    await el.preview(first(el).id);
    await wait();
    expect(q(el, 'dialog pre').textContent).toBe('hello');
    for (const tag of ['iframe', 'video', 'audio']) {
      q(el, '[data-action="next"]').click();
      await wait();
      expect(q(el, `dialog ${tag}`)).not.toBeNull();
    }
  });
  it('F06 F09 resize and conversion replace the file before upload', async () => {
    const seen: unknown[] = [];
    const el = await create({
      processing: { maxWidth: 10, type: 'image/webp' },
      imageRenderer: (_blob, ops) => {
        seen.push(ops);
        return png();
      },
    });
    el.addFiles([makePng('p.png')]);
    await el.whenIdle();
    expect(seen).toHaveLength(1);
    expect(first(el).name).toBe('p.webp');
    expect(first(el).size).toBe(5);
  });
  it('F07 F08 editor sends crop, rotation and filters', async () => {
    const ops: Record<string, unknown>[] = [];
    const el = await create({
      editable: true,
      imageRenderer: (_b, o) => {
        ops.push(o as Record<string, unknown>);
        return png();
      },
    });
    el.addFiles([makePng()]);
    el.edit(first(el).id);
    await wait();
    q(el, '[data-action="rotate-right"]').click();
    await el.updateComplete;
    for (const [key, value] of [
      ['left', '10'],
      ['brightness', '150'],
    ]) {
      const input = q<HTMLInputElement>(el, `[data-edit="${key!}"]`);
      input.value = value!;
      input.dispatchEvent(new Event('input'));
      await el.updateComplete;
    }
    q(el, '[data-action="apply"]').click();
    await wait();
    expect(ops[0]).toMatchObject({
      rotate: 90,
      brightness: 150,
      crop: { x: 0.1, width: 0.9 },
    });
    expect(first(el).size).toBe(5);
  });
  it('F10 gzips text files', async () => {
    const out = await processFile(
      new File(['a'.repeat(5000)], 'a.csv', { type: 'text/csv' }),
      { gzip: true },
    );
    expect(out.name).toBe('a.csv.gz');
    expect(out.size).toBeLessThan(200);
  });
  it('F11 reads and removes metadata', async () => {
    const meta = await readMetadata(exifJpeg());
    expect(meta).toMatchObject({ make: 'Acm', gps: true, blocks: ['EXIF'] });
    const clean = await stripMetadata(exifJpeg());
    expect((await readMetadata(clean)).blocks).toEqual([]);
    expect(clean.size).toBeLessThan(exifJpeg().size);
  });
  it('F12 draws in a worker', async () => {
    const posted: unknown[] = [];
    vi.stubGlobal('OffscreenCanvas', class {});
    vi.stubGlobal(
      'Worker',
      class {
        onmessage?: (e: unknown) => void;
        postMessage(data: unknown) {
          posted.push(data);
          this.onmessage?.({ data: { blob: new Blob(['w']) } });
        }
        terminate() {}
      },
    );
    const out = await processFile(makePng(), { worker: true, maxWidth: 1 });
    expect(posted).toHaveLength(1);
    expect(out.size).toBe(1);
  });
});

const fakeStream = () => {
  const stop = vi.fn();
  const stream = {
    getTracks: () => [{ stop, addEventListener() {} }],
  } as unknown as MediaStream;
  return { stop, stream };
};

describe('capture (A01-F06, F07) and dialogs (A07-F09)', () => {
  it('records from a device, offers retake, adds the clip, stops tracks', async () => {
    class Recorder {
      state = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable?: (e: unknown) => void;
      onstop?: () => void;
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['abc']) });
        this.onstop?.();
      }
    }
    vi.stubGlobal('MediaRecorder', Recorder);
    const { stop, stream } = fakeStream();
    const devices = mockMediaDevices(() => stream);
    const el = await create({
      captureModes: ['audio', 'screen'],
      mediaDevices: devices,
      maxRecordingTime: 5,
    });
    q(el, '[data-action="capture-audio"]').click();
    await wait();
    q(el, '[data-action="record"]').click();
    await wait(40);
    q(el, '[data-action="retake"]').click();
    await wait();
    q(el, '[data-action="record"]').click();
    await wait(40);
    q(el, '[data-action="use"]').click();
    await el.updateComplete;
    expect(first(el).name).toMatch(/^audio-.*\.webm$/);
    expect(stop).toHaveBeenCalled();
    expect(devices.requests[0]).toEqual({ video: false, audio: true });
    await el.openCapture('screen');
    expect(devices.requests.at(-1)).toEqual({ video: true });
  });
  it('takes a screenshot from the live frame', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage() {},
    } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
      (done) => {
        done(new Blob(['px'], { type: 'image/png' }));
      },
    );
    const { stream } = fakeStream();
    const el = await create({
      mediaDevices: mockMediaDevices(() => stream),
    });
    await el.openCapture('screenshot');
    await el.updateComplete;
    q(el, '[data-action="shot"]').click();
    await wait();
    q(el, '[data-action="use"]').click();
    await el.updateComplete;
    expect(first(el).name).toMatch(/^screenshot-.*\.png$/);
  });
  it('explains a refused permission', async () => {
    const el = await create({ mediaDevices: {} });
    await el.openCapture('photo');
    await el.updateComplete;
    expect(q(el, 'dialog [part="error"]').textContent).toContain('permission');
  });
  it('is a named modal; Escape closes and returns focus', async () => {
    const el = await create({ previews: true });
    el.addFiles([makeFile('a.bin')]);
    await el.updateComplete;
    const opener = q(el, '[data-action="preview"]');
    opener.focus();
    opener.click();
    await wait();
    const dialog = q(el, 'dialog');
    expect(dialog.getAttribute('aria-label')).toContain('a.bin');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wait();
    expect(el.shadowRoot!.querySelector('dialog')).toBeNull();
    expect(el.shadowRoot!.activeElement).toBe(opener);
  });
});

describe('background uploads (A03-F10)', () => {
  it('hands the file to Background Fetch and follows it', async () => {
    const calls: string[] = [];
    const el = await create({
      action: '/up',
      background: true,
      backgroundRegistration: () =>
        Promise.resolve({
          backgroundFetch: {
            fetch: (id: string) => {
              calls.push(id);
              return Promise.resolve({
                id,
                uploaded: 10,
                uploadTotal: 10,
                result: 'success' as const,
                addEventListener() {},
                abort: () => Promise.resolve(true),
              });
            },
            get: () => Promise.resolve(undefined),
            getIds: () => Promise.resolve([]),
          },
        }),
    });
    el.addFiles([makeFile('p.jpg', 10)]);
    await el.whenIdle();
    expect(calls[0]).toMatch(/^war-upload:.+:p\.jpg$/);
    expect(first(el).status).toBe('done');
  });
});

describe('integration (A10)', () => {
  it('F01 F08 F06 typed listeners and form field binding', async () => {
    const el = await create();
    const changes: number[] = [];
    const names: string[] = [];
    const off = connectField(el, {
      onChange: (files) => changes.push(files.length),
    });
    onUploader(el, 'war-files-add', (e) => names.push(e.detail.items[0]!.name));
    dropFiles(el, [makeFile('a')]);
    await wait();
    el.clear();
    await wait();
    off();
    expect(names).toEqual(['a']);
    expect(changes).toEqual([1, 0]);
  });
  it('F07 properties set before the upgrade survive it', async () => {
    document.body.innerHTML =
      '<war-file-uploader-late></war-file-uploader-late>';
    const node = document.querySelector(
      'war-file-uploader-late',
    ) as HTMLElement & {
      label: string;
    };
    node.label = 'Server value';
    customElements.define(
      'war-file-uploader-late',
      class extends WarFileUploader {},
    );
    await (node as unknown as WarFileUploader).updateComplete;
    expect(node.shadowRoot!.textContent).toContain('Server value');
  });
  it('F09 adapts another upload library', async () => {
    const el = await create({
      transport: adaptUploader((file, hooks) => {
        hooks.onProgress(file.size);
        return Promise.resolve({ id: file.name });
      }),
    });
    el.addFiles([makeFile('a')]);
    await el.whenIdle();
    expect(first(el).result?.id).toBe('a');
  });
  it('F10 moving the element keeps uploads running', async () => {
    const el = await create({ transport: faultTransport({ latency: 20 }) });
    el.addFiles([makeFile('a')]);
    const host = document.createElement('div');
    document.body.append(host);
    host.attachShadow({ mode: 'open' }).append(el);
    await el.whenIdle();
    expect(first(el).status).toBe('done');
  });
});

describe('performance and reliability (A11)', () => {
  it('F01 renders a window of a long list', async () => {
    const el = await create({ virtualRows: 10 });
    el.addFiles(Array.from({ length: 500 }, (_, i) => makeFile(`f${i}`, 1)));
    await el.updateComplete;
    const rows = () => el.shadowRoot!.querySelectorAll('li');
    expect(rows()).toHaveLength(10);
    const box = q(el, '[data-virtual]');
    Object.defineProperty(box, 'scrollTop', { value: 4000 });
    box.dispatchEvent(new Event('scroll'));
    await el.updateComplete;
    expect(rows()[0]!.textContent).toContain('f100');
  });
  it('F02 a huge file is sliced, never read whole', async () => {
    const file = makeFile('big', 5000);
    const read = vi.spyOn(file, 'arrayBuffer');
    const send = faultTransport();
    const el = await create({
      transport: send,
      chunked: true,
      chunkSize: 1000,
      checksum: 'sha-256',
      maxReadSize: 100,
    });
    el.addFiles([file]);
    await el.whenIdle();
    expect(send.calls).toBe(5);
    expect(read).not.toHaveBeenCalled();
  });
  it('F03 adds in batches', async () => {
    const el = await create();
    const steps: number[] = [];
    el.addEventListener('war-batch', (e) =>
      steps.push((e as CustomEvent<{ added: number }>).detail.added),
    );
    await el.addInBatches(
      Array.from({ length: 5 }, (_, i) => makeFile(`${i}`)),
      2,
    );
    expect(steps).toEqual([2, 4, 5]);
  });
  it('F04 removal from the page aborts uploads and frees URLs', async () => {
    const el = await create({
      previews: true,
      transport: faultTransport({ latency: 200 }),
    });
    el.addFiles([makePng()]);
    await el.updateComplete;
    el.remove();
    await wait();
    expect(el.getDiagnostics()).toMatchObject({
      activeUploads: 0,
      objectUrls: 0,
    });
  });
  it('F05 F12 host mistakes stay in one row and are diagnosed', async () => {
    const el = await create({
      validators: [
        () => {
          throw new Error('boom');
        },
      ],
    });
    el.addFiles([makeFile('secret.txt')]);
    await el.whenIdle();
    await wait();
    expect(el.items).toHaveLength(0);
    const report = el.getDiagnostics();
    expect(report.errors[0]).toEqual({ source: 'validator', message: 'boom' });
    expect(JSON.stringify(report)).not.toContain('secret');
    el.validators = [];
    el.itemTemplate = () => {
      throw new Error('bad');
    };
    el.addFiles([makeFile('ok')]);
    await el.updateComplete;
    expect(q(el, '[part="name"]').textContent).toContain('ok');
  });
  it('F06 F10 repeatable failures and fixed ids', async () => {
    let n = 0;
    const send = faultTransport({ statuses: [503, 0] });
    const el = await create({
      transport: send,
      retries: 2,
      backoff: 1,
      generateId: () => `row-${++n}`,
    });
    el.addFiles([makeFile('a')]);
    await el.whenIdle();
    expect(send.calls).toBe(3);
    expect(first(el)).toMatchObject({ id: 'row-1', status: 'done' });
  });
  it('F07 replacing during an upload ignores the old request', async () => {
    const el = await create({ transport: faultTransport({ latency: 30 }) });
    el.addFiles([makeFile('old')]);
    el.replace(first(el).id, makeFile('new'));
    el.start();
    await el.whenIdle();
    await wait(50);
    expect(el.items).toHaveLength(1);
    expect(first(el).result?.id).toBe('new');
    expect(first(el).status).toBe('done');
  });
  it('F08 F09 F11 stable hooks and every control is named', async () => {
    const el = await create({
      previews: true,
      editable: true,
      sortable: true,
      selectable: true,
      items: (['pending', 'uploading', 'paused', 'done', 'error'] as const).map(
        (status) => ({ id: status, name: `${status}.png`, status }),
      ),
    });
    expect(
      el.shadowRoot!.querySelectorAll('[data-testid="war-file-row"]'),
    ).toHaveLength(5);
    expect(q(el, '[data-id="paused"]').dataset.status).toBe('paused');
    // Pause, resume and cancel carry only symbols today.
    expect(unnamedControls(el)).toEqual([]);
  });
});
