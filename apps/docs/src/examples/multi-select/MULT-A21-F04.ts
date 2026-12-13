import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F04',
  'React controlled value and onChange',
  'The host sets value from outside; war-change carries the reason.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      [
        'Select first 3',
        (f) => {
          f.value = ['Apple', 'Banana', 'Cherry'];
          return { value: f.value };
        },
      ],
      [
        'Clear all',
        (f) => {
          f.clear();
          return { value: f.value };
        },
      ],
    ],
  },
);
