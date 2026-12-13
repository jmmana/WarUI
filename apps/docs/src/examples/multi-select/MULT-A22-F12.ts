import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F12',
  'Debounced async search with cancellation',
  'Each search aborts the previous request through its AbortSignal.',
  [
    ['debounce', '250'],
    ['min-query-length', '2'],
    ['debug-log', true],
  ],
  {
    setup: (f) => {
      f.dataSource = ({ query, signal }) =>
        new Promise((resolve) => {
          const t = setTimeout(() => resolve([`${query} result`]), 300);
          signal?.addEventListener('abort', () => clearTimeout(t));
        });
    },
    actions: [['Requests', (f) => ({ log: f.requestLog.entries.length })]],
  },
);
