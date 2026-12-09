import type { Demo } from './file-uploader-example.js';
import {
  checkbox,
  number,
  sample,
  samplePng,
  sleep,
  select,
} from './file-uploader-samples.js';

const addOnClick = (
  label: string,
  make: () => File[] | Promise<File[]>,
): Demo['actions'] => [
  {
    label,
    run: async ({ el }) => {
      el.addFiles(await make());
    },
  },
];

export const demosA02: Record<string, Demo> = {
  'FILEU-A02-F02': {
    controls: [checkbox('sniff', 'Sniff content')],
    props: (v) => ({ sniffType: v.sniff === true }),
    attrs: 'sniffType',
    actions: addOnClick('Add renamed PDF (fake.png) and real.png', () => [
      sample('fake.png', 0, 'image/png', '%PDF-1.4'),
      sample(
        'real.png',
        0,
        'image/png',
        new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
      ),
    ]),
  },
  'FILEU-A02-F03': {
    controls: [number('maxSize', 'Max bytes', 1000, 1)],
    props: (v) => ({ maxSize: Number(v.maxSize) }),
    attrs: 'maxSize="1000"',
    actions: addOnClick('Add 500 B and 2000 B', () => [
      sample('small.bin', 500),
      sample('big.bin', 2000),
    ]),
  },
  'FILEU-A02-F04': {
    controls: [number('minSize', 'Min bytes', 10, 0, 100)],
    props: (v) => ({ minSize: Number(v.minSize), allowEmpty: false }),
    attrs: 'minSize="10"',
    actions: addOnClick('Add empty, 5 B, 50 B', () => [
      sample('empty.txt', 0),
      sample('tiny.txt', 5),
      sample('ok.txt', 50),
    ]),
  },
  'FILEU-A02-F05': {
    controls: [
      number('maxFiles', 'Max files', 2, 1, 10),
      number('maxTotal', 'Total bytes', 100, 1),
    ],
    props: (v) => ({
      maxFiles: Number(v.maxFiles),
      maxTotalSize: Number(v.maxTotal),
    }),
    attrs: 'maxFiles="2" maxTotalSize="100"',
    actions: addOnClick('Add three 40 B files', () =>
      ['a', 'b', 'c'].map((n) => sample(`${n}.txt`, 40)),
    ),
  },
  'FILEU-A02-F06': {
    controls: [
      number('minWidth', 'Min width', 100, 1),
      select('ratio', 'Aspect ratio', ['any', '1', '2']),
    ],
    props: (v) => ({
      imageRules: {
        minWidth: Number(v.minWidth),
        ...(v.ratio === 'any' ? {} : { aspectRatio: Number(v.ratio) }),
      },
    }),
    attrs: '.imageRules={{ minWidth: 100 }}',
    actions: addOnClick('Add 50x50 and 200x100 images', async () => [
      await samplePng('small.png', 50, 50),
      await samplePng('wide.png', 200, 100),
    ]),
  },
  'FILEU-A02-F07': {
    controls: [number('maxDuration', 'Max seconds', 10, 1)],
    props: (v) => ({ mediaRules: { maxDuration: Number(v.maxDuration) } }),
    attrs: '.mediaRules={{ maxDuration: 10 }}',
    actions: addOnClick('Add an unreadable video (duration 0)', () => [
      sample('clip.mp4', 20, 'video/mp4'),
    ]),
  },
  'FILEU-A02-F08': {
    controls: [
      number('maxPages', 'Max pages', 1, 1),
      checkbox('block', 'Block protected'),
    ],
    props: (v) => ({
      documentRules: {
        maxPages: Number(v.maxPages),
        blockProtected: v.block === true,
      },
    }),
    attrs: '.documentRules={{ maxPages: 1, blockProtected: true }}',
    actions: addOnClick('Add 1-page, 3-page and encrypted PDFs', () => [
      sample('one.pdf', 0, 'application/pdf', '/Type /Page'),
      sample(
        'three.pdf',
        0,
        'application/pdf',
        '/Type /Page /Type /Page /Type /Page',
      ),
      sample('secret.pdf', 0, 'application/pdf', '/Encrypt /Type /Page'),
    ]),
  },
  'FILEU-A02-F09': {
    controls: [
      {
        name: 'pattern',
        label: 'Pattern',
        type: 'text',
        default: '^[a-z0-9._-]+$',
      },
      checkbox('sanitize', 'Sanitise'),
    ],
    props: (v) => ({
      namePattern: String(v.pattern),
      sanitizeNames: v.sanitize === true,
    }),
    attrs: 'namePattern="^[a-z0-9._-]+$" sanitizeNames',
    actions: addOnClick('Add "ok.txt" and "My Report?.txt"', () => [
      sample('ok.txt'),
      sample('My Report?.txt'),
    ]),
  },
  'FILEU-A02-F10': {
    controls: [
      number('delay', 'Delay ms', 800, 0, 5000),
      select('result', 'Result', ['pass', 'fail']),
    ],
    props: (v) => ({
      validators: [
        async () => {
          await sleep(Number(v.delay));
          return v.result === 'fail'
            ? 'Rejected by the server check.'
            : undefined;
        },
      ],
    }),
    attrs: '.validators={[check]}',
    actions: addOnClick('Add file', () => [sample('doc.txt')]),
  },
  'FILEU-A02-F12': {
    controls: [number('warn', 'Warn above bytes', 100, 1)],
    props: (v) => ({
      warnSize: Number(v.warn),
      confirm: (_m: string, f: File) =>
        globalThis.confirm(`${f.name} is large. Continue?`),
    }),
    attrs: 'warnSize="100"',
    actions: addOnClick('Add 50 B and 500 B', () => [
      sample('small.bin', 50),
      sample('large.bin', 500),
    ]),
  },
};
