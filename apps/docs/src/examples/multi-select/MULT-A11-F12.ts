import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F12',
  'Debounced server-side filtering with cancellation',
  'Typing waits for a pause, short queries are skipped and stale requests are aborted.',
  [
    ['debounce', '300'],
    ['min-query-length', '2'],
    ['debug-log', true],
  ],
  {
    setup: (f) => {
      f.dataSource = ({ query, signal }) =>
        new Promise((resolve) => {
          const t = setTimeout(
            () => resolve([`${query} one`, `${query} two`]),
            200 + Math.random() * 500,
          );
          signal?.addEventListener('abort', () => clearTimeout(t));
        });
    },
    actions: [['Log', (f) => ({ entries: f.requestLog.entries.length })]],
  },
);
