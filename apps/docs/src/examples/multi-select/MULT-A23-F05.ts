import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F05',
  'Selected-items overflow view',
  'Collapsed chips expand into the full list on demand.',
  [
    ['tag-overflow', 'collapse'],
    ['max-tag-count', '2'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Option ${i + 1}`);
      f.value = (f.options as string[]).slice(0, 20);
    },
    actions: [
      ['Count', (f) => ({ selected: f.value.length })],
      [
        'Clear all',
        (f) => {
          f.clear();
        },
      ],
    ],
  },
);
