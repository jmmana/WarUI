import type { Demo } from './file-uploader-example.js';
import { createMockServer } from './file-uploader-server.js';
import { checkbox, number, sample, select } from './file-uploader-samples.js';

const server = () => ({
  transport: createMockServer({ latency: 600 }).transport,
});
const many = (n: number, size = 20_000) =>
  Array.from({ length: n }, (_, i) =>
    sample(`file-${String(i + 1)}.bin`, size + i * 5000),
  );
const add = (label: string, n: number): NonNullable<Demo['actions']> => [
  {
    label,
    run: ({ el }) => {
      el.addFiles(many(n));
    },
  },
];

export const demosA04: Record<string, Demo> = {
  'FILEU-A04-F03': {
    controls: [number('count', 'Files', 5, 1, 20)],
    props: () => ({ action: '/api/upload', summary: true, ...server() }),
    actions: [
      {
        label: 'Add files',
        run: ({ el, v }) => {
          el.addFiles(many(Number(v.count)));
        },
      },
    ],
    events: ['complete'],
    attrs: 'summary action="/api/upload"',
  },
  'FILEU-A04-F05': {
    controls: [select('sort', 'Sort by', ['', 'name', 'size', 'status'])],
    props: (v) => ({ sortable: true, sortBy: v.sort as '' | 'name' | 'size' }),
    events: ['files-add', 'files-reorder'],
    actions: [
      {
        label: 'Add 4 files',
        run: ({ el }) => {
          el.addFiles(
            ['d', 'a', 'c', 'b'].map((n, i) =>
              sample(`${n}.txt`, 10 * (4 - i)),
            ),
          );
        },
      },
    ],
    attrs: 'sortable sortBy="name"',
  },
  'FILEU-A04-F06': {
    controls: [checkbox('auto', 'Auto upload', false)],
    props: (v) => ({
      action: '/api/upload',
      autoUpload: v.auto === true,
      summary: true,
      ...server(),
    }),
    actions: [
      ...add('Add 3 files', 3),
      {
        label: 'uploadAll()',
        run: ({ el }) => {
          el.uploadAll();
        },
      },
    ],
    attrs: 'action="/api/upload" autoUpload',
  },
  'FILEU-A04-F07': {
    props: () => ({
      multiple: true,
      groups: [
        { id: 'photo', label: 'Photo ID', accept: 'image/*', required: true },
        { id: 'cv', label: 'CV (PDF)', accept: '.pdf' },
        { id: 'other', label: 'Other' },
      ],
    }),
    actions: [
      {
        label: 'Add PDF to Photo ID (rejected)',
        run: ({ el }) => {
          el.addFiles([sample('cv.pdf', 10, 'application/pdf')], 'photo');
        },
      },
      {
        label: 'Add PDF to CV',
        run: ({ el }) => {
          el.addFiles([sample('cv.pdf', 10, 'application/pdf')], 'cv');
        },
      },
      {
        label: 'Missing groups?',
        run: ({ el, log }) => {
          log(`missing: ${el.missingGroups.join(', ') || 'none'}`);
        },
      },
    ],
  },
  'FILEU-A04-F08': {
    controls: [
      { name: 'value', label: 'Bulk title', type: 'text', default: 'Invoice' },
    ],
    props: () => ({
      metadataFields: [
        { name: 'title', label: 'Title' },
        { name: 'tag', label: 'Tag' },
      ],
    }),
    actions: [
      ...add('Add 3 files', 3),
      {
        label: 'bulkEdit() title',
        run: ({ el, v }) => {
          el.bulkEdit({ title: String(v.value) });
        },
      },
      {
        label: 'Show metadata',
        run: ({ el, log }) => {
          log(JSON.stringify(el.items.map((i) => i.meta ?? {})));
        },
      },
    ],
  },
  'FILEU-A04-F09': {
    props: () => ({ selectable: true }),
    actions: [
      ...add('Add 4 files', 4),
      {
        label: 'Select all',
        run: ({ el }) => {
          el.selectAll();
        },
      },
      {
        label: 'Remove selected',
        run: ({ el }) => {
          el.removeSelected();
        },
      },
      {
        label: 'Retry selected',
        run: ({ el }) => {
          el.retrySelected();
        },
      },
    ],
  },
  'FILEU-A04-F10': {
    controls: [
      select('layout', 'Layout', ['list', 'grid', 'compact', 'button']),
    ],
    props: (v) => ({ layout: v.layout as 'list' }),
    actions: add('Add 4 files', 4),
    attrs: 'layout="grid"',
  },
  'FILEU-A04-F11': {
    controls: [number('hide', 'Hide after ms', 1500, 0, 10_000)],
    props: (v) => ({
      action: '/api/upload',
      hideAfter: Number(v.hide),
      summary: true,
      ...server(),
    }),
    actions: add('Add 2 files', 2),
    events: ['file-uploaded', 'complete'],
    attrs: 'hideAfter="1500"',
  },
  'FILEU-A04-F12': {
    controls: [checkbox('persist', 'Persist', true)],
    props: (v) => ({
      persistQueue: v.persist === true ? 'war-uploader-demo-queue' : '',
    }),
    actions: [
      ...add('Add 2 files', 2),
      {
        label: 'Reload this demo',
        run: () => {
          location.reload();
        },
      },
    ],
    attrs: 'persistQueue="queue"',
  },
};
