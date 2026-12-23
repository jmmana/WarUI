import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F04',
  'Minimum and Maximum Selection Count',
  'min-selected keeps the last chip and max-selected (3) refuses more. max-behavior="block" also disables the other options and shows a hint; "flag" accepts them and reports the error.',
  [
    ['min-selected', '1'],
    ['max-selected', '3'],
    ['max-behavior', 'block'],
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
