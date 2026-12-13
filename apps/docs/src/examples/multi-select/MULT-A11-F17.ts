import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F17',
  'Loading, empty, end-of-list and error states for remote lists',
  'The host retries a failed remote load through retryLoad() without losing the scroll position.',
  [['has-more', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 50 }, (_, i) => `Row ${i}`);
      f.addEventListener('war-retry-load', () => {
        f.options = [...(f.options as string[]), 'Row after retry'];
      });
    },
    actions: [
      [
        'retryLoad()',
        (f) => {
          f.retryLoad();
          return { rows: (f.options as string[]).length };
        },
      ],
    ],
  },
);
