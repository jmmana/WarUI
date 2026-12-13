import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F18',
  'Documented limitations with live boundaries',
  'Known limits are shown by crossing them: the maximum, the search length and the option cap.',
  [
    ['max-selected', '2'],
    ['max-search-length', '10'],
  ],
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
        'Cross max',
        (f) => {
          f.value = ['Apple', 'Banana', 'Cherry'];
          return { value: f.value };
        },
      ],
    ],
  },
);
