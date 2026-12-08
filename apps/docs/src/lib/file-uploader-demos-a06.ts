import {
  UploadError,
  type Transport,
  type WarFileUploader,
} from '@warlockcode/warui';
import type { Demo } from './file-uploader-example.js';
import { createMockServer } from './file-uploader-server.js';
import { checkbox, number, sample, select } from './file-uploader-samples.js';

const server = () => createMockServer({ latency: 300 }).transport;
const add = (...names: string[]): NonNullable<Demo['actions']> => [
  {
    label: `Add ${names.join(', ')}`,
    run: ({ el }) => {
      el.addFiles(names.map((n) => sample(n, 2000)));
    },
  },
];
const logged = (
  el: WarFileUploader,
  log: (s: string) => void,
  inner: Transport,
): void => {
  el.transport = (r) => {
    log(`${r.method} ${r.url} auth=${r.headers.Authorization ?? '-'}`);
    return inner(r);
  };
};
const existing = [
  {
    id: 'e1',
    name: 'contract.pdf',
    size: 52_000,
    status: 'done' as const,
    url: 'data:text/plain,contract',
  },
  {
    id: 'e2',
    name: 'logo.png',
    size: 8000,
    status: 'done' as const,
    url: 'data:text/plain,logo',
  },
];

export const demosA06: Record<string, Demo> = {
  'FILEU-A06-F01': {
    controls: [
      select('endpoint', 'Endpoint', ['/api/v1/files', '/api/v2/media']),
    ],
    props: (v) => ({
      action: String(v.endpoint),
      buildRequest: (r: Parameters<Transport>[0]) => ({
        ...r,
        url: `${r.url}?name=${encodeURIComponent(r.name)}`,
      }),
    }),
    setup: ({ el, log }) => {
      logged(el, log, server());
    },
    actions: add('a.txt'),
  },
  'FILEU-A06-F02': {
    controls: [checkbox('expired', 'First token is expired', true)],
    props: (v) => ({
      action: '/api/upload',
      getToken: (refresh: boolean) =>
        Promise.resolve(refresh || v.expired !== true ? 'fresh' : 'expired'),
    }),
    setup: ({ el, log }) => {
      const ok = server();
      logged(el, log, (r) =>
        r.headers.Authorization === 'Bearer expired'
          ? Promise.reject(new UploadError('Unauthorized', 401))
          : ok(r),
      );
    },
    actions: add('a.txt'),
  },
  'FILEU-A06-F03': {
    controls: [select('shape', 'Response shape', ['nested', 'array'])],
    props: (v) => ({
      action: '/api/upload',
      transport: () =>
        Promise.resolve({
          status: 200,
          body:
            v.shape === 'array'
              ? ['k-42', '/f/42']
              : { data: { key: 'k-42', href: '/f/42' } },
        }),
      responseMapper: (b: unknown) => {
        if (Array.isArray(b)) return { id: String(b[0]), url: String(b[1]) };
        const d = (b as { data: { key: string; href: string } }).data;
        return { id: d.key, url: d.href };
      },
    }),
    actions: [
      ...add('a.txt'),
      {
        label: 'Show mapped result',
        run: ({ el, log }) => {
          log(JSON.stringify(el.items.map((i) => i.result)));
        },
      },
    ],
  },
  'FILEU-A06-F04': {
    controls: [number('window', 'Undo window ms', 4000, 0, 20_000)],
    props: (v) => ({ undoWindow: Number(v.window) }),
    setup: ({ el, log }) => {
      el.onRemove = (i) => {
        log(`DELETE /api/files/${i.name}`);
      };
      el.addFiles([sample('a.txt'), sample('b.txt')]);
    },
    actions: [
      {
        label: 'Undo all removals',
        run: ({ el }) => {
          for (const i of el.items) el.undo(i.id);
        },
      },
    ],
    events: ['file-remove-pending', 'file-remove-undone', 'file-remove'],
  },
  'FILEU-A06-F05': {
    controls: [
      checkbox('required', 'Required'),
      checkbox('block', 'Block while uploading'),
    ],
    props: (v) => ({
      name: 'documents',
      required: v.required === true,
      blockSubmit: v.block === true,
      action: '/api/upload',
      transport: createMockServer({ latency: 2000 }).transport,
    }),
    actions: [
      ...add('a.txt'),
      {
        label: 'Check form',
        run: ({ el, log }) => {
          log(
            `valid=${String(el.checkValidity())} value=${JSON.stringify(el.value)}`,
          );
        },
      },
    ],
  },
  'FILEU-A06-F06': {
    props: () => ({ action: '/api/upload', transport: server() }),
    events: [
      'beforeadd',
      'files-add',
      'beforeupload',
      'chunk-uploaded',
      'file-uploaded',
      'file-remove',
      'complete',
    ],
    actions: [
      ...add('a.txt', 'b.txt'),
      {
        label: 'Remove first',
        run: ({ el }) => {
          const id = el.items[0]?.id;
          if (id) el.removeItem(id);
        },
      },
    ],
  },
  'FILEU-A06-F07': {
    controls: [select('security', 'Policy', ['strict', 'off'])],
    props: (v) => ({
      security: v.security as 'strict',
      scanHook: (f: File) => Promise.resolve(!f.name.includes('virus')),
    }),
    actions: add(
      'setup.exe',
      'photo.jpg.js',
      'vector.svg',
      'virus.txt',
      'safe.txt',
    ),
  },
  'FILEU-A06-F08': {
    props: () => ({
      requireConsent: true,
      action: '/api/upload',
      transport: server(),
    }),
    actions: add('a.txt'),
    events: ['consentchange', 'file-uploaded'],
  },
  'FILEU-A06-F09': {
    props: () => ({ existingFiles: existing }),
    actions: add('new.txt'),
  },
  'FILEU-A06-F10': {
    controls: [select('mode', 'Open mode', ['download', 'tab'])],
    props: (v) => ({ openMode: v.mode as 'download', existingFiles: existing }),
    actions: [
      {
        label: 'download() first file',
        run: ({ el }) => {
          const id = el.items[0]?.id;
          if (id) el.download(id);
        },
      },
    ],
  },
  'FILEU-A06-F11': {
    controls: [select('rule', 'Rule', ['by type', 'by size'])],
    props: (v) => ({
      action: '/api/misc',
      targets: { media: '/api/media', docs: '/api/docs' },
      route: (f: File) =>
        v.rule === 'by size'
          ? f.size > 1000
            ? 'media'
            : 'docs'
          : f.name.endsWith('.png')
            ? 'media'
            : 'docs',
    }),
    setup: ({ el, log }) => {
      logged(el, log, server());
    },
    actions: add('photo.png', 'notes.txt'),
  },
  'FILEU-A06-F12': {
    controls: [number('quota', 'Quota bytes', 10_000, 1000)],
    props: (v) => ({ quota: Number(v.quota), usedBytes: Number(v.quota) / 2 }),
    events: ['quotawarning', 'files-reject'],
    actions: [
      {
        label: 'Add 2 kB file',
        run: ({ el }) => {
          el.addFiles([sample(`f${String(el.items.length)}.bin`, 2000)]);
        },
      },
    ],
  },
};
