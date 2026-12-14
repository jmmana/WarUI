import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F13',
  'Oversized input limits',
  'max-search-length, max-label-length and max-options cap hostile input.',
  [
    ['max-search-length', '20'],
    ['max-options', '100'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        '1,000 options',
        (f) => {
          const kept = f.cleanOptions(
            Array.from({ length: 1000 }, (_, i) => `o${i}`),
          );
          return { kept: kept.length };
        },
      ],
    ],
  },
);
