import type { Demo, DemoContext } from './file-uploader-example.js';
import { createMockServer, type MockServer } from './file-uploader-server.js';
import { checkbox, number, sample, select } from './file-uploader-samples.js';

/** Attaches a mock server whose settings the controls drive. */
const server = (
  v: DemoContext['v'],
  patch: Partial<MockServer> = {},
): { transport: MockServer['transport'] } & Record<string, unknown> => {
  const s = createMockServer(patch);
  return { transport: s.transport, __server: s };
};
const files = (n: number, size: number): File[] =>
  Array.from({ length: n }, (_, i) =>
    sample(`file-${String(i + 1)}.bin`, size),
  );
const addAction = (
  label: string,
  n: number,
  size: number,
): NonNullable<Demo['actions']> => [
  {
    label,
    run: ({ el }) => {
      el.addFiles(files(n, size));
    },
  },
];
/** Logs every mock request. */
const withLog = (c: DemoContext): MockServer | undefined => {
  const s = (c.el as unknown as { __server?: MockServer }).__server;
  if (s) s.onRequest = c.log;
  return s;
};
const mock = (v: DemoContext['v'], patch: Partial<MockServer> = {}) =>
  server(v, patch);

export const demosA03: Record<string, Demo> = {
  'FILEU-A03-F01': {
    controls: [
      {
        name: 'action',
        label: 'Address',
        type: 'text',
        default: '/api/upload',
      },
      {
        name: 'token',
        label: 'Authorization header',
        type: 'text',
        default: 'Bearer demo',
      },
    ],
    props: (v) => ({
      action: String(v.action),
      headers: { Authorization: String(v.token) },
      fields: { folder: 'docs' },
      ...mock(v),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: addAction('Add 2 files', 2, 20_000),
    attrs: 'action="/api/upload"',
  },
  'FILEU-A03-F02': {
    controls: [
      number('chunk', 'Chunk bytes', 100_000, 1000),
      number('size', 'File bytes', 450_000, 1000),
    ],
    props: (v) => ({
      action: '/api/upload',
      chunked: true,
      chunkSize: Number(v.chunk),
      ...mock(v, { speed: 2_000_000 }),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: [
      {
        label: 'Add file',
        run: ({ el, v }) => {
          el.addFiles(files(1, Number(v.size)));
        },
      },
    ],
    events: ['chunk-uploaded', 'file-uploaded'],
    attrs: 'chunked chunkSize="100000"',
  },
  'FILEU-A03-F03': {
    controls: [],
    props: () => ({
      action: '/api/upload',
      chunked: true,
      chunkSize: 100_000,
      resumable: true,
      resumeKey: 'demo',
      retries: 0,
      ...mock({}, { speed: 800_000 }),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: [
      ...addAction('Add 500 kB file', 1, 500_000),
      {
        label: 'Interrupt (server down)',
        run: (c) => {
          const s = withLog(c);
          if (s) s.down = true;
        },
      },
      {
        label: 'Reconnect and retry',
        run: ({ el, ...c }) => {
          const s = (el as unknown as { __server?: MockServer }).__server;
          if (s) s.down = false;
          for (const i of el.items) if (i.status === 'error') el.retry(i.id);
          void c;
        },
      },
    ],
    events: ['chunk-uploaded', 'file-uploaded', 'file-failed'],
    attrs: 'chunked resumable resumeKey="demo"',
  },
  'FILEU-A03-F04': {
    controls: [
      number('fail', 'Failure % ', 50, 0, 100),
      number('retries', 'Retries', 4, 0, 10),
    ],
    props: (v) => ({
      action: '/api/upload',
      retries: Number(v.retries),
      backoff: 200,
      ...mock(v, { failRate: Number(v.fail) / 100, latency: 100 }),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: addAction('Add file', 1, 10_000),
    events: ['file-retrying', 'file-uploaded', 'file-failed'],
    attrs: 'retries="4" backoff="200"',
  },
  'FILEU-A03-F05': {
    controls: [number('concurrency', 'Concurrency', 2, 1, 6)],
    props: (v) => ({
      action: '/api/upload',
      concurrency: Number(v.concurrency),
      ...mock(v, { latency: 800 }),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: addAction('Add 6 files', 6, 10_000),
    attrs: 'concurrency="2"',
  },
  'FILEU-A03-F06': {
    controls: [select('adapter', 'Adapter', ['s3-style', 'gcs-style'])],
    props: (v) => ({
      ...mock(v),
      signer: (file: File) =>
        Promise.resolve({
          url: `https://${v.adapter === 'gcs-style' ? 'storage.example' : 'bucket.s3.example'}/${file.name}?sig=abc`,
          method: 'PUT',
        }),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: addAction('Add file', 1, 10_000),
    attrs: '.signer=${signer}',
  },
  'FILEU-A03-F07': {
    props: () => ({ action: '/api/upload', ...mock({}, { speed: 40_000 }) }),
    actions: addAction('Add 200 kB file', 1, 200_000),
    attrs: 'action="/api/upload"',
  },
  'FILEU-A03-F08': {
    controls: [checkbox('offline', 'Offline', false)],
    props: (v) => ({
      action: '/api/upload',
      networkAware: true,
      offline: v.offline === true,
      ...mock(v),
    }),
    actions: addAction('Add 3 files', 3, 20_000),
    attrs: 'networkAware',
  },
  'FILEU-A03-F09': {
    controls: [
      number('speed', 'Bytes per second', 50_000, 1000),
      checkbox('prio', 'Last file first', true),
    ],
    props: (v) => ({
      action: '/api/upload',
      chunked: true,
      chunkSize: 25_000,
      maxSpeed: Number(v.speed),
      concurrency: 1,
      autoUpload: false,
      ...mock(v, { speed: 5_000_000, latency: 10 }),
    }),
    actions: [
      {
        label: 'Add 3 files',
        run: ({ el, v }) => {
          el.addFiles(files(3, 50_000));
          if (v.prio === true && el.items.length)
            el.updateItem(el.items[el.items.length - 1]?.id ?? '', {
              priority: 9,
            });
        },
      },
      {
        label: 'Start',
        run: ({ el }) => {
          el.start();
        },
      },
    ],
    attrs: 'maxSpeed="50000"',
  },
  'FILEU-A03-F11': {
    controls: [select('algo', 'Algorithm', ['sha-256', 'sha-1', 'sha-512'])],
    props: (v) => ({
      action: '/api/upload',
      checksum: v.algo as 'sha-256',
      ...mock(v),
    }),
    setup: (c) => {
      withLog(c);
    },
    actions: [
      {
        label: 'Add "abc"',
        run: ({ el }) => {
          el.addFiles([sample('abc.txt', 0, 'text/plain', 'abc')]);
        },
      },
    ],
    attrs: 'checksum="sha-256"',
  },
  'FILEU-A03-F12': {
    controls: [
      number('timeout', 'Timeout ms', 1500, 100),
      number('retries', 'Retries', 0, 0, 3),
    ],
    props: (v) => ({
      action: '/api/upload',
      timeout: Number(v.timeout),
      retries: Number(v.retries),
      backoff: 200,
      ...mock(v),
    }),
    setup: (c) => {
      const s = withLog(c);
      if (s) s.stall = true;
    },
    actions: addAction('Add file (server stalls)', 1, 10_000),
    attrs: 'timeout="1500"',
  },
};
