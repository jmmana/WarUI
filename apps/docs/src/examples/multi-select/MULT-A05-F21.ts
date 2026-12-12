import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F21',
  'Cancellation and Concurrency Control',
  'Removing a pending chip aborts its AbortSignal.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createHandler = (_v, s) =>
        new Promise((_r, rej) =>
          s.addEventListener('abort', () => rej(new Error('aborted'))),
        );
    },
    actions: [['Paste slow', (f) => f.pasteEntries('slow')]],
  },
);
