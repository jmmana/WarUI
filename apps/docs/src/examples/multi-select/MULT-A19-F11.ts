import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F11',
  'Search abort signal for async loading',
  'Each war-search carries an AbortSignal that aborts when a newer search starts.',
  [['search-debounce', '50']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Listen',
        (f) => {
          f.addEventListener('war-search', (e) => {
            const d = (
              e as CustomEvent<{ requestId: number; signal: AbortSignal }>
            ).detail;
            d.signal.addEventListener('abort', () =>
              console.info('aborted', d.requestId),
            );
          });
          return { listening: true };
        },
      ],
    ],
  },
);
