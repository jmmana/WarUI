import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F11',
  'Error scenarios gallery',
  'Over the maximum, unresolved values and validation each show their own state.',
  [['max-selected', '2']],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      [
        'Over max',
        (f) => {
          f.value = ['Apple', 'Banana', 'Cherry'];
          return { value: f.value };
        },
      ],
    ],
  },
);
