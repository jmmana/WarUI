/** Previews, processing, capture, dialogs and background uploads. */
import type { Demo, DemoContext } from './file-uploader-example.js';
import {
  checkbox,
  number,
  sample,
  samplePng,
} from './file-uploader-samples.js';

const addImage =
  (name = 'photo.png', w = 640, h = 480) =>
  async ({ el }: DemoContext): Promise<void> => {
    el.addFiles([await samplePng(name, w, h)]);
  };

/** One second of silence as a WAV file. */
function wav(): File {
  const rate = 8000;
  const bytes = new Uint8Array(44 + rate);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) bytes[at + i] = s.charCodeAt(i);
  };
  text(0, 'RIFF');
  view.setUint32(4, 36 + rate, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, rate, true);
  bytes.fill(128, 44);
  return new File([bytes], 'silence.wav', { type: 'audio/wav' });
}

function pdf(): File {
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 100]>>',
  ];
  let body = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => {
    const at = body.length;
    body += `${String(i + 1)} 0 obj${o}endobj\n`;
    return at;
  });
  const xref = body.length;
  body += `xref\n0 4\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 4/Root 1 0 R>>\nstartxref\n${String(xref)}\n%%EOF`;
  return new File([body], 'page.pdf', { type: 'application/pdf' });
}

/** JPEG header carrying an EXIF camera make and GPS pointer. */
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
        ...[0xff, 0xd8, 0xff, 0xe1, 0, body.length + 2],
        ...body,
        ...[0xff, 0xda, 0, 2, 0xff, 0xd9],
      ]),
    ],
    'trip.jpg',
    { type: 'image/jpeg' },
  );
}

const files = (label: string, make: () => File[]): Demo => ({
  props: () => ({ previews: true }),
  attrs: 'previews',
  actions: [
    {
      label,
      run: ({ el }) => {
        el.addFiles(make());
      },
    },
  ],
});

const processed: Demo['events'] = ['files-add', 'file-processed', 'error'];

export const demosMedia: Record<string, Demo> = {
  'FILEU-A01-F06': {
    props: () => ({ captureModes: ['photo', 'video', 'audio'] }),
    events: ['files-add', 'error'],
    actions: [
      { label: 'Open the camera', run: ({ el }) => el.openCapture('photo') },
    ],
    api: [
      {
        kind: 'Property',
        name: 'captureModes',
        type: 'WarFileUploaderCaptureKind[]',
        description: 'Capture buttons; openCapture(kind) does the same.',
      },
    ],
  },
  'FILEU-A01-F07': {
    controls: [number('limit', 'Longest recording (s)', 10, 1, 60)],
    props: (v) => ({
      captureModes: ['screenshot', 'screen'],
      maxRecordingTime: Number(v.limit) * 1000,
    }),
    events: ['files-add', 'error'],
  },
  'FILEU-A03-F10': {
    props: () => ({ background: true, action: '/upload', autoUpload: false }),
    attrs: 'background action="/upload"',
    events: ['background-start', 'background-result', 'file-failed'],
    setup: async ({ log }) => {
      const supported =
        'serviceWorker' in navigator && 'BackgroundFetchManager' in window;
      if (supported)
        await navigator.serviceWorker.register(
          `${import.meta.env.BASE_URL.replace(/\/$/, '')}/file-uploader-sw.js`,
        );
      log(
        supported
          ? 'Background Fetch is available.'
          : 'Background Fetch is not supported here; uploads stay in the page.',
      );
    },
    actions: [
      {
        label: 'Add and upload',
        run: ({ el }) => {
          el.addFiles([sample('holiday.bin', 500_000)]);
          el.start();
        },
      },
    ],
  },
  'FILEU-A05-F01': {
    ...files('unused', () => []),
    actions: [{ label: 'Add a picture', run: addImage() }],
  },
  'FILEU-A05-F02': files('Add archive and sheet', () => [
    sample('data.zip', 40, 'application/zip'),
    sample('budget.xlsx', 40, 'application/vnd.ms-excel'),
  ]),
  'FILEU-A05-F03': files('Add PDF and text', () => [
    pdf(),
    sample('notes.txt', 0, 'text/plain', 'Line one\nLine two'),
  ]),
  'FILEU-A05-F04': files('Add audio', () => [wav()]),
  'FILEU-A05-F05': {
    props: () => ({ previews: true }),
    actions: [
      {
        label: 'Add two pictures',
        run: async (c) => {
          await addImage('first.png')(c);
          await addImage('second.png', 300, 600)(c);
        },
      },
    ],
  },
  'FILEU-A05-F06': {
    controls: [number('max', 'Longest side', 200, 16, 2000)],
    props: (v) => ({
      previews: true,
      processing: { maxWidth: Number(v.max), maxHeight: Number(v.max) },
    }),
    events: processed,
    actions: [{ label: 'Add 1600x1200', run: addImage('big.png', 1600, 1200) }],
  },
  'FILEU-A05-F07': {
    props: () => ({ editable: true, previews: true }),
    attrs: 'editable',
    events: ['files-add', 'file-replace'],
    actions: [{ label: 'Add a picture', run: addImage() }],
  },
  'FILEU-A05-F08': {
    props: () => ({ editable: true, previews: true }),
    attrs: 'editable',
    events: ['file-replace'],
    actions: [{ label: 'Add a picture', run: addImage() }],
  },
  'FILEU-A05-F09': {
    props: () => ({
      previews: true,
      processing: { type: 'image/webp', quality: 0.8 },
    }),
    events: processed,
    actions: [{ label: 'Add a PNG', run: addImage() }],
  },
  'FILEU-A05-F10': {
    controls: [checkbox('gzip', 'Gzip text')],
    props: (v) => ({
      processing: { gzip: v.gzip === true, type: 'image/jpeg', quality: 0.5 },
    }),
    events: processed,
    actions: [
      {
        label: 'Add a CSV',
        run: ({ el }) => {
          el.addFiles([
            sample('log.csv', 0, 'text/csv', 'a,b,c\n'.repeat(2000)),
          ]);
        },
      },
    ],
  },
  'FILEU-A05-F11': {
    controls: [checkbox('strip', 'Remove metadata', false)],
    props: (v) => ({ processing: { stripMetadata: v.strip === true } }),
    events: processed,
    actions: [
      {
        label: 'Add and read a photo',
        run: async ({ el, log }) => {
          el.addFiles([exifJpeg()]);
          await el.whenIdle();
          const id = el.items.at(-1)?.id ?? '';
          log(JSON.stringify(await el.metadataOf(id)));
        },
      },
    ],
  },
  'FILEU-A05-F12': {
    props: () => ({ processing: { maxWidth: 400, worker: true } }),
    events: processed,
    actions: [
      {
        label: 'Process a large picture',
        run: async (c) => {
          let frames = 0;
          let busy = true;
          const tick = () => {
            frames += 1;
            if (busy) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          await addImage('huge.png', 4000, 3000)(c);
          await c.el.whenIdle();
          busy = false;
          c.log(`frames painted while working: ${String(frames)}`);
        },
      },
    ],
  },
  'FILEU-A07-F09': {
    props: () => ({ previews: true, editable: true }),
    attrs: 'previews editable',
    events: ['file-replace'],
    actions: [{ label: 'Add a profile photo', run: addImage() }],
  },
};
