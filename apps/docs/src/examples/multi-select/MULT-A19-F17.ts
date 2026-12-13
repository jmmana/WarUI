import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F17',
  'Scroll-end event for incremental loading',
  'war-scroll-end fires near the end of the list with the loaded count.',
  [['scroll-end-threshold', '48']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.options = Array.from({ length: 60 }, (_, i) => `Row ${i}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
