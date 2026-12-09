import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F04',
  'Minimum and Maximum Selection Count',
  'min-selected keeps the last chip from being removed and max-selected (3) refuses more; the button adds three countries to Japan.',
  [
    ['min-selected', '1'],
    ['max-selected', '3'],
  ],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'Add 3 more',
        (f) => {
          f.select('Brazil');
          f.select('Canada');
          f.select('Mexico');
          return { value: f.value };
        },
      ],
    ],
  },
);
