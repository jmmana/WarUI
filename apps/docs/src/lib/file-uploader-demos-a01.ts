import type { Demo } from './file-uploader-example.js';
import { checkbox, sample, select, number } from './file-uploader-samples.js';

const add = (...names: string[]): Demo['actions'] => [
  {
    label: `Add ${names.join(', ')}`,
    run: ({ el }) => {
      el.addFiles(names.map((n) => sample(n)));
    },
  },
];

export const demosA01: Record<string, Demo> = {
  'FILEU-A01-F03': {
    controls: [checkbox('pageDrop', 'Page drop')],
    props: (v) => ({ pageDrop: v.pageDrop === true }),
    attrs: 'pageDrop',
    events: ['files-add'],
  },
  'FILEU-A01-F04': {
    controls: [checkbox('pasteFiles', 'Paste')],
    props: (v) => ({ pasteFiles: v.pasteFiles === true }),
    attrs: 'pasteFiles',
    actions: [
      {
        label: 'Paste a screenshot',
        run: ({ el }) => {
          const paste = new Event('paste', { cancelable: true, bubbles: true });
          Object.defineProperty(paste, 'clipboardData', {
            value: {
              files: [new File(['x'], 'image.png', { type: 'image/png' })],
            },
          });
          el.dispatchEvent(paste);
        },
      },
    ],
  },
  'FILEU-A01-F05': {
    controls: [
      checkbox('directory', 'Directory'),
      {
        name: 'ignore',
        label: 'Ignore list',
        type: 'text',
        default: '.DS_Store, *.tmp',
      },
    ],
    props: (v) => ({
      directory: v.directory === true,
      ignorePatterns: String(v.ignore)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }),
    attrs: 'directory',
    actions: [
      {
        label: 'Add folder "photos"',
        run: ({ el }) => {
          const files = ['a.jpg', 'b.jpg', '.DS_Store', 'c.tmp'].map((n) => {
            const f = sample(n);
            Object.defineProperty(f, 'webkitRelativePath', {
              value: `photos/${n}`,
            });
            return f;
          });
          el.addFiles(files);
        },
      },
    ],
  },
  'FILEU-A01-F06': {
    controls: [select('capture', 'Capture', ['environment', 'user'])],
    props: (v) => ({
      capture: v.capture as 'user' | 'environment',
      accept: 'image/*',
    }),
    attrs: 'capture="environment" accept="image/*"',
    actions: add('captured-photo.jpg'),
  },
  'FILEU-A01-F07': {
    controls: [number('maxDuration', 'Max seconds', 5, 1, 60)],
    actions: [
      {
        label: 'Record screen',
        run: async ({ el, v, log }) => {
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
          });
          const rec = new MediaRecorder(stream);
          const chunks: Blob[] = [];
          rec.ondataavailable = (e) => chunks.push(e.data);
          rec.onstop = () => {
            stream.getTracks().forEach((t) => {
              t.stop();
            });
            el.addFiles([
              new File(chunks, 'screen.webm', { type: 'video/webm' }),
            ]);
          };
          rec.start();
          log(`recording up to ${String(v.maxDuration)}s`);
          setTimeout(
            () => {
              if (rec.state !== 'inactive') rec.stop();
            },
            Number(v.maxDuration) * 1000,
          );
        },
      },
    ],
  },
  'FILEU-A01-F08': {
    controls: [
      {
        name: 'url',
        label: 'Address',
        type: 'text',
        default: 'data:text/plain;base64,aGVsbG8=',
      },
    ],
    actions: [
      {
        label: 'addFromUrl()',
        run: async ({ el, v }) => {
          await el.addFromUrl(String(v.url));
        },
      },
    ],
  },
  'FILEU-A01-F09': {
    setup: ({ el }) => {
      el.addFiles([sample('old.txt')]);
    },
    actions: [
      {
        label: 'replace() first file',
        run: ({ el }) => {
          const id = el.items[0]?.id;
          if (id) el.replace(id, sample('new.txt'));
        },
      },
      {
        label: 'Add more',
        run: ({ el }) => {
          el.addFiles([sample(`more-${String(el.items.length)}.txt`)]);
        },
      },
    ],
  },
  'FILEU-A01-F11': {
    controls: [select('duplicates', 'Policy', ['skip', 'rename', 'allow'])],
    props: (v) => ({ duplicates: v.duplicates as 'skip' | 'rename' | 'allow' }),
    attrs: 'duplicates="skip"',
    actions: [
      {
        label: 'Add report.txt',
        run: ({ el }) => {
          el.addFiles([sample('report.txt')]);
        },
      },
    ],
  },
  'FILEU-A01-F12': {
    controls: [select('method', 'Method', ['addFiles', 'initialFiles'])],
    actions: [
      {
        label: 'addFiles()',
        run: ({ el }) => {
          el.addFiles([sample('from-code.txt')]);
        },
      },
    ],
    setup: ({ el }) => {
      el.addFiles([sample('initial.txt')]);
    },
  },
};
