/** Performance, testing and reliability demos. */
import type { Demo, DemoContext } from './file-uploader-example.js';
import { number, sample } from './file-uploader-samples.js';

const many = (n: number): File[] =>
  Array.from({ length: n }, (_, i) => sample(`file-${String(i)}.txt`, 4));

const lab = async (
  { el }: DemoContext,
  faults: { statuses?: number[]; latency?: number; failureRate?: number },
): Promise<void> => {
  const { faultTransport } = await import('@warlockcode/warui');
  el.transport = faultTransport(faults);
};

const one: NonNullable<Demo['actions']>[number] = {
  label: 'Add a file',
  run: ({ el }) => {
    el.addFiles([sample('report.txt')]);
  },
};

export const demosA11: Record<string, Demo> = {
  'FILEU-A11-F01': {
    events: [],
    props: () => ({ virtualRows: 8, rowHeight: 48 }),
    actions: [
      {
        label: 'Add 5000 files',
        run: async ({ el, log }) => {
          el.addFiles(many(5000));
          await el.updateComplete;
          log(
            `rows: ${String(el.items.length)}, in the DOM: ${String(el.shadowRoot?.querySelectorAll('li').length)}`,
          );
        },
      },
    ],
  },
  'FILEU-A11-F02': {
    events: ['chunk-uploaded', 'file-uploaded'],
    props: () => ({
      chunked: true,
      chunkSize: 5_000_000,
      checksum: 'sha-256',
      maxReadSize: 10_000_000,
    }),
    setup: (c) => lab(c, { latency: 100 }),
    actions: [
      {
        label: 'Upload 40 MB',
        run: ({ el }) => {
          el.addFiles([sample('video.bin', 40_000_000)]);
        },
      },
    ],
  },
  'FILEU-A11-F03': {
    events: ['batch'],
    controls: [number('batch', 'Files per slice', 100, 10, 500)],
    props: () => ({ virtualRows: 6 }),
    actions: [
      {
        label: 'Add 1000 in slices',
        run: ({ el, v }) => el.addInBatches(many(1000), Number(v.batch)),
      },
    ],
  },
  'FILEU-A11-F04': {
    events: [],
    props: () => ({ previews: true }),
    setup: (c) => lab(c, { latency: 5000 }),
    actions: [
      one,
      {
        label: 'Remove the component',
        run: async ({ el, log }) => {
          el.remove();
          await Promise.resolve();
          const d = el.getDiagnostics();
          log(
            `active uploads ${String(d.activeUploads)}, object URLs ${String(d.objectUrls)}`,
          );
        },
      },
    ],
  },
  'FILEU-A11-F05': {
    events: ['error', 'files-reject'],
    props: () => ({
      validators: [
        (file: File) => {
          if (file.name.startsWith('bad')) throw new Error('validator crashed');
          return undefined;
        },
      ],
    }),
    actions: [
      {
        label: 'Add a good and a bad file',
        run: ({ el }) => {
          el.addFiles([sample('good.txt'), sample('bad.txt')]);
        },
      },
    ],
  },
  'FILEU-A11-F06': {
    events: ['file-retrying', 'file-uploaded', 'file-failed'],
    controls: [number('rate', 'Failure %', 50, 0, 100)],
    props: () => ({ retries: 3, backoff: 200 }),
    setup: (c) => lab(c, { latency: 300, failureRate: Number(c.v.rate) / 100 }),
    actions: [one],
  },
  'FILEU-A11-F07': {
    events: ['file-replace', 'file-uploaded'],
    setup: (c) => lab(c, { latency: 800 }),
    actions: [
      {
        label: 'Upload and replace at once',
        run: ({ el }) => {
          el.addFiles([sample('old.txt')]);
          const id = el.items.at(-1)?.id ?? '';
          el.replace(id, sample('new.txt'));
          el.start(id);
        },
      },
    ],
  },
  'FILEU-A11-F08': {
    events: [],
    setup: (c) => lab(c, { latency: 500 }),
    actions: [
      {
        label: 'Add and wait',
        run: async ({ el, log }) => {
          el.addFiles([sample('report.txt')]);
          await el.whenIdle();
          const row = el.shadowRoot?.querySelector<HTMLElement>(
            '[data-testid="war-file-row"]',
          );
          log(`row ${row?.dataset.id ?? ''} is ${row?.dataset.status ?? ''}`);
        },
      },
    ],
  },
  'FILEU-A11-F09': {
    events: ['files-add'],
    actions: [
      {
        label: 'Drop generated files',
        run: async ({ el }) => {
          const ui = await import('@warlockcode/warui');
          ui.dropUploaderFiles(el, [
            ui.makeUploaderFile('fixture.bin', 2048),
            ui.makeUploaderPng(),
          ]);
        },
      },
    ],
  },
  'FILEU-A11-F10': {
    events: [],
    actions: [
      {
        label: 'Add with fixed ids',
        run: ({ el, log }) => {
          let n = 0;
          el.generateId = () => `row-${String((n += 1))}`;
          el.clear();
          el.addFiles([sample('a.txt'), sample('b.txt')]);
          log(el.items.map((i) => i.id).join(', '));
        },
      },
    ],
  },
  'FILEU-A11-F11': {
    events: [],
    props: () => ({
      previews: true,
      sortable: true,
      selectable: true,
      items: (
        ['checking', 'pending', 'uploading', 'paused', 'done', 'error'] as const
      ).map((status) => ({ id: status, name: `${status}.txt`, status })),
    }),
    actions: [
      {
        label: 'Audit names',
        run: async ({ el, log }) => {
          const { uploaderUnnamedControls } =
            await import('@warlockcode/warui');
          log(
            `unnamed controls: ${String(uploaderUnnamedControls(el).length)}`,
          );
        },
      },
    ],
  },
  'FILEU-A11-F12': {
    events: [],
    actions: [
      one,
      {
        label: 'Show diagnostics',
        run: ({ el, log }) => {
          log(JSON.stringify(el.getDiagnostics(), null, 2));
        },
      },
    ],
  },
};
