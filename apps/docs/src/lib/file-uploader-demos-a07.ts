import type { Demo } from './file-uploader-example.js';
import { createMockServer } from './file-uploader-server.js';
import { checkbox, number, sample, select } from './file-uploader-samples.js';

const many = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    sample(`file-${String(i + 1)}.txt`, 100 * (i + 1)),
  );
const addMany = (label: string, n: number): NonNullable<Demo['actions']> => [
  {
    label,
    run: ({ el }) => {
      el.addFiles(many(n));
    },
  },
];

export const demosA07: Record<string, Demo> = {
  'FILEU-A07-F03': {
    controls: [select('level', 'Verbosity', ['all', 'errors'])],
    props: (v) => ({
      announce: true,
      announceLevel: v.level as 'all',
      action: '/api/upload',
      transport: createMockServer({ failRate: 0.5, latency: 400 }).transport,
    }),
    actions: [
      ...addMany('Add 2 files', 2),
      ...addMany('Add 6 files (one grouped message)', 6),
    ],
    setup: ({ el, log }) => {
      const region = el.shadowRoot?.querySelector('[aria-live]');
      new MutationObserver(() => {
        log(`spoken: ${region?.textContent ?? ''}`);
      }).observe(el.shadowRoot ?? el, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    },
  },
  'FILEU-A07-F05': {
    props: () => ({ accept: '.pdf', maxSize: 100 }),
    actions: [
      {
        label: 'Add invalid files',
        run: ({ el }) => {
          el.addFiles([
            sample('notes.txt'),
            sample('big.pdf', 500, 'application/pdf'),
          ]);
        },
      },
      {
        label: 'focusFirstError()',
        run: ({ el }) => {
          el.focusFirstError();
        },
      },
    ],
  },
  'FILEU-A07-F06': {
    controls: [select('layout', 'Layout', ['list', 'grid', 'compact'])],
    props: (v) => ({ layout: v.layout as 'list' }),
    actions: addMany('Add 8 files', 8),
    setup: ({ el, log }) => {
      el.shadowRoot?.addEventListener('focusin', (e) => {
        log(
          `focus: ${(e.target as HTMLElement).textContent?.trim().slice(0, 20) ?? ''}`,
        );
      });
    },
  },
  'FILEU-A07-F07': {
    actions: [
      ...addMany('Add 3 files', 3),
      {
        label: 'Remove first',
        run: ({ el }) => {
          const id = el.items[0]?.id;
          if (id) el.removeItem(id);
        },
      },
      {
        label: 'focus()',
        run: ({ el }) => {
          el.focus();
        },
      },
    ],
    setup: ({ el, log }) => {
      el.shadowRoot?.addEventListener('focusin', (e) => {
        log(
          `focus: ${(e.target as HTMLElement).className || (e.target as HTMLElement).tagName}`,
        );
      });
    },
  },
  'FILEU-A07-F08': {
    props: () => ({ sortable: true, announce: true }),
    actions: addMany('Add 4 files', 4),
    events: ['files-reorder'],
  },
  'FILEU-A07-F10': {
    controls: [checkbox('hc', 'High contrast theme', true)],
    props: (v) => ({ theme: v.hc === true ? 'high-contrast' : '' }),
    actions: [
      {
        label: 'Add files in every state',
        run: ({ el }) => {
          el.addFiles(many(3));
          const [a, b] = el.items;
          if (a) el.updateItem(a.id, { status: 'done' });
          if (b) el.updateItem(b.id, { status: 'error', error: 'Failed' });
        },
      },
    ],
  },
  'FILEU-A07-F11': {
    controls: [select('motion', 'Preference', ['auto', 'reduce', 'full'])],
    props: (v) => ({
      motion: v.motion as 'auto',
      action: '/api/upload',
      transport: createMockServer({ latency: 1500 }).transport,
    }),
    actions: addMany('Add 2 files', 2),
  },
  'FILEU-A07-F12': {
    controls: [checkbox('touch', 'Large touch targets', true)],
    props: (v) => ({ touchTargets: v.touch === true, selectable: true }),
    actions: addMany('Add 3 files', 3),
  },
};
